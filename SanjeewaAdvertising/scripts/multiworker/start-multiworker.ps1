param(
    [int]$Port = 8000,
    [int]$Workers = 6,
    [int]$BaseFastCgiPort = 9001,
    [switch]$WithQueue,
    [switch]$Detached
)

$ErrorActionPreference = "Stop"

$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$PublicDir = Join-Path $ProjectRoot "public"
$RuntimeDir = Join-Path $ProjectRoot "storage\framework\multiworker"
$PidsFile = Join-Path $RuntimeDir "pids.json"
$TemplatePath = Join-Path $PSScriptRoot "nginx.conf.template"
$GeneratedConf = Join-Path $RuntimeDir "nginx.conf"

function Resolve-Binary {
    param([string[]]$Candidates, [string]$CommandName)

    $cmd = Get-Command $CommandName -ErrorAction SilentlyContinue
    if ($cmd -and $cmd.Source -and (Test-Path $cmd.Source)) {
        return $cmd.Source
    }
    foreach ($candidate in $Candidates) {
        if ($candidate -and (Test-Path $candidate)) {
            return $candidate
        }
    }
    return $null
}

$NginxExe = Resolve-Binary -CommandName "nginx" -Candidates @(
    "C:\Program Files\Herd\resources\app.asar.unpacked\resources\bin\nginx\nginx.exe",
    "$env:LOCALAPPDATA\Programs\Herd\resources\app.asar.unpacked\resources\bin\nginx\nginx.exe",
    "C:\nginx\nginx.exe"
)

$PhpCgiExe = Resolve-Binary -CommandName "php-cgi" -Candidates @(
    "$env:USERPROFILE\.config\herd\bin\php85\php-cgi.exe",
    "$env:USERPROFILE\.config\herd\bin\php84\php-cgi.exe",
    "C:\php\php-cgi.exe",
    "C:\xampp\php\php-cgi.exe"
)

$PhpExe = Resolve-Binary -CommandName "php" -Candidates @(
    "$env:USERPROFILE\.config\herd\bin\php85\php.exe",
    "$env:USERPROFILE\.config\herd\bin\php84\php.exe"
)

if (-not $NginxExe) {
    Write-Error "nginx.exe not found. Please install Nginx or Laravel Herd."
    exit 1
}
if (-not $PhpCgiExe) {
    Write-Error "php-cgi.exe not found. Please install PHP-CGI or Laravel Herd."
    exit 1
}

# Stop any previous tracked multi-worker instance cleanly
$StopScript = Join-Path $PSScriptRoot "stop-multiworker.ps1"
if (Test-Path $PidsFile) {
    & $StopScript | Out-Null
}

# Ensure runtime directories exist
@(
    $RuntimeDir,
    (Join-Path $RuntimeDir "logs"),
    (Join-Path $RuntimeDir "temp\client_body"),
    (Join-Path $RuntimeDir "temp\proxy"),
    (Join-Path $RuntimeDir "temp\fastcgi"),
    (Join-Path $RuntimeDir "temp\uwsgi"),
    (Join-Path $RuntimeDir "temp\scgi")
) | ForEach-Object {
    if (-not (Test-Path $_)) {
        New-Item -ItemType Directory -Path $_ -Force | Out-Null
    }
}

# Build upstream FastCGI server list
$UpstreamLines = @()
for ($i = 0; $i -lt $Workers; $i++) {
    $fcgiPort = $BaseFastCgiPort + $i
    $UpstreamLines += "        server 127.0.0.1:$fcgiPort max_fails=3 fail_timeout=5s;"
}
$UpstreamBlock = $UpstreamLines -join "`r`n"

$Template = Get-Content -Path $TemplatePath -Raw
$ConfContent = $Template.
    Replace("{{PORT}}", [string]$Port).
    Replace("{{RUNTIME_DIR}}", ($RuntimeDir -replace "\\", "/")).
    Replace("{{PUBLIC_DIR}}", ($PublicDir -replace "\\", "/")).
    Replace("{{UPSTREAM_SERVERS}}", $UpstreamBlock)

[System.IO.File]::WriteAllText($GeneratedConf, $ConfContent, [System.Text.UTF8Encoding]::new($false))

# Start PHP-CGI worker pool
$env:PHP_FCGI_MAX_REQUESTS = "0"
$WorkerPids = @()
for ($i = 0; $i -lt $Workers; $i++) {
    $fcgiPort = $BaseFastCgiPort + $i
    $proc = Start-Process -FilePath $PhpCgiExe `
        -ArgumentList @("-b", "127.0.0.1:$fcgiPort") `
        -WorkingDirectory $ProjectRoot `
        -WindowStyle Hidden `
        -PassThru
    $WorkerPids += $proc.Id
}

# Start Nginx master process (quote paths explicitly because project path contains spaces)
$RuntimeDirForward = $RuntimeDir -replace "\\", "/"
$GeneratedConfForward = $GeneratedConf -replace "\\", "/"
$NginxProc = Start-Process -FilePath $NginxExe `
    -ArgumentList @("-p", "`"$RuntimeDirForward`"", "-c", "`"$GeneratedConfForward`"") `
    -WorkingDirectory $RuntimeDir `
    -WindowStyle Hidden `
    -PassThru

$QueuePid = $null
if ($WithQueue -and $PhpExe) {
    $QueueProc = Start-Process -FilePath $PhpExe `
        -ArgumentList @("artisan", "queue:work", "--sleep=2", "--tries=3") `
        -WorkingDirectory $ProjectRoot `
        -WindowStyle Hidden `
        -PassThru
    $QueuePid = $QueueProc.Id
}

$PidPayload = [PSCustomObject]@{
    port        = $Port
    workers     = $Workers
    nginx_pid   = $NginxProc.Id
    worker_pids = $WorkerPids
    queue_pid   = $QueuePid
    started_at  = (Get-Date).ToString("o")
}
$PidPayload | ConvertTo-Json | Set-Content -Path $PidsFile -Encoding UTF8

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  Sanjeewa Advertising ERP - Multi-Worker Server Started" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  URL        : http://127.0.0.1:$Port" -ForegroundColor White
Write-Host "  Nginx      : $NginxExe (PID $($NginxProc.Id))" -ForegroundColor Gray
Write-Host "  PHP-CGI    : $Workers parallel workers (Ports $BaseFastCgiPort..$($BaseFastCgiPort + $Workers - 1))" -ForegroundColor Gray
if ($QueuePid) {
    Write-Host "  Queue      : Running (PID $QueuePid)" -ForegroundColor Gray
}
Write-Host "  Stop with  : Ctrl+C  OR  .\stop-server.bat" -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""

if ($Detached) {
    exit 0
}

try {
    while (-not $NginxProc.HasExited) {
        Start-Sleep -Seconds 1
    }
} finally {
    Write-Host "Stopping multi-worker server..." -ForegroundColor Yellow
    & $StopScript
}
