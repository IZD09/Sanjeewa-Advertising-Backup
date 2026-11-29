@php
  $workforceData = $dashboardData['staff']['workforce'] ?? [];
  $staffRoster = $workforceData['roster'] ?? [];
@endphp
<!-- Slide 9: Staff Workforce & Role Distribution -->
<section class="dashboard-slide" data-title="Staff Workforce & Role Distribution" data-nav="Staff & Workforce">
  <div class="slide-heading">
    <div>
      <p class="eyebrow">HUMAN RESOURCES</p>
      <h2>Staff Workforce &amp; Role Distribution</h2>
      <p class="muted">Overview of registered employees, active personnel, department roles, and assigned fleet drivers.</p>
    </div>
    <span class="live-badge"><span></span> HR Directory</span>
  </div>

  <div class="stats-grid">
    <article class="stat-card">
      <div class="stat-top"><span>Total Staff Members</span><span class="stat-icon blue"><i class="fa-solid fa-people-group"></i></span></div>
      <h3 id="dashStaffTotal">{{ $workforceData['totalStaff'] ?? 0 }}</h3>
      <p class="positive"><span>Registered in HR directory</span></p>
    </article>

    <article class="stat-card">
      <div class="stat-top"><span>Active Workforce</span><span class="stat-icon green"><i class="fa-solid fa-user-check"></i></span></div>
      <h3 id="dashStaffActive">{{ $workforceData['activeStaff'] ?? 0 }}</h3>
      <p class="positive"><span>Currently active employees</span></p>
    </article>

    <article class="stat-card">
      <div class="stat-top"><span>Drivers &amp; Transport Crew</span><span class="stat-icon orange"><i class="fa-solid fa-id-card-clip"></i></span></div>
      <h3 id="dashStaffDrivers">{{ $workforceData['driversCount'] ?? 0 }}</h3>
      <p class="positive"><span>Authorized delivery personnel</span></p>
    </article>

    <article class="stat-card">
      <div class="stat-top"><span>Vehicle Driver Assignments</span><span class="stat-icon blue"><i class="fa-solid fa-truck-field"></i></span></div>
      <h3 id="dashStaffAssignedVehicles">{{ $workforceData['assignedVehiclesCount'] ?? 0 }}</h3>
      <p class="positive"><span>Drivers linked via assigned_driver</span></p>
    </article>
  </div>

  <div class="content-grid">
    <article class="panel">
      <div class="panel-header">
        <div>
          <p class="eyebrow">DEPARTMENT HEADCOUNT</p>
          <h3>Staff Distribution by Role</h3>
        </div>
        <span class="pill">By Designation</span>
      </div>
      <div class="chart-wrap"><canvas id="staffRoleChart"></canvas></div>
    </article>

    <article class="panel">
      <div class="panel-header">
        <div>
          <p class="eyebrow">EMPLOYEE ROSTER</p>
          <h3>Active Staff &amp; Assigned Vehicles</h3>
        </div>
        <span class="pill">Personnel List</span>
      </div>
      <div class="dash-scroll-list" id="dashStaffRosterList">
        @forelse($staffRoster as $member)
          <div class="dash-list-row">
            <div class="dash-list-main">
              <span class="dash-code-tag">{{ $member['role'] ?? 'Staff' }}</span>
              <div>
                <strong>{{ $member['full_name'] ?? '' }}</strong>
                <small>
                  NIC: {{ $member['nic'] ?? '—' }} &middot; {{ $member['mobile'] ?? '' }}
                  @if(!empty($member['assigned_vehicle']))
                    &middot; <i class="fa-solid fa-truck" style="color: #1677ff;"></i> {{ $member['assigned_vehicle'] }}
                  @endif
                </small>
              </div>
            </div>
            <span class="dash-status-pill green">{{ $member['status'] ?? 'Active' }}</span>
          </div>
        @empty
          <div class="dash-empty-note">No staff members registered yet.</div>
        @endforelse
      </div>
    </article>
  </div>
</section>
