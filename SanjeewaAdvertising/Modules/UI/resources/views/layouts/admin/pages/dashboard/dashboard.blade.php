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
                    <section class="dashboard-content" data-anim-enabled="1" data-anim-style="ripple" data-anim-dir="next">
                        <!-- Subtle Ambient Motion Glow Background -->
                        <div class="dash-ambient-bg" aria-hidden="true">
                            <span class="dash-ambient-orb orb-c"></span>
                            <span class="dash-ambient-orb orb-m"></span>
                            <span class="dash-ambient-orb orb-y"></span>
                        </div>

                        <!-- CMYK Auto-Play Slide Progress Bar -->
                        <div class="dash-cmyk-progress" aria-hidden="true">
                            <div class="dash-cmyk-progress-fill" id="dashProgressFill"></div>
                        </div>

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

                        <!-- Live Business Ticker Bar -->
                        <div class="dash-live-ticker" id="dashLiveTickerBar" aria-label="Live business status ticker">
                            <span class="dash-ticker-badge">
                                <span class="dash-ticker-dot" aria-hidden="true"></span>
                                LIVE
                            </span>
                            <div class="dash-ticker-viewport">
                                <div class="dash-ticker-track" id="dashLiveTickerTrack"></div>
                            </div>
                        </div>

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

                            <span class="slide-ctrl-divider" aria-hidden="true"></span>

                            <button class="control-pill-btn" id="dashAnimStyleBtn" type="button" aria-label="Switch slide transition style" title="Transition style: Ripple">
                                <i class="fa-solid fa-water" aria-hidden="true"></i>
                                <span>Ripple</span>
                            </button>
                            <button class="control-pill-btn" id="dashAnimSpeedBtn" type="button" aria-label="Switch slide duration" title="Slide speed: 7s">
                                <i class="fa-solid fa-gauge-high" aria-hidden="true"></i>
                                <span>7s</span>
                            </button>
                            <button class="control-button is-active" id="dashAnimToggleBtn" type="button" aria-label="Toggle dashboard animations" aria-pressed="true" title="Animations ON">
                                <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i>
                            </button>
                            <button class="control-button" id="dashTvModeBtn" type="button" aria-label="Toggle TV Full-Screen Mode" aria-pressed="false" title="Enter TV Full-Screen Mode">
                                <i class="fa-solid fa-tv" aria-hidden="true"></i>
                            </button>
                        </div>

                        <!-- Shared Water Ripple & Interactive Cursor Canvas Overlay -->
                        <canvas class="dash-ripple-canvas" id="dashboardRippleCanvas" aria-hidden="true"></canvas>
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

