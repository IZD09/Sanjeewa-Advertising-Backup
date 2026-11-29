@php
  $payrollData = $dashboardData['staff']['payroll'] ?? [];
@endphp
<!-- Slide 10: Staff Payroll, Base Salaries & Daily Wage Analytics -->
<section class="dashboard-slide" data-title="Staff Payroll & Salary Analytics" data-nav="Staff Payroll">
  <div class="slide-heading">
    <div>
      <p class="eyebrow">COMPENSATION &amp; PAYROLL</p>
      <h2>Staff Base Salaries &amp; Daily Wage Disbursements</h2>
      <p class="muted">Financial breakdown of monthly base salary commitments and daily wage payouts across roles.</p>
    </div>
    <span class="live-badge"><span></span> Payroll Analytics</span>
  </div>

  <div class="stats-grid">
    <article class="stat-card">
      <div class="stat-top"><span>Monthly Base Payroll</span><span class="stat-icon blue"><i class="fa-solid fa-money-check-dollar"></i></span></div>
      <h3 id="dashPayrollBaseTotal">{{ $payrollData['totalBasePayroll'] ?? 'Rs. 0' }}</h3>
      <p class="positive"><span>Combined monthly base salaries</span></p>
    </article>

    <article class="stat-card">
      <div class="stat-top"><span>Daily Wages (This Month)</span><span class="stat-icon green"><i class="fa-solid fa-hand-holding-dollar"></i></span></div>
      <h3 id="dashPayrollMonthDaily">{{ $payrollData['monthDailyWages'] ?? 'Rs. 0' }}</h3>
      <p class="positive"><span>Current month daily wage payouts</span></p>
    </article>

    <article class="stat-card">
      <div class="stat-top"><span>Cumulative Daily Wages</span><span class="stat-icon orange"><i class="fa-solid fa-wallet"></i></span></div>
      <h3 id="dashPayrollTotalDaily">{{ $payrollData['totalDailyWages'] ?? 'Rs. 0' }}</h3>
      <p class="positive"><span>Total logged in daly_salary</span></p>
    </article>

    <article class="stat-card">
      <div class="stat-top"><span>Average Base Salary</span><span class="stat-icon blue"><i class="fa-solid fa-scale-balanced"></i></span></div>
      <h3 id="dashPayrollAvgBase">{{ $payrollData['avgBaseSalary'] ?? 'Rs. 0' }}</h3>
      <p class="positive"><span>Per registered staff member</span></p>
    </article>
  </div>

  <div class="content-grid">
    <article class="panel">
      <div class="panel-header">
        <div>
          <p class="eyebrow">ROLE COMPENSATION</p>
          <h3>Monthly Base Salary Allocation by Role (LKR)</h3>
        </div>
        <span class="pill">By Designation</span>
      </div>
      <div class="chart-wrap"><canvas id="staffRoleSalaryChart"></canvas></div>
    </article>

    <article class="panel">
      <div class="panel-header">
        <div>
          <p class="eyebrow">WAGE DISBURSEMENTS</p>
          <h3>Daily Wage Payouts &amp; Payroll Trend (LKR)</h3>
        </div>
        <span class="pill">Disbursement Trend</span>
      </div>
      <div class="chart-wrap"><canvas id="staffPayrollTrendChart"></canvas></div>
    </article>
  </div>
</section>
