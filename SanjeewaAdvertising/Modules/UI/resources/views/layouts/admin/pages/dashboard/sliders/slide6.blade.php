@php
  $trpIncome = $dashboardData['transport']['income'] ?? [];
@endphp
<!-- Slide 6: Transport & Delivery Income Analytics -->
<section class="dashboard-slide" data-title="Transport & Delivery Income" data-nav="Transport Income">
  <div class="slide-heading">
    <div>
      <p class="eyebrow">FLEET FINANCIALS</p>
      <h2>Transport Delivery Income &amp; Fuel Margin</h2>
      <p class="muted">Comparison of delivery transport revenue against diesel fuel expenditure across trips and vehicles.</p>
    </div>
    <span class="live-badge"><span></span> Live Transport Revenue</span>
  </div>

  <div class="stats-grid">
    <article class="stat-card">
      <div class="stat-top"><span>Transport Income</span><span class="stat-icon green"><i class="fa-solid fa-sack-dollar"></i></span></div>
      <h3 id="dashTrpTotalIncome">{{ $trpIncome['totalIncome'] ?? 'Rs. 0' }}</h3>
      <p class="positive"><span>Across <strong id="dashTrpTotalTrips">{{ $trpIncome['totalTrips'] ?? 0 }}</strong> delivery dispatches</span></p>
    </article>

    <article class="stat-card">
      <div class="stat-top"><span>Diesel Expenditure</span><span class="stat-icon red"><i class="fa-solid fa-gas-pump"></i></span></div>
      <h3 id="dashTrpTotalDieselCost">{{ $trpIncome['totalDieselCost'] ?? 'Rs. 0' }}</h3>
      <p class="negative"><span><strong id="dashTrpTotalLiters">{{ $trpIncome['totalLiters'] ?? '0 L' }}</strong> diesel consumed</span></p>
    </article>

    <article class="stat-card">
      <div class="stat-top"><span>Net Delivery Margin</span><span class="stat-icon blue"><i class="fa-solid fa-chart-pie"></i></span></div>
      <h3 id="dashTrpNetMargin">{{ $trpIncome['netMargin'] ?? 'Rs. 0' }}</h3>
      <p class="positive"><span>Transport revenue minus fuel cost</span></p>
    </article>

    <article class="stat-card">
      <div class="stat-top"><span>Total Mileage</span><span class="stat-icon orange"><i class="fa-solid fa-road"></i></span></div>
      <h3 id="dashTrpTotalDistance">{{ $trpIncome['totalDistance'] ?? '0 km' }}</h3>
      <p class="positive"><span>Cumulative delivery distance</span></p>
    </article>
  </div>

  <div class="content-grid">
    <article class="panel">
      <div class="panel-header">
        <div>
          <p class="eyebrow">TRIP PROFITABILITY</p>
          <h3>Transport Income vs Diesel Fuel Cost per Dispatch (LKR)</h3>
        </div>
        <span class="pill">Recent Dispatches</span>
      </div>
      <div class="chart-wrap"><canvas id="transportIncomeChart"></canvas></div>
    </article>

    <article class="panel">
      <div class="panel-header">
        <div>
          <p class="eyebrow">VEHICLE CONTRIBUTION</p>
          <h3>Delivery Revenue by Fleet Vehicle (LKR)</h3>
        </div>
        <span class="pill">By Registration</span>
      </div>
      <div class="chart-wrap"><canvas id="transportVehicleIncomeChart"></canvas></div>
    </article>
  </div>
</section>
