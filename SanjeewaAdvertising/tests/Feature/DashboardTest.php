<?php

namespace Tests\Feature;

use Modules\Admin\Database\Seeders\AdminStatusSeeder;
use Modules\Admin\Database\Seeders\AdminTypeSeeder;
use Modules\Admin\Database\Seeders\DefaultAdminSeeder;
use Modules\Admin\Models\Admin;
use Modules\UI\Services\DashboardService;
use Modules\User\Database\Seeders\SystemModuleSeeder;
use Modules\User\Database\Seeders\UserStatusSeeder;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    private Admin $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->artisan('migrate');

        $this->seed(UserStatusSeeder::class);
        $this->seed(AdminStatusSeeder::class);
        $this->seed(AdminTypeSeeder::class);
        $this->seed(SystemModuleSeeder::class);
        $this->seed(DefaultAdminSeeder::class);

        $this->admin = Admin::where('username', 'admin')->first();
    }

    public function test_dashboard_page_loads_successfully(): void
    {
        $response = $this->actingAs($this->admin, 'admin')->get('/dashboard');

        $response->assertStatus(200);
        $response->assertSee('id="module-dashboard"', false);
        $response->assertSee('data-sse-url', false);
        $response->assertSee('id="transportIncomeChart"', false);
        $response->assertSee('id="fleetStatusChart"', false);
        $response->assertSee('id="dashDieselHistoryChart"', false);
        $response->assertSee('id="staffRoleChart"', false);
        $response->assertSee('id="staffPayrollTrendChart"', false);
        $response->assertSee('01 / 10');
        $response->assertDontSee('id="modalRecordInvoicePayment"', false);
        $response->assertDontSee('id="createOrderModal"', false);
    }

    public function test_dashboard_data_endpoint_returns_json_resource(): void
    {
        $response = $this->actingAs($this->admin, 'admin')->getJson('/dashboard/data');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'overview' => [
                    'states' => [
                        'articles' => [
                            'article1' => ['value', 'trendState', 'trend', 'bars'],
                            'article2' => ['value', 'trendState', 'trend', 'bars'],
                            'article3' => ['value', 'trendState', 'trend', 'bars'],
                            'article4' => ['value', 'trendState', 'trend', 'bars'],
                        ],
                        'chartTitle',
                        'jobStatas' => ['completed', 'printing', 'designing', 'pending'],
                    ],
                    'revenueTrend' => ['labels', 'values'],
                    'ordersBreakdown' => ['completed', 'printing', 'designing', 'pending', 'values'],
                ],
                'revenue' => [
                    'states',
                    'income' => ['labels', 'currentYear', 'previousYear', 'currentYearData', 'previousYearData'],
                    'paymentMethods' => ['labels', 'values'],
                ],
                'jobs' => [
                    'states',
                    'weeklyOutput' => ['labels', 'values', 'colors'],
                    'materialUsage' => ['labels', 'values'],
                ],
                'stock' => [
                    'states',
                    'health' => [
                        '*' => ['name', 'value', 'percentage', 'color'],
                    ],
                    'levels' => ['labels', 'values', 'colors'],
                ],
                'finance' => [
                    'states',
                    'totalRevenue',
                    'totalExpenses',
                    'netProfit',
                    'profitMargin',
                    'supplierPayables',
                    'comparison' => ['labels', 'revenue', 'expenses'],
                ],
                'transport' => [
                    'income' => ['totalIncome', 'totalDieselCost', 'netMargin', 'totalDistance', 'tripChart', 'vehicleChart'],
                    'fleet' => ['totalVehicles', 'availableCount', 'onTripCount', 'maintenanceCount', 'vehicles', 'statusChart'],
                    'diesel' => ['currentRate', 'lastChange', 'minRate', 'maxRate', 'chart', 'history'],
                ],
                'staff' => [
                    'workforce' => ['totalStaff', 'activeStaff', 'driversCount', 'assignedVehiclesCount', 'roleChart', 'roster'],
                    'payroll' => ['totalBasePayroll', 'monthDailyWages', 'totalDailyWages', 'avgBaseSalary', 'roleSalaryChart', 'wageTrendChart'],
                ],
            ]);
    }

    public function test_dashboard_stream_endpoint_returns_sse_stream(): void
    {
        $response = $this->actingAs($this->admin, 'admin')->get('/dashboard/stream');

        $response->assertStatus(200);
        $this->assertStringContainsString('text/event-stream', (string) $response->headers->get('Content-Type'));
        $this->assertStringContainsString('no-cache', (string) $response->headers->get('Cache-Control'));

        // Verify SSE payload structure
        $content = $response->streamedContent();
        $this->assertStringContainsString('retry: 5000', $content);
        $this->assertStringContainsString('event: message', $content);
        $this->assertStringContainsString('data: {"overview":', $content);
    }

    public function test_api_dashboard_endpoints(): void
    {
        $response = $this->getJson('/advertising/dashboard/data');
        $response->assertStatus(200)
            ->assertJsonStructure([
                'overview',
                'revenue',
                'jobs',
                'stock',
                'finance',
            ]);
    }

    public function test_shared_dashboard_stream_caches_snapshot_and_honors_last_event_id(): void
    {
        DashboardService::clearCache();

        $firstResponse = $this->actingAs($this->admin, 'admin')->get('/dashboard/stream');
        $firstResponse->assertStatus(200);
        $firstContent = $firstResponse->streamedContent();

        $this->assertStringContainsString('event: message', $firstContent);
        $this->assertMatchesRegularExpression('/id:\s*([a-f0-9]{32})/', $firstContent);

        preg_match('/id:\s*([a-f0-9]{32})/', $firstContent, $matches);
        $hash = $matches[1];

        // Second request with Last-Event-ID matching the shared snapshot hash should skip full payload
        $secondResponse = $this->actingAs($this->admin, 'admin')
            ->withHeaders(['Last-Event-ID' => $hash])
            ->get('/dashboard/stream?retry=15000');

        $secondResponse->assertStatus(200);
        $secondContent = $secondResponse->streamedContent();

        $this->assertStringContainsString('retry: 15000', $secondContent);
        $this->assertStringContainsString(': unchanged', $secondContent);
        $this->assertStringNotContainsString('data: {"overview":', $secondContent);
    }
}
