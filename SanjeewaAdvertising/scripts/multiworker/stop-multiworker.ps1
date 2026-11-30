$ErrorActionPreference = "SilentlyContinue"

$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$RuntimeDir = Join-Path $ProjectRoot "storage\framework\multiworker"
$PidsFile = Join-Path $RuntimeDir "pids.json"
$NginxPidFile = Join-Path $RuntimeDir "nginx.pid"

if (Test-Path $PidsFile) {
    $data = Get-Content -Path $PidsFile -Raw | ConvertFrom-Json

    if ($data.nginx_pid) {
        Stop-Process -Id ([int]$data.nginx_pid) -Force -ErrorAction SilentlyContinue
    }
    if (Test-Path $NginxPidFile) {
        $masterPid = (Get-Content -Path $NginxPidFile -Raw).Trim()
        if ($masterPid -match '^\d+$') {
            Stop-Process -Id ([int]$masterPid) -Force -ErrorAction SilentlyContinue
        }
    }
    if ($data.worker_pids) {
        foreach ($wpid in $data.worker_pids) {
            Stop-Process -Id ([int]$wpid) -Force -ErrorAction SilentlyContinue
        }
    }
    if ($data.queue_pid) {
        Stop-Process -Id ([int]$data.queue_pid) -Force -ErrorAction SilentlyContinue
    }

    Remove-Item -Path $PidsFile -Force -ErrorAction SilentlyContinue
}

if (Test-Path $NginxPidFile) {
    Remove-Item -Path $NginxPidFile -Force -ErrorAction SilentlyContinue
}

Write-Host "Multi-worker server stopped." -ForegroundColor Green
