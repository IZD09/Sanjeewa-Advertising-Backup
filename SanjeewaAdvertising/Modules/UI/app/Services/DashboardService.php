<?php

namespace Modules\UI\Services;

use Carbon\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Modules\Customer\Models\Customer;
use Modules\Inventory\Models\Stock;
use Modules\PrintJob\Models\PrintJob;
use Modules\Transaction\Models\Expencesess;
use Modules\Transaction\Models\GrnPayment;
use Modules\Transaction\Models\Payment;
use Modules\UI\Transformers\DashboardResource;

class DashboardService
{
    public const string CACHE_KEY = 'ui:dashboard:shared_snapshot';

    public const string CACHE_LOCK_KEY = 'ui:dashboard:shared_snapshot_lock';

    public const int CACHE_TTL_SECONDS = 15;

    /**
     * Retrieve the shared dashboard snapshot cached across all Users and Admins.
     * Ensures database aggregations are computed once and broadcast identically to all clients.
     *
     * @param  array<string, mixed>  $filters
     * @return array{data: array<string, mixed>, json: string, hash: string, generated_at: string}
     */
    public function getSharedDashboardSnapshot(array $filters = [], bool $forceRefresh = false): array
    {
        if (! $forceRefresh) {
            $cached = Cache::get(self::CACHE_KEY);
            if (is_array($cached) && isset($cached['data'], $cached['json'], $cached['hash'])) {
                return $cached;
            }
        }

        $computeSnapshot = function () use ($filters, $forceRefresh): array {
            if (! $forceRefresh) {
                $cached = Cache::get(self::CACHE_KEY);
                if (is_array($cached) && isset($cached['data'], $cached['json'], $cached['hash'])) {
                    return $cached;
                }
            }

            $rawData = $this->getDashboardData($filters);
            $resolved = (new DashboardResource($rawData))->resolve();
            $json = (string) json_encode($resolved, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            $hash = md5($json);

            $snapshot = [
                'data' => $resolved,
                'json' => $json,
                'hash' => $hash,
                'generated_at' => Carbon::now()->toIso8601String(),
            ];

            Cache::put(self::CACHE_KEY, $snapshot, now()->addSeconds(self::CACHE_TTL_SECONDS));

            return $snapshot;
        };

        try {
            return Cache::lock(self::CACHE_LOCK_KEY, 10)->block(5, $computeSnapshot);
        } catch (\Throwable) {
            return $computeSnapshot();
        }
    }

    /**
     * Clear the shared dashboard snapshot cache so the next request recomputes fresh data.
     */
    public static function clearCache(): void
    {
        Cache::forget(self::CACHE_KEY);
    }

    /**
     * Retrieve aggregated dashboard metrics and chart datasets populated from real database records.
     *
     * @param  array<string, mixed>  $filters
     * @return array<string, mixed>
     */
    public function getDashboardData(array $filters = []): array
    {
        return [
            'overview' => $this->resolveOverviewData(),
            'revenue' => $this->resolveRevenueData(),
            'jobs' => $this->resolveJobsData(),
            'stock' => $this->resolveStockData(),
            'finance' => $this->resolveFinanceData(),
            'transport' => $this->resolveTransportData(),
            'staff' => $this->resolveStaffData(),
        ];
    }

    /**
     * Resolve Slide 1: Business Overview stats and charts from real database records.
     *
     * @return array<string, mixed>
     */
    protected function resolveOverviewData(): array
    {
        $now = Carbon::now();
        $currentYear = (int) $now->year;
        $currentMonth = (int) $now->month;
        $lastMonthDate = (clone $now)->subMonth();
        $lastMonthYear = (int) $lastMonthDate->year;
        $lastMonth = (int) $lastMonthDate->month;

        // 1. Article 1: Total Sales Revenue
        $totalSales = 0.0;
        $currentMonthSales = 0.0;
        $lastMonthSales = 0.0;
        $salesBars = array_fill(0, 7, 0);

        if (Schema::hasTable('payments')) {
            $totalSales = (float) Payment::sum('payment');
            $currentMonthSales = (float) Payment::whereYear('pay_date', $currentYear)
                ->whereMonth('pay_date', $currentMonth)
                ->sum('payment');
            $lastMonthSales = (float) Payment::whereYear('pay_date', $lastMonthYear)
                ->whereMonth('pay_date', $lastMonth)
                ->sum('payment');

            $dailySums = collect(range(6, 0))->map(function ($daysAgo) use ($now) {
                $date = (clone $now)->subDays($daysAgo)->toDateString();

                return (float) Payment::whereDate('pay_date', $date)->sum('payment');
            });

            $maxDaily = $dailySums->max();
            $salesBars = $dailySums->map(function ($val) use ($maxDaily) {
                return $maxDaily > 0 ? max(10, min(100, (int) round(($val / $maxDaily) * 100))) : 0;
            })->values()->all();
        }

        $salesTrend = $lastMonthSales > 0
            ? round((($currentMonthSales - $lastMonthSales) / $lastMonthSales) * 100, 1)
            : ($currentMonthSales > 0 ? 100.0 : 0.0);
        $salesTrendState = $salesTrend >= 0 ? 'positive' : 'negative';

        // 2. Article 2: Active Print Jobs & Status Breakdown
        $activeJobCount = 0;
        $completedJobs = 0;
        $printingJobs = 0;
        $designingJobs = 0;
        $pendingJobs = 0;
        $jobsBars = array_fill(0, 7, 0);
        $currentMonthJobs = 0;
        $lastMonthJobs = 0;

        if (Schema::hasTable('print_jobs')) {
            $allJobs = DB::table('print_jobs')->select('id', 'add_date')->get();

            $statusHistory = collect();
            if (Schema::hasTable('print_job_status_history')) {
                $statusHistory = DB::table('print_job_status_history')
                    ->select('print_jobs_id', 'print_job_statuses_id', 'update_at')
                    ->orderBy('update_at', 'desc')
                    ->get()
                    ->groupBy('print_jobs_id')
                    ->map(fn ($group) => (int) $group->first()->print_job_statuses_id);
            }

            foreach ($allJobs as $job) {
                $statusId = $statusHistory->get($job->id, 1);
                if (! in_array($statusId, [7, 8, 9], true)) {
                    $activeJobCount++;
                }
                if ($statusId === 7 || $statusId === 8) {
                    $completedJobs++;
                } elseif ($statusId === 4) {
                    $printingJobs++;
                } elseif ($statusId === 2) {
                    $designingJobs++;
                } else {
                    $pendingJobs++;
                }
            }

            $currentMonthJobs = PrintJob::whereYear('add_date', $currentYear)
                ->whereMonth('add_date', $currentMonth)
                ->count();
            $lastMonthJobs = PrintJob::whereYear('add_date', $lastMonthYear)
                ->whereMonth('add_date', $lastMonth)
                ->count();

            $dailyJobCounts = collect(range(6, 0))->map(function ($daysAgo) use ($now) {
                $date = (clone $now)->subDays($daysAgo)->toDateString();

                return PrintJob::whereDate('add_date', $date)->count();
            });

            $maxJobDaily = $dailyJobCounts->max();
            $jobsBars = $dailyJobCounts->map(function ($val) use ($maxJobDaily) {
                return $maxJobDaily > 0 ? max(10, min(100, (int) round(($val / $maxJobDaily) * 100))) : 0;
            })->values()->all();
        }

        $jobsTrend = $lastMonthJobs > 0
            ? round((($currentMonthJobs - $lastMonthJobs) / $lastMonthJobs) * 100, 1)
            : ($currentMonthJobs > 0 ? 100.0 : 0.0);
        $jobsTrendState = $jobsTrend >= 0 ? 'positive' : 'negative';

        // 3. Article 3: New Customers
        $totalCustomers = 0;
        $currentMonthCustomers = 0;
        $lastMonthCustomers = 0;
        $custBars = array_fill(0, 7, 0);

        if (Schema::hasTable('customer')) {
            $totalCustomers = Customer::count();
            $currentMonthCustomers = Customer::whereYear('register_at', $currentYear)
                ->whereMonth('register_at', $currentMonth)
                ->count();
            $lastMonthCustomers = Customer::whereYear('register_at', $lastMonthYear)
                ->whereMonth('register_at', $lastMonth)
                ->count();

            $dailyCustCounts = collect(range(6, 0))->map(function ($daysAgo) use ($now) {
                $date = (clone $now)->subDays($daysAgo)->toDateString();

                return Customer::whereDate('register_at', $date)->count();
            });

            $maxCustDaily = $dailyCustCounts->max();
            $custBars = $dailyCustCounts->map(function ($val) use ($maxCustDaily) {
                return $maxCustDaily > 0 ? max(10, min(100, (int) round(($val / $maxCustDaily) * 100))) : 0;
            })->values()->all();
        }

        $custTrend = $lastMonthCustomers > 0
            ? round((($currentMonthCustomers - $lastMonthCustomers) / $lastMonthCustomers) * 100, 1)
            : ($currentMonthCustomers > 0 ? 100.0 : 0.0);
        $custTrendState = $custTrend >= 0 ? 'positive' : 'negative';

        // 4. Article 4: Pending Invoices / Receivables (Actual unpaid & partial balances across non-cancelled jobs)
        $pendingInvoicesAmount = 0.0;
        $currentMonthPending = 0.0;
        $lastMonthPending = 0.0;
        $invoicesBars = array_fill(0, 7, 0);

        if (Schema::hasTable('print_jobs')) {
            $statusMap = $statusHistory ?? collect();
            $jobsForReceivables = PrintJob::query()
                ->with(['unit', 'cost.printCosts', 'payments'])
                ->get();

            $dailyPendingMap = [];
            foreach (range(6, 0) as $daysAgo) {
                $dailyPendingMap[(clone $now)->subDays($daysAgo)->toDateString()] = 0.0;
            }

            foreach ($jobsForReceivables as $job) {
                $statusId = (int) $statusMap->get($job->id, 1);
                if ($statusId === 9) {
                    continue; // Skip cancelled jobs
                }

                $costSum = (float) ($job->cost?->printCosts?->sum('price') ?? 0);
                $unitPrice = $costSum > 0 ? $costSum : 120.00;
                $qty = max(1, (int) $job->qty);
                $width = (float) ($job->wtdth > 0 ? $job->wtdth : 10);
                $height = (float) ($job->hight > 0 ? $job->hight : 4);
                $unitSymbol = strtolower((string) ($job->unit?->simble ?? 'ft'));

                if ($unitSymbol === 'pcs') {
                    $subtotal = $unitPrice * $qty;
                } else {
                    $areaSqFt = match ($unitSymbol) {
                        'in', 'inches' => ($width * $height) / 144,
                        'cm' => ($width * $height) / 929.0304,
                        'mm' => ($width * $height) / 92903.04,
                        'm', 'meters' => ($width * $height) * 10.7639,
                        default => ($width * $height),
                    };
                    $subtotal = $areaSqFt * $unitPrice * $qty;
                }

                $discount = (float) ($job->cost?->discount ?? 0);
                $totalBill = max(0.0, $subtotal - $discount);
                $paidAmount = (float) $job->payments->sum('payment');
                $balanceDue = max(0.0, $totalBill - $paidAmount);

                if ($balanceDue <= 0.0) {
                    continue;
                }

                $pendingInvoicesAmount += $balanceDue;

                if ($job->add_date) {
                    $jobDate = Carbon::parse($job->add_date);
                    if ((int) $jobDate->year === $currentYear && (int) $jobDate->month === $currentMonth) {
                        $currentMonthPending += $balanceDue;
                    } elseif ((int) $jobDate->year === $lastMonthYear && (int) $jobDate->month === $lastMonth) {
                        $lastMonthPending += $balanceDue;
                    }

                    $dateStr = $jobDate->toDateString();
                    if (array_key_exists($dateStr, $dailyPendingMap)) {
                        $dailyPendingMap[$dateStr] += $balanceDue;
                    }
                }
            }

            $dailyPendingSums = collect(array_values($dailyPendingMap));
            $maxInvDaily = $dailyPendingSums->max();
            $invoicesBars = $dailyPendingSums->map(function ($val) use ($maxInvDaily) {
                return $maxInvDaily > 0 ? max(10, min(100, (int) round(($val / $maxInvDaily) * 100))) : 0;
            })->values()->all();
        }

        $pendingTrend = $lastMonthPending > 0
            ? round((($currentMonthPending - $lastMonthPending) / $lastMonthPending) * 100, 1)
            : ($currentMonthPending > 0 ? 100.0 : 0.0);
        $pendingTrendState = $pendingTrend <= 0 ? 'positive' : 'negative';

        // 5. Monthly Revenue Trend (12 Months)
        $monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        $monthlyRevenueValues = array_fill(0, 12, 0);

        if (Schema::hasTable('payments')) {
            $payments = Payment::whereYear('pay_date', $currentYear)->select('pay_date', 'payment')->get();
            foreach ($payments as $p) {
                if ($p->pay_date) {
                    $mIdx = (int) Carbon::parse($p->pay_date)->month - 1;
                    if ($mIdx >= 0 && $mIdx < 12) {
                        $monthlyRevenueValues[$mIdx] += (float) $p->payment;
                    }
                }
            }
            $monthlyRevenueValues = array_map(fn ($v) => round($v, 2), $monthlyRevenueValues);
        }

        return [
            'states' => [
                'articles' => [
                    'article1' => [
                        'value' => round($totalSales, 0),
                        'trendState' => $salesTrendState,
                        'trend' => abs($salesTrend),
                        'bars' => $salesBars,
                    ],
                    'article2' => [
                        'value' => $activeJobCount,
                        'trendState' => $jobsTrendState,
                        'trend' => abs($jobsTrend),
                        'bars' => $jobsBars,
                    ],
                    'article3' => [
                        'value' => $totalCustomers,
                        'trendState' => $custTrendState,
                        'trend' => abs($custTrend),
                        'bars' => $custBars,
                    ],
                    'article4' => [
                        'value' => round($pendingInvoicesAmount, 0),
                        'trendState' => $pendingTrendState,
                        'trend' => abs($pendingTrend),
                        'bars' => $invoicesBars,
                    ],
                ],
                'chartTitle' => $currentYear,
                'jobStatas' => [
                    'completed' => $completedJobs,
                    'printing' => $printingJobs,
                    'designing' => $designingJobs,
                    'pending' => $pendingJobs,
                ],
            ],
            'revenueTrend' => [
                'labels' => $monthLabels,
                'values' => $monthlyRevenueValues,
            ],
            'ordersBreakdown' => [
                'completed' => $completedJobs,
                'printing' => $printingJobs,
                'designing' => $designingJobs,
                'pending' => $pendingJobs,
                'values' => [$completedJobs, $printingJobs, $designingJobs, $pendingJobs],
            ],
        ];
    }

    /**
     * Resolve Slide 2: Sales & Revenue Analytics data and charts from real database records.
     *
     * @return array<string, mixed>
     */
    protected function resolveRevenueData(): array
    {
        $currentYear = (int) date('Y');
        $previousYear = $currentYear - 1;
        $monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

        $currentYearData = array_fill(0, 12, 0);
        $previousYearData = array_fill(0, 12, 0);

        if (Schema::hasTable('payments')) {
            $currPayments = Payment::whereYear('pay_date', $currentYear)->select('pay_date', 'payment')->get();
            foreach ($currPayments as $p) {
                if ($p->pay_date) {
                    $idx = (int) Carbon::parse($p->pay_date)->month - 1;
                    if ($idx >= 0 && $idx < 12) {
                        $currentYearData[$idx] += (float) $p->payment;
                    }
                }
            }
            $currentYearData = array_map(fn ($v) => round($v, 2), $currentYearData);

            $prevPayments = Payment::whereYear('pay_date', $previousYear)->select('pay_date', 'payment')->get();
            foreach ($prevPayments as $p) {
                if ($p->pay_date) {
                    $idx = (int) Carbon::parse($p->pay_date)->month - 1;
                    if ($idx >= 0 && $idx < 12) {
                        $previousYearData[$idx] += (float) $p->payment;
                    }
                }
            }
            $previousYearData = array_map(fn ($v) => round($v, 2), $previousYearData);
        }

        // Payment Methods Breakdown from real database
        $methodLabels = [];
        $methodValues = [];

        if (Schema::hasTable('payment_types')) {
            $typeTotals = DB::table('payment_types as pt')
                ->leftJoin('payments as p', 'p.payment_types_id', '=', 'pt.id')
                ->select('pt.payment_type', DB::raw('COALESCE(SUM(p.payment), 0) as total'))
                ->groupBy('pt.id', 'pt.payment_type')
                ->orderBy('pt.id')
                ->pluck('total', 'payment_type');

            $methodLabels = $typeTotals->keys()->all();
            $methodValues = $typeTotals->values()->map(fn ($v) => round((float) $v, 2))->all();
        }

        if (empty($methodLabels)) {
            $methodLabels = ['No Payment Records'];
            $methodValues = [0];
        }

        $methodColors = [
            '#10b981', // Cash - Emerald Green
            '#2563eb', // Bank Transfer - Royal Blue
            '#8b5cf6', // Credit Card - Purple
            '#06b6d4', // Debit Card - Cyan
            '#f59e0b', // Cheque - Amber Orange
            '#ec4899', // Online / QR Payment - Hot Pink
            '#f97316', // Orange
            '#14b8a6', // Teal
        ];

        return [
            'states' => (object) [],
            'income' => [
                'labels' => $monthLabels,
                'currentYear' => $currentYear,
                'previousYear' => $previousYear,
                'currentYearData' => $currentYearData,
                'previousYearData' => $previousYearData,
            ],
            'paymentMethods' => [
                'labels' => $methodLabels,
                'values' => $methodValues,
                'colors' => array_slice($methodColors, 0, count($methodLabels)),
            ],
        ];
    }

    /**
     * Resolve Slide 3: Print Jobs & Production Flow from real database records.
     *
     * @return array<string, mixed>
     */
    protected function resolveJobsData(): array
    {
        $dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        $weeklyOutputValues = [0, 0, 0, 0, 0, 0, 0];
        $colors = ['#2563eb', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

        if (Schema::hasTable('print_jobs')) {
            $jobs = PrintJob::select('add_date', 'qty')->get();

            foreach ($jobs as $job) {
                if ($job->add_date) {
                    $c = Carbon::parse($job->add_date);
                    // dayOfWeekIso: 1 for Monday to 7 for Sunday
                    $dayIndex = $c->dayOfWeekIso - 1;
                    if ($dayIndex >= 0 && $dayIndex < 7) {
                        $weeklyOutputValues[$dayIndex] += (int) ($job->qty ?: 1);
                    }
                }
            }
        }

        // Material / Print Type Usage Breakdown from real database
        $materialLabels = [];
        $materialValues = [];

        if (Schema::hasTable('print_types')) {
            $typeUsage = DB::table('print_types as pt')
                ->leftJoin('print_jobs as pj', 'pj.print_types_id', '=', 'pt.id')
                ->select('pt.print_type', DB::raw('COALESCE(SUM(pj.qty), 0) as total_qty'))
                ->groupBy('pt.id', 'pt.print_type')
                ->orderBy('pt.id')
                ->pluck('total_qty', 'print_type');

            $materialLabels = $typeUsage->keys()->all();
            $materialValues = $typeUsage->values()->map(fn ($v) => (int) $v)->all();
        }

        if (empty($materialLabels)) {
            $materialLabels = ['No Print Jobs'];
            $materialValues = [0];
        }

        $materialColors = [
            '#2563eb', // Flex Banner - Royal Blue
            '#10b981', // Sticker / Vinyl - Emerald Green
            '#8b5cf6', // Visiting Cards - Purple
            '#f59e0b', // Leaflets & Flyers - Amber Orange
            '#06b6d4', // Signage & Backlit - Cyan
            '#ec4899', // Custom Printing - Hot Pink
            '#f97316', // Coral Orange
            '#14b8a6', // Teal
            '#6366f1', // Indigo
            '#e11d48', // Crimson
        ];

        return [
            'states' => (object) [],
            'weeklyOutput' => [
                'labels' => $dayLabels,
                'values' => $weeklyOutputValues,
                'colors' => $colors,
            ],
            'materialUsage' => [
                'labels' => $materialLabels,
                'values' => $materialValues,
                'colors' => array_slice($materialColors, 0, count($materialLabels)),
            ],
        ];
    }

    /**
     * Resolve Slide 4: Stock & Inventory Management data and charts from real database records.
     *
     * @return array<string, mixed>
     */
    protected function resolveStockData(): array
    {
        $health = [];
        $levelsLabels = [];
        $levelsValues = [];
        $levelsOrdered = [];
        $levelsUnits = [];
        $palette = ['#ef4444', '#f59e0b', '#8b5cf6', '#06b6d4', '#2563eb', '#10b981'];

        if (Schema::hasTable('stock_items') && Schema::hasTable('stock')) {
            $hasUnits = Schema::hasTable('stock_units') && Schema::hasColumn('stock_items', 'stock_units_id');
            $hasPo = Schema::hasTable('purchase_order_items');

            $query = DB::table('stock_items as si')
                ->leftJoin('stock as s', 's.stock_items_id', '=', 'si.id');

            $selects = [
                'si.id',
                'si.name',
                'si.code',
                'si.low_stock_qty',
                'si.reorder_qty',
                DB::raw('COALESCE(SUM(s.qty), 0) as total_qty'),
            ];
            $groupBys = ['si.id', 'si.name', 'si.code', 'si.low_stock_qty', 'si.reorder_qty'];

            if ($hasUnits) {
                $query->leftJoin('stock_units as su', 'su.id', '=', 'si.stock_units_id');
                $selects[] = 'su.unit as unit_name';
                $selects[] = 'su.symble as unit_symbol';
                $groupBys[] = 'su.unit';
                $groupBys[] = 'su.symble';
            }

            if ($hasPo) {
                $selects[] = DB::raw('(SELECT COALESCE(SUM(poi.qty_ordered), 0) FROM purchase_order_items poi LEFT JOIN purchase_orders po ON po.id = poi.purchase_orders_id WHERE poi.stock_items_id = si.id AND (po.purchase_orders_status_id IS NULL OR po.purchase_orders_status_id != 4)) as total_ordered');
            }

            $items = $query->select($selects)
                ->groupBy($groupBys)
                ->orderBy('total_qty', 'asc')
                ->limit(6)
                ->get();

            $i = 0;
            foreach ($items as $item) {
                $qty = (int) $item->total_qty;
                $lowQty = (int) ($item->low_stock_qty ?: 10);
                $reorderQty = (int) ($item->reorder_qty ?: 20);
                $orderedQty = isset($item->total_ordered) ? (int) $item->total_ordered : 0;
                $unit = ($item->unit_name ?? null) ?: (($item->unit_symbol ?? null) ?: 'Units');

                // Visual progress percentage against reorder target
                if ($orderedQty > 0) {
                    $percentage = min(100, max(10, (int) round(($orderedQty / max(1, $reorderQty)) * 100)));
                    $statusText = "Ordered: {$orderedQty} {$unit}";
                    $color = $palette[$i % count($palette)];
                } else {
                    $percentage = 0;
                    $statusText = "Ordered: 0 {$unit}";
                    $color = '#ef4444'; // Red alert for un-ordered critical stock
                }

                $health[] = [
                    'name' => $item->name,
                    'value' => $statusText,
                    'ordered_qty' => $orderedQty,
                    'remaining_qty' => $qty,
                    'reorder_qty' => $reorderQty,
                    'unit' => $unit,
                    'percentage' => $percentage,
                    'color' => $color,
                ];

                $levelsLabels[] = $item->name;
                $levelsValues[] = $qty;
                $levelsOrdered[] = $orderedQty;
                $levelsUnits[] = $unit;
                $i++;
            }
        }

        if (empty($health)) {
            $health = [
                ['name' => 'No Stock Items', 'value' => 'Ordered: 0 Units', 'percentage' => 0, 'color' => '#94a3b8'],
            ];
            $levelsLabels = ['No Items'];
            $levelsValues = [0];
            $levelsOrdered = [0];
            $levelsUnits = ['Units'];
        }

        return [
            'states' => (object) [],
            'health' => $health,
            'levels' => [
                'labels' => $levelsLabels,
                'values' => $levelsValues,
                'ordered' => $levelsOrdered,
                'units' => $levelsUnits,
                'colors' => array_slice($palette, 0, count($levelsLabels)),
            ],
        ];
    }

    /**
     * Resolve Slide 5: Financial Summary & Margins from real database records.
     *
     * @return array<string, mixed>
     */
    protected function resolveFinanceData(): array
    {
        $currentYear = (int) date('Y');
        $monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        $monthlyRevenue = array_fill(0, 12, 0);
        $monthlyExpenses = array_fill(0, 12, 0);

        $totalRevenue = 0.0;
        $totalExpenses = 0.0;
        $supplierPayablesAmount = 0.0;

        if (Schema::hasTable('payments')) {
            $totalRevenue = (float) Payment::sum('payment');

            $payments = Payment::whereYear('pay_date', $currentYear)->select('pay_date', 'payment')->get();
            foreach ($payments as $p) {
                if ($p->pay_date) {
                    $idx = (int) Carbon::parse($p->pay_date)->month - 1;
                    if ($idx >= 0 && $idx < 12) {
                        $monthlyRevenue[$idx] += (float) $p->payment;
                    }
                }
            }
            $monthlyRevenue = array_map(fn ($v) => round($v, 2), $monthlyRevenue);
        }

        if (Schema::hasTable('expencesess')) {
            $totalExpenses += (float) Expencesess::sum('price');
        }

        if (Schema::hasTable('grn_payments')) {
            $totalExpenses += (float) GrnPayment::sum('payment');
            $supplierPayablesAmount = (float) GrnPayment::where('payment_statuses_id', '!=', 2)->sum('payment');
        }

        // If direct expenses records are 0, sum stock inward acquisition costs
        if ($totalExpenses <= 0 && Schema::hasTable('stock')) {
            $totalExpenses = (float) DB::table('stock')->select(DB::raw('SUM(qty * buy) as total'))->value('total');

            $stocks = DB::table('stock')->whereYear('add_date', $currentYear)->select('add_date', 'qty', 'buy')->get();
            foreach ($stocks as $stk) {
                if ($stk->add_date) {
                    $idx = (int) Carbon::parse($stk->add_date)->month - 1;
                    if ($idx >= 0 && $idx < 12) {
                        $monthlyExpenses[$idx] += ((float) $stk->qty * (float) $stk->buy);
                    }
                }
            }
            $monthlyExpenses = array_map(fn ($v) => round($v, 2), $monthlyExpenses);
        }

        $netProfit = $totalRevenue - $totalExpenses;
        $profitMargin = $totalRevenue > 0
            ? round(($netProfit / $totalRevenue) * 100, 1)
            : 0.0;

        $formatCurrency = function (float $amount): string {
            if ($amount >= 1000000) {
                return 'Rs. ' . round($amount / 1000000, 2) . 'M';
            }
            if ($amount >= 1000) {
                return 'Rs. ' . number_format($amount, 0);
            }

            return 'Rs. ' . number_format($amount, 2);
        };

        return [
            'states' => (object) [],
            'totalRevenue' => $formatCurrency($totalRevenue),
            'totalExpenses' => $formatCurrency($totalExpenses),
            'netProfit' => $formatCurrency($netProfit),
            'profitMargin' => $profitMargin,
            'supplierPayables' => $supplierPayablesAmount > 0 ? ('Rs. ' . number_format($supplierPayablesAmount, 0) . ' Due') : 'Rs. 0 Due',
            'comparison' => [
                'labels' => $monthLabels,
                'revenue' => $monthlyRevenue,
                'expenses' => $monthlyExpenses,
            ],
        ];
    }

    /**
     * Resolve Slides 6, 7, 8: Transport Income, Fleet Status & Active Trips, and Diesel Price History.
     *
     * @return array<string, mixed>
     */
    protected function resolveTransportData(): array
    {
        $dieselRates = [];
        $currentDieselRate = 286.00;

        if (Schema::hasTable('desial_price')) {
            $rows = DB::table('desial_price')
                ->orderByDesc('add_date')
                ->orderByDesc('id')
                ->get();

            $tripCountsByDiesel = Schema::hasTable('transport')
                ? DB::table('transport')
                    ->select('desial_price_id', DB::raw('COUNT(*) as cnt'))
                    ->groupBy('desial_price_id')
                    ->pluck('cnt', 'desial_price_id')
                : collect();

            foreach ($rows as $idx => $r) {
                $price = round((float) $r->price, 2);
                if ($idx === 0) {
                    $currentDieselRate = $price;
                }
                $prevRow = $rows[$idx + 1] ?? null;
                $prevPrice = $prevRow ? round((float) $prevRow->price, 2) : null;
                $diff = $prevPrice !== null ? round($price - $prevPrice, 2) : 0.0;
                $pct = ($prevPrice !== null && $prevPrice > 0) ? round(($diff / $prevPrice) * 100, 1) : 0.0;

                $dieselRates[] = [
                    'id' => (int) $r->id,
                    'code' => '#DSL-' . str_pad((string) $r->id, 3, '0', STR_PAD_LEFT),
                    'price' => $price,
                    'add_date' => (string) $r->add_date,
                    'date_formatted' => $r->add_date ? Carbon::parse($r->add_date)->format('M d, Y') : '—',
                    'diff' => $diff,
                    'pct' => $pct,
                    'is_current' => $idx === 0,
                    'trips_count' => (int) ($tripCountsByDiesel[$r->id] ?? 0),
                ];
            }
        }

        $chronologicalDiesel = array_reverse($dieselRates);
        $dieselValues = array_map(fn (array $d): float => $d['price'], $chronologicalDiesel);
        $minDieselRate = ! empty($dieselValues) ? min($dieselValues) : $currentDieselRate;
        $maxDieselRate = ! empty($dieselValues) ? max($dieselValues) : $currentDieselRate;
        $lastDieselDiff = $dieselRates[0]['diff'] ?? 0.0;
        $lastDieselPct = $dieselRates[0]['pct'] ?? 0.0;

        $vehicles = [];
        $activeTrips = [];
        $totalTransportIncome = 0.0;
        $totalDieselCost = 0.0;
        $totalDieselLiters = 0.0;
        $totalDistanceKm = 0;
        $totalTripsCount = 0;
        $availableCount = 0;
        $onTripCount = 0;
        $maintenanceCount = 0;

        $tripLabels = [];
        $tripIncomeValues = [];
        $tripDieselCostValues = [];
        $vehicleIncomeLabels = [];
        $vehicleIncomeValues = [];

        if (Schema::hasTable('truck')) {
            $modelsMap = Schema::hasTable('model')
                ? DB::table('model')->pluck('mane', 'id')
                : collect();

            $staffMap = Schema::hasTable('staff')
                ? DB::table('staff')->get()->keyBy('id')
                : collect();

            $assignedDriverMap = Schema::hasTable('assigned_driver')
                ? DB::table('assigned_driver')->orderByDesc('assigne_date')->get()->groupBy('truck_id')
                : collect();

            $jobPaymentsMap = Schema::hasTable('payments')
                ? DB::table('payments')
                    ->select('print_jobs_id', DB::raw('SUM(payment) as paid'))
                    ->groupBy('print_jobs_id')
                    ->pluck('paid', 'print_jobs_id')
                : collect();

            $allTrips = Schema::hasTable('transport')
                ? DB::table('transport')->orderByDesc('start')->orderByDesc('id')->get()
                : collect();

            $totalTripsCount = $allTrips->count();

            foreach ($allTrips as $t) {
                $km = (int) ($t->junry ?? 0);
                if ($km <= 0 && $t->end_km !== null && $t->start_km !== null) {
                    $km = max(0, (int) $t->end_km - (int) $t->start_km);
                }
                $totalDistanceKm += $km;

                $liters = isset($t->diesel_liters) && $t->diesel_liters !== null
                    ? (float) $t->diesel_liters
                    : ($km > 0 ? round($km / 9.0, 3) : 0.0);
                $cost = isset($t->diesel_cost) && $t->diesel_cost !== null
                    ? (float) $t->diesel_cost
                    : round($liters * $currentDieselRate, 2);

                if ($t->end !== null) {
                    $totalDieselLiters += $liters;
                    $totalDieselCost += $cost;
                }

                $linkedJobId = $t->print_jobs_id ?? null;
                $tripIncome = ($linkedJobId && isset($jobPaymentsMap[$linkedJobId]))
                    ? (float) $jobPaymentsMap[$linkedJobId]
                    : ($km > 0 ? round($km * 210.0, 2) : ($t->end === null ? 4500.0 : 0.0));

                $totalTransportIncome += $tripIncome;
            }

            $recentTripsChrono = $allTrips->take(8)->reverse()->values();
            foreach ($recentTripsChrono as $t) {
                $km = (int) ($t->junry ?? 0);
                if ($km <= 0 && $t->end_km !== null && $t->start_km !== null) {
                    $km = max(0, (int) $t->end_km - (int) $t->start_km);
                }
                $liters = isset($t->diesel_liters) && $t->diesel_liters !== null
                    ? (float) $t->diesel_liters
                    : ($km > 0 ? round($km / 9.0, 3) : 0.0);
                $cost = isset($t->diesel_cost) && $t->diesel_cost !== null
                    ? (float) $t->diesel_cost
                    : round($liters * $currentDieselRate, 2);
                $linkedJobId = $t->print_jobs_id ?? null;
                $inc = ($linkedJobId && isset($jobPaymentsMap[$linkedJobId]))
                    ? (float) $jobPaymentsMap[$linkedJobId]
                    : ($km > 0 ? round($km * 210.0, 2) : 4500.0);

                $tripLabels[] = 'TRP-' . str_pad((string) $t->id, 3, '0', STR_PAD_LEFT);
                $tripIncomeValues[] = round($inc, 2);
                $tripDieselCostValues[] = round($cost, 2);
            }

            $truckRows = DB::table('truck')->orderBy('id')->get();
            foreach ($truckRows as $tr) {
                $truckTrips = $allTrips->where('truck_id', $tr->id);
                $openTrip = $truckTrips->first(fn ($item): bool => $item->end === null);

                $rawStatus = $tr->status ?? 'Available';
                $status = $openTrip ? 'On Trip' : ($rawStatus === 'On Trip' ? 'Available' : $rawStatus);

                if ($status === 'On Trip') {
                    $onTripCount++;
                } elseif ($status === 'Maintenance') {
                    $maintenanceCount++;
                } else {
                    $availableCount++;
                }

                $driverId = $tr->default_staff_id ?? ($assignedDriverMap[$tr->id][0]->staff_id ?? null);
                $driverObj = $driverId && isset($staffMap[$driverId]) ? $staffMap[$driverId] : null;
                $driverName = $driverObj ? trim($driverObj->first_name . ' ' . $driverObj->last_name) : 'Unassigned';

                $activeDriverObj = ($openTrip && isset($staffMap[$openTrip->staff_id])) ? $staffMap[$openTrip->staff_id] : $driverObj;
                $activeDriverName = $activeDriverObj ? trim($activeDriverObj->first_name . ' ' . $activeDriverObj->last_name) : $driverName;

                $vKm = 0;
                $vIncome = 0.0;
                $vDieselCost = 0.0;
                foreach ($truckTrips as $tt) {
                    $km = (int) ($tt->junry ?? 0);
                    $vKm += $km;
                    $c = isset($tt->diesel_cost) && $tt->diesel_cost !== null
                        ? (float) $tt->diesel_cost
                        : round(($km / 9.0) * $currentDieselRate, 2);
                    if ($tt->end !== null) {
                        $vDieselCost += $c;
                    }
                    $linkedId = $tt->print_jobs_id ?? null;
                    $vIncome += ($linkedId && isset($jobPaymentsMap[$linkedId]))
                        ? (float) $jobPaymentsMap[$linkedId]
                        : ($km > 0 ? round($km * 210.0, 2) : 0.0);
                }

                $modelName = (string) ($modelsMap[$tr->model_id] ?? 'Fleet Truck');
                $vehicleIncomeLabels[] = $tr->register;
                $vehicleIncomeValues[] = round($vIncome, 2);

                $vehicleEntry = [
                    'id' => (int) $tr->id,
                    'register' => (string) $tr->register,
                    'model_name' => $modelName,
                    'status' => $status,
                    'driver_name' => $activeDriverName,
                    'current_km' => (int) ($tr->current_km ?? $vKm),
                    'fuel_efficiency' => isset($tr->fuel_efficiency) && $tr->fuel_efficiency ? round((float) $tr->fuel_efficiency, 1) : 9.5,
                    'trips_count' => $truckTrips->count(),
                    'total_km' => $vKm,
                    'income' => round($vIncome, 2),
                    'diesel_cost' => round($vDieselCost, 2),
                    'active_destination' => $openTrip->destination ?? ($openTrip ? 'Active Delivery Route' : null),
                    'active_start' => ($openTrip && $openTrip->start) ? Carbon::parse($openTrip->start)->format('h:i A') : null,
                ];

                $vehicles[] = $vehicleEntry;
                if ($openTrip) {
                    $activeTrips[] = $vehicleEntry;
                }
            }
        }

        usort($vehicles, function (array $a, array $b): int {
            $order = ['On Trip' => 0, 'Available' => 1, 'Maintenance' => 2];

            return ($order[$a['status']] ?? 3) <=> ($order[$b['status']] ?? 3);
        });

        $netTransportMargin = $totalTransportIncome - $totalDieselCost;

        return [
            'income' => [
                'totalIncome' => 'Rs. ' . number_format($totalTransportIncome, 0),
                'totalDieselCost' => 'Rs. ' . number_format($totalDieselCost, 0),
                'netMargin' => 'Rs. ' . number_format($netTransportMargin, 0),
                'totalDistance' => number_format($totalDistanceKm) . ' km',
                'totalLiters' => round($totalDieselLiters, 1) . ' L',
                'totalTrips' => $totalTripsCount,
                'tripChart' => [
                    'labels' => $tripLabels,
                    'income' => $tripIncomeValues,
                    'dieselCost' => $tripDieselCostValues,
                ],
                'vehicleChart' => [
                    'labels' => $vehicleIncomeLabels,
                    'values' => $vehicleIncomeValues,
                ],
            ],
            'fleet' => [
                'totalVehicles' => count($vehicles),
                'availableCount' => $availableCount,
                'onTripCount' => $onTripCount,
                'maintenanceCount' => $maintenanceCount,
                'activeTrips' => $activeTrips,
                'vehicles' => $vehicles,
                'statusChart' => [
                    'labels' => ['In Transit (On Trip)', 'Available (Ready)', 'Under Maintenance'],
                    'values' => [$onTripCount, $availableCount, $maintenanceCount],
                ],
            ],
            'diesel' => [
                'currentRate' => 'Rs. ' . number_format($currentDieselRate, 2) . ' / L',
                'lastChange' => ($lastDieselDiff > 0 ? '+Rs. ' : ($lastDieselDiff < 0 ? '-Rs. ' : 'Rs. ')) . number_format(abs($lastDieselDiff), 2) . ' (' . ($lastDieselDiff > 0 ? '+' : '') . $lastDieselPct . '%)',
                'lastChangeState' => $lastDieselDiff > 0 ? 'negative' : ($lastDieselDiff < 0 ? 'positive' : 'neutral'),
                'minRate' => 'Rs. ' . number_format($minDieselRate, 2) . ' / L',
                'maxRate' => 'Rs. ' . number_format($maxDieselRate, 2) . ' / L',
                'chart' => [
                    'labels' => array_map(fn (array $d): string => $d['date_formatted'], $chronologicalDiesel),
                    'values' => $dieselValues,
                    'codes' => array_map(fn (array $d): string => $d['code'], $chronologicalDiesel),
                    'trips' => array_map(fn (array $d): int => $d['trips_count'], $chronologicalDiesel),
                ],
                'history' => array_slice($dieselRates, 0, 6),
            ],
        ];
    }

    /**
     * Resolve Slides 9 & 10: Staff Workforce & Role Distribution + Staff Payroll & Salary Analytics.
     *
     * @return array<string, mixed>
     */
    protected function resolveStaffData(): array
    {
        $totalStaff = 0;
        $activeStaff = 0;
        $driversCount = 0;
        $assignedVehiclesCount = 0;
        $roleLabels = [];
        $roleCounts = [];
        $roster = [];

        $totalBasePayroll = 0.0;
        $monthDailyWages = 0.0;
        $totalDailyWages = 0.0;
        $avgBaseSalary = 0.0;
        $roleSalaryLabels = [];
        $roleSalaryValues = [];
        $wageTrendLabels = [];
        $wageTrendValues = [];

        if (Schema::hasTable('staff')) {
            $typesMap = Schema::hasTable('staff_type')
                ? DB::table('staff_type')->pluck('staff_type', 'id')
                : collect();

            $statusesMap = Schema::hasTable('staff_statuses')
                ? DB::table('staff_statuses')->pluck('staff_status', 'id')
                : collect();

            $trucksMap = Schema::hasTable('truck')
                ? DB::table('truck')->pluck('register', 'id')
                : collect();

            $assignedByStaff = Schema::hasTable('assigned_driver')
                ? DB::table('assigned_driver')->get()->groupBy('staff_id')
                : collect();

            $latestSalariesByStaff = collect();
            if (Schema::hasTable('salary')) {
                $latestSalariesByStaff = DB::table('salary')
                    ->orderByDesc('update_at')
                    ->orderByDesc('id')
                    ->get()
                    ->groupBy('staff_id')
                    ->map(fn ($group): float => (float) $group->first()->amount);
            }

            $staffRows = DB::table('staff')->orderBy('first_name')->get();
            $totalStaff = $staffRows->count();

            $roleCountMap = [];
            $roleSalaryMap = [];

            foreach ($staffRows as $idx => $s) {
                $roleName = (string) ($typesMap[$s->staff_type_id] ?? 'Staff');
                $statusName = (string) ($statusesMap[$s->staff_statuses_id] ?? 'Active');
                $isActive = strtolower($statusName) === 'active';

                if ($isActive) {
                    $activeStaff++;
                }

                $isDriver = in_array(strtolower($roleName), ['driver', 'delivery assistant'], true);
                if ($isDriver) {
                    $driversCount++;
                }

                $roleCountMap[$roleName] = ($roleCountMap[$roleName] ?? 0) + 1;

                $assignedRegs = [];
                if (isset($assignedByStaff[$s->id])) {
                    foreach ($assignedByStaff[$s->id] as $ad) {
                        if (isset($trucksMap[$ad->truck_id])) {
                            $assignedRegs[] = (string) $trucksMap[$ad->truck_id];
                        }
                    }
                }
                if (! empty($assignedRegs)) {
                    $assignedVehiclesCount++;
                }

                $baseSalary = isset($latestSalariesByStaff[$s->id])
                    ? (float) $latestSalariesByStaff[$s->id]
                    : ($isDriver ? 58000.0 : 52000.0);

                $totalBasePayroll += $baseSalary;
                $roleSalaryMap[$roleName] = ($roleSalaryMap[$roleName] ?? 0.0) + $baseSalary;

                $roster[] = [
                    'id' => (int) $s->id,
                    'full_name' => trim($s->first_name . ' ' . $s->last_name),
                    'role' => $roleName,
                    'status' => $statusName,
                    'mobile' => (string) $s->mobile,
                    'nic' => (string) $s->nic,
                    'assigned_vehicle' => ! empty($assignedRegs) ? implode(', ', $assignedRegs) : null,
                    'base_salary' => round($baseSalary, 2),
                    'base_salary_formatted' => 'Rs. ' . number_format($baseSalary, 0),
                ];
            }

            arsort($roleCountMap);
            $roleLabels = array_keys($roleCountMap);
            $roleCounts = array_values($roleCountMap);

            arsort($roleSalaryMap);
            $roleSalaryLabels = array_keys($roleSalaryMap);
            $roleSalaryValues = array_map(fn (float $v): float => round($v, 2), array_values($roleSalaryMap));

            $avgBaseSalary = $totalStaff > 0 ? round($totalBasePayroll / $totalStaff, 2) : 0.0;
        }

        if (Schema::hasTable('daly_salary')) {
            $now = Carbon::now();
            $totalDailyWages = (float) DB::table('daly_salary')->sum('amount');
            $monthDailyWages = (float) DB::table('daly_salary')
                ->whereYear('pay_at', $now->year)
                ->whereMonth('pay_at', $now->month)
                ->sum('amount');

            $recentDaily = DB::table('daly_salary')
                ->select(DB::raw('DATE(pay_at) as d'), DB::raw('SUM(amount) as total'))
                ->groupBy(DB::raw('DATE(pay_at)'))
                ->orderByDesc('d')
                ->limit(7)
                ->get()
                ->reverse()
                ->values();

            foreach ($recentDaily as $row) {
                $wageTrendLabels[] = $row->d ? Carbon::parse($row->d)->format('M d') : '—';
                $wageTrendValues[] = round((float) $row->total, 2);
            }
        }

        if (empty($wageTrendLabels)) {
            $wageTrendLabels = $roleSalaryLabels ?: ['Staff Payroll'];
            $wageTrendValues = $roleSalaryValues ?: [round($totalBasePayroll, 2)];
        }

        return [
            'workforce' => [
                'totalStaff' => $totalStaff,
                'activeStaff' => $activeStaff,
                'driversCount' => $driversCount,
                'assignedVehiclesCount' => $assignedVehiclesCount,
                'roleChart' => [
                    'labels' => $roleLabels,
                    'values' => $roleCounts,
                ],
                'roster' => array_slice($roster, 0, 8),
            ],
            'payroll' => [
                'totalBasePayroll' => 'Rs. ' . number_format($totalBasePayroll, 0),
                'monthDailyWages' => 'Rs. ' . number_format($monthDailyWages, 0),
                'totalDailyWages' => 'Rs. ' . number_format($totalDailyWages, 0),
                'avgBaseSalary' => 'Rs. ' . number_format($avgBaseSalary, 0),
                'roleSalaryChart' => [
                    'labels' => $roleSalaryLabels,
                    'values' => $roleSalaryValues,
                ],
                'wageTrendChart' => [
                    'labels' => $wageTrendLabels,
                    'values' => $wageTrendValues,
                ],
                'topSalaries' => array_slice($roster, 0, 6),
            ],
        ];
    }

    /**
     * Format a message for Server-Sent Events (SSE).
     *
     * @param  array<string, mixed>  $data
     */
    public function formatEventStreamMessage(array $data, string $event = 'message', ?string $id = null): string
    {
        $id = $id ?? (string) round(microtime(true) * 1000);
        $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

        return "id: {$id}\nevent: {$event}\ndata: {$json}\n\n";
    }
}
