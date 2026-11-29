@php
  $dieselData = $dashboardData['transport']['diesel'] ?? [];
  $dieselHistory = $dieselData['history'] ?? [];
@endphp
<!-- Slide 8: Diesel Price History Line Chart -->
<section class="dashboard-slide" data-title="Diesel Price History & Trends" data-nav="Diesel Price History">
  <div class="slide-heading">
    <div>
      <p class="eyebrow">FUEL RATE ANALYTICS</p>
      <h2>Diesel Price History &amp; Rate Fluctuations</h2>
      <p class="muted">Visual line chart tracking historical diesel price per liter revisions and fuel cost changes.</p>
    </div>
    <span class="live-badge"><span></span> Fuel Price Index</span>
  </div>

  <div class="stats-grid">
    <article class="stat-card">
      <div class="stat-top"><span>Current Diesel Rate</span><span class="stat-icon green"><i class="fa-solid fa-gas-pump"></i></span></div>
      <h3 id="dashDieselCurrent">{{ $dieselData['currentRate'] ?? 'Rs. 286.00 / L' }}</h3>
      <p class="positive"><span>Active rate for trip calculations</span></p>
    </article>

    <article class="stat-card">
      <div class="stat-top"><span>Last Rate Revision</span><span class="stat-icon orange"><i class="fa-solid fa-arrow-right-arrow-left"></i></span></div>
      <h3 id="dashDieselLastChange">{{ $dieselData['lastChange'] ?? 'Rs. 0.00 (0%)' }}</h3>
      <p><span>Compared to previous diesel rate</span></p>
    </article>

    <article class="stat-card">
      <div class="stat-top"><span>Lowest Recorded Rate</span><span class="stat-icon blue"><i class="fa-solid fa-arrow-trend-down"></i></span></div>
      <h3 id="dashDieselMin">{{ $dieselData['minRate'] ?? 'Rs. 0.00 / L' }}</h3>
      <p class="positive"><span>Historical minimum per liter</span></p>
    </article>

    <article class="stat-card">
      <div class="stat-top"><span>Highest Recorded Rate</span><span class="stat-icon red"><i class="fa-solid fa-arrow-trend-up"></i></span></div>
      <h3 id="dashDieselMax">{{ $dieselData['maxRate'] ?? 'Rs. 0.00 / L' }}</h3>
      <p class="negative"><span>Historical peak per liter</span></p>
    </article>
  </div>

  <div class="content-grid">
    <article class="panel">
      <div class="panel-header">
        <div>
          <p class="eyebrow">PRICE TRAJECTORY</p>
          <h3>Diesel Price History Line Chart (LKR / Liter)</h3>
        </div>
        <span class="pill">Chronological Trend</span>
      </div>
      <div class="chart-wrap"><canvas id="dashDieselHistoryChart"></canvas></div>
    </article>

    <article class="panel">
      <div class="panel-header">
        <div>
          <p class="eyebrow">RATE LOG</p>
          <h3>Recent Diesel Rate Revisions</h3>
        </div>
        <span class="pill">Effective Dates</span>
      </div>
      <div class="dash-scroll-list" id="dashDieselRateList">
        @forelse($dieselHistory as $d)
          <div class="dash-list-row {{ !empty($d['is_current']) ? 'is-highlight' : '' }}">
            <div class="dash-list-main">
              <span class="dash-code-tag">{{ $d['code'] ?? '#DSL' }}</span>
              <div>
                <strong>Rs. {{ number_format((float) ($d['price'] ?? 0), 2) }} / L</strong>
                <small>{{ $d['date_formatted'] ?? '' }} &middot; {{ $d['trips_count'] ?? 0 }} Trips</small>
              </div>
            </div>
            <span class="dash-status-pill {{ ($d['diff'] ?? 0) > 0 ? 'red' : (($d['diff'] ?? 0) < 0 ? 'green' : 'blue') }}">
              @if(($d['diff'] ?? 0) > 0)
                +Rs. {{ number_format((float) $d['diff'], 2) }}
              @elseif(($d['diff'] ?? 0) < 0)
                -Rs. {{ number_format(abs((float) $d['diff']), 2) }}
              @else
                Active
              @endif
            </span>
          </div>
        @empty
          <div class="dash-empty-note">No diesel price history recorded yet.</div>
        @endforelse
      </div>
    </article>
  </div>
</section>
