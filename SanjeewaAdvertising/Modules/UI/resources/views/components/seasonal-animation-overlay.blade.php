@php
    $seasonalAnimationPayload = app(\Modules\Core\Services\SeasonalAnimationService::class)
        ->getActiveForContext($context ?? 'app');
@endphp

@if($seasonalAnimationPayload)
    <script id="ory-seasonal-animation-config" type="application/json">@json($seasonalAnimationPayload)</script>
    {{ module_vite('build-ui', 'resources/assets/js/components/seasonal-animations.js') }}
@endif
