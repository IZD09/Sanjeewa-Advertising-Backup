/**
 * StaffPayrollSlide (Slide 10)
 * Renders Staff Monthly Base Salary allocation by role and Daily Wage disbursements trend.
 */

import { DashboardBaseSlide } from "../DashboardBaseSlide.js";

export class StaffPayrollSlide extends DashboardBaseSlide {
  constructor(element, options = {}) {
    super(element, options);
    this.name = "staff-payroll";
  }

  renderContent(data = {}) {
    const pr = data?.staff?.payroll || this.data?.staff?.payroll || {};
    this.setText("dashPayrollBaseTotal", pr.totalBasePayroll || "Rs. 0");
    this.setText("dashPayrollMonthDaily", pr.monthDailyWages || "Rs. 0");
    this.setText("dashPayrollTotalDaily", pr.totalDailyWages || "Rs. 0");
    this.setText("dashPayrollAvgBase", pr.avgBaseSalary || "Rs. 0");
  }

  renderCharts(data = {}) {
    const pr = data?.staff?.payroll || this.data?.staff?.payroll || {};

    const roleSal = pr.roleSalaryChart || {};
    this.createChart("staffRoleSalaryChart", {
      type: "bar",
      data: {
        labels: roleSal.labels || [],
        datasets: [
          {
            label: "Monthly Base Payroll (Rs.)",
            data: roleSal.values || [],
            backgroundColor: ["#2563eb", "#8b5cf6", "#10b981", "#f59e0b", "#06b6d4"],
            borderRadius: 6,
            maxBarThickness: 32,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
      },
    });

    const wageTrend = pr.wageTrendChart || {};
    this.createChart("staffPayrollTrendChart", {
      type: "line",
      data: {
        labels: wageTrend.labels || [],
        datasets: [
          {
            label: "Wage Disbursements (Rs.)",
            data: wageTrend.values || [],
            borderColor: "#10b981",
            backgroundColor: "rgba(16, 185, 129, 0.14)",
            borderWidth: 2.5,
            fill: true,
            tension: 0,
            pointStyle: "rect",
            pointRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
      },
    });
  }
}
