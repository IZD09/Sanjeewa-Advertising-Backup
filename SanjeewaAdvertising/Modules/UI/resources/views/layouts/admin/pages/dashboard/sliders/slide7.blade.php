@php
  $fleetData = $dashboardData['transport']['fleet'] ?? [];
  $fleetVehicles = $fleetData['vehicles'] ?? [];
@endphp
<!-- Slide 7: Fleet Status & Currently Transporting Vehicles -->
<section class="dashboard-slide" data-title="Vehicle Status & Active Transport" data-nav="Fleet & Live Trips">
  <div class="slide-heading">
    <div>
      <p class="eyebrow">LIVE FLEET TELEMETRY</p>
      <h2>Vehicle Status &amp; Active Transport Dispatches</h2>
      <p class="muted">Real-time view of vehicles currently transporting on the road alongside available and maintenance fleet units.</p>
    </div>
    <span class="live-badge"><span></span> Live Fleet Tracker</span>
  </div>

  <div class="stats-grid">
    <article class="stat-card">
      <div class="stat-top"><span>Total Fleet Vehicles</span><span class="stat-icon blue"><i class="fa-solid fa-truck-front"></i></span></div>
      <h3 id="dashFleetTotal">{{ $fleetData['totalVehicles'] ?? 0 }}</h3>
      <p class="positive"><span>Registered company vehicles</span></p>
    </article>

    <article class="stat-card">
      <div class="stat-top"><span>Currently Transporting</span><span class="stat-icon orange"><i class="fa-solid fa-truck-fast"></i></span></div>
      <h3 id="dashFleetOnTrip">{{ $fleetData['onTripCount'] ?? 0 }}</h3>
      <p class="positive"><span>Active vehicles on delivery road</span></p>
    </article>

    <article class="stat-card">
      <div class="stat-top"><span>Available &amp; Ready</span><span class="stat-icon green"><i class="fa-solid fa-circle-check"></i></span></div>
      <h3 id="dashFleetAvailable">{{ $fleetData['availableCount'] ?? 0 }}</h3>
      <p class="positive"><span>Ready for immediate dispatch</span></p>
    </article>

    <article class="stat-card">
      <div class="stat-top"><span>Under Maintenance</span><span class="stat-icon red"><i class="fa-solid fa-screwdriver-wrench"></i></span></div>
      <h3 id="dashFleetMaintenance">{{ $fleetData['maintenanceCount'] ?? 0 }}</h3>
      <p class="negative"><span>In service / workshop</span></p>
    </article>
  </div>

  <div class="content-grid">
    <article class="panel">
      <div class="panel-header">
        <div>
          <p class="eyebrow">ACTIVE DISPATCHES &amp; FLEET ROSTER</p>
          <h3>Currently Transporting &amp; Registered Vehicles</h3>
        </div>
        <span class="pill">Live Road Status</span>
      </div>
      <div class="dash-scroll-list" id="dashFleetVehiclesList">
        @forelse($fleetVehicles as $v)
          <div class="dash-list-row {{ ($v['status'] ?? '') === 'On Trip' ? 'is-highlight' : '' }}">
            <div class="dash-list-main">
              <span class="dash-code-tag"><i class="fa-solid fa-truck"></i> {{ $v['register'] ?? '' }}</span>
              <div>
                <strong>{{ $v['model_name'] ?? '' }} &middot; {{ $v['driver_name'] ?? 'Unassigned' }}</strong>
                <small>
                  @if(($v['status'] ?? '') === 'On Trip')
                    <i class="fa-solid fa-route" style="color: #0284c7;"></i> Transporting to: {{ $v['active_destination'] ?? 'Active Route' }}
                  @else
                    Odometer: {{ number_format((int) ($v['current_km'] ?? 0)) }} km &middot; {{ $v['fuel_efficiency'] ?? '—' }} km/L
                  @endif
                </small>
              </div>
            </div>
            <span class="dash-status-pill {{ ($v['status'] ?? '') === 'On Trip' ? 'amber' : (($v['status'] ?? '') === 'Maintenance' ? 'red' : 'green') }}">
              {{ $v['status'] ?? 'Available' }}
            </span>
          </div>
        @empty
          <div class="dash-empty-note">No fleet vehicles registered yet.</div>
        @endforelse
      </div>
    </article>

    <article class="panel">
      <div class="panel-header">
        <div>
          <p class="eyebrow">FLEET AVAILABILITY</p>
          <h3>Vehicle Status Breakdown</h3>
        </div>
        <span class="pill">Fleet Health</span>
      </div>
      <div class="chart-wrap"><canvas id="fleetStatusChart"></canvas></div>
    </article>
  </div>
</section>
