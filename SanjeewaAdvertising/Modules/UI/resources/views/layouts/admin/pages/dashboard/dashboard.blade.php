@extends('ui::layouts.master')

@section('title', 'Admin Dashboard')
@section('page_title', 'Admin Business Overview')
@section('breadcrumb')Admin Workspace / <span id="breadcrumbTitle">Dashboard</span>@endsection

@push('styles')
    {{ module_vite('build-ui', 'resources/assets/css/core.css') }}
    {{ module_vite('build-ui', 'resources/assets/css/dashboard.css') }}
@endpush

@section('content')

    <div class="app-layout app" id="app">

        @include('ui::components.sidebar')

        <!-- Sidebar Backdrop Overlay -->
        <div class="sidebar-overlay" id="sidebarOverlay"></div>

        <main class="main-area" id="mainArea">

            @include('ui::components.topbar')

            <!-- Dynamic Main Content Viewport -->
            <div class="main-content-viewport" id="mainContentViewport">

                <!-- ==================================================================
                     ADMIN MODULE: DASHBOARD (Visual Analytics 5-Slide Carousel)
                     ================================================================== -->
                <div class="app-module" id="module-dashboard" data-module="dashboard" data-sse-url="{{ route('ui.dashboard.stream') }}" data-api-url="{{ route('ui.dashboard.data') }}" data-initial-payload="{{ e(json_encode($dashboardData ?? [])) }}">
                    <script id="dashboard-initial-data" type="application/json">@json($dashboardData ?? [])</script>
                    <section class="dashboard-content">

                        <!-- Slide 1: Business Overview -->
                        @include('ui::layouts.admin.pages.dashboard.sliders.slide1')

                        <!-- Slide 2: Sales & Revenue Analytics -->
                        @include('ui::layouts.admin.pages.dashboard.sliders.slide2')

                        <!-- Slide 3: Print Jobs & Production -->
                        @include('ui::layouts.admin.pages.dashboard.sliders.slide3')

                        <!-- Slide 4: Stock & Inventory Management -->
                        @include('ui::layouts.admin.pages.dashboard.sliders.slide4')

                        <!-- Slide 5: Financial Summary & Profitability -->
                        @include('ui::layouts.admin.pages.dashboard.sliders.slide5')

                        <!-- Slide 6: Transport & Delivery Income Analytics -->
                        @include('ui::layouts.admin.pages.dashboard.sliders.slide6')

                        <!-- Slide 7: Fleet Status & Active Transport Dispatches -->
                        @include('ui::layouts.admin.pages.dashboard.sliders.slide7')

                        <!-- Slide 8: Diesel Price History Line Chart -->
                        @include('ui::layouts.admin.pages.dashboard.sliders.slide8')

                        <!-- Slide 9: Staff Workforce & Role Distribution -->
                        @include('ui::layouts.admin.pages.dashboard.sliders.slide9')

                        <!-- Slide 10: Staff Payroll & Salary Analytics -->
                        @include('ui::layouts.admin.pages.dashboard.sliders.slide10')

                        <!-- Slider Controller positioned at bottom-center of slider -->
                        <div class="slide-controls" id="slideControls">
                            <button class="control-button" id="previousSlide" aria-label="Previous slide" title="Previous slide"><i class="fa-solid fa-chevron-left"></i></button>
                            <div class="slide-dots" id="slideDots">
                                <button class="slide-dot active" data-index="0" aria-label="Slide 1"></button>
                                <button class="slide-dot" data-index="1" aria-label="Slide 2"></button>
                                <button class="slide-dot" data-index="2" aria-label="Slide 3"></button>
                                <button class="slide-dot" data-index="3" aria-label="Slide 4"></button>
                                <button class="slide-dot" data-index="4" aria-label="Slide 5"></button>
                                <button class="slide-dot" data-index="5" aria-label="Slide 6"></button>
                                <button class="slide-dot" data-index="6" aria-label="Slide 7"></button>
                                <button class="slide-dot" data-index="7" aria-label="Slide 8"></button>
                                <button class="slide-dot" data-index="8" aria-label="Slide 9"></button>
                                <button class="slide-dot" data-index="9" aria-label="Slide 10"></button>
                            </div>
                            <span class="slide-counter" id="slideCounter">01 / 10</span>
                            <button class="control-button" id="pauseSlides" aria-label="Pause slideshow" title="Pause slideshow"><i class="fa-solid fa-pause"></i></button>
                            <button class="control-button" id="nextSlide" aria-label="Next slide" title="Next slide"><i class="fa-solid fa-chevron-right"></i></button>
                        </div>
                    </section>

                    <footer class="dashboard-footer" id="dashboardFooter">
                        <span>&copy; {{ date('Y') }} {{ \Modules\UI\Http\Controllers\SettingsController::getAppSettings()['shop_name'] ?? 'Sanjeewa Advertising' }}</span>
                        <span>Enterprise Administrative Visual Analytics</span>
                    </footer>
                </div>

            </div>

        </main>

    </div>

    <!-- Toast Container -->
    <div class="po-toast-container" id="poToastContainer"></div>

@endsection

@push('scripts')
    {{ module_vite('build-ui', 'resources/assets/js/core.js') }}
    {{ module_vite('build-ui', 'resources/assets/js/admin/dashboard.js') }}
    {{ module_vite('build-ui', 'resources/assets/js/components/sidebar.js') }}
    {{ module_vite('build-ui', 'resources/assets/js/components/topbar.js') }}
@endpush

