@once
    {{ module_vite('build-ui', 'resources/assets/css/components/admin-password-resets.css') }}
@endonce

<div
    class="uc-tab-pane"
    id="panePasswordResets"
    data-list-url="{{ route('admin.password-resets.index') }}"
    data-approve-url="{{ route('admin.password-resets.approve', ['id' => '__ID__']) }}"
    data-reject-url="{{ route('admin.password-resets.reject', ['id' => '__ID__']) }}"
>
    <div class="uc-pr-toolbar">
        <div>
            <h3 style="margin: 0 0 4px; font-size: 16px; font-weight: 700;">
                <i class="fa-solid fa-key" style="color: #1677ff; margin-right: 6px;"></i>
                Staff Password Reset Requests
            </h3>
            <p class="uc-pr-subtitle">
                Approve staff reset requests to generate a secure, single-use 6-digit reset code (valid for 15 minutes).
            </p>
        </div>
        <button type="button" class="ant-btn ant-btn-default" id="btnRefreshPasswordResets">
            <i class="fa-solid fa-rotate"></i> Refresh
        </button>
    </div>

    <div class="uc-pr-code-banner" id="ucPrGeneratedCodeBanner" role="status" aria-live="polite">
        <div class="uc-pr-code-meta">
            <h4><i class="fa-solid fa-shield-check" style="color: #1677ff; margin-right: 6px;"></i> One-Time Reset Code Generated</h4>
            <p id="ucPrGeneratedCodeMeta">Share this one-time code securely with the staff member.</p>
        </div>
        <div class="uc-pr-code-box">
            <span class="uc-pr-code-value" id="ucPrGeneratedCodeValue">000-000</span>
            <button type="button" class="uc-pr-copy-btn" id="btnCopyResetCode">
                <i class="fa-regular fa-copy" aria-hidden="true"></i> Copy Code
            </button>
        </div>
    </div>

    <div class="uc-table-wrap">
        <table class="uc-table">
            <thead>
                <tr>
                    <th>Staff Member</th>
                    <th>Registered Mobile</th>
                    <th>Status</th>
                    <th>Requested</th>
                    <th>Details</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody id="ucPasswordResetTableBody">
                <tr>
                    <td colspan="6" class="uc-pr-empty">Loading password reset requests...</td>
                </tr>
            </tbody>
        </table>
    </div>
</div>

@once
    {{ module_vite('build-ui', 'resources/assets/js/components/admin-password-resets.js') }}
@endonce
