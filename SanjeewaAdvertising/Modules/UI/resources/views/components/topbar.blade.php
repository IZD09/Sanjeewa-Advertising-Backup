@php
  $isAdminAuth = Auth::guard('admin')->check();
  $currentUser = $isAdminAuth ? Auth::guard('admin')->user() : (Auth::guard('web')->user() ?? Auth::guard('admin')->user());
  $displayName = $currentUser ? trim(($currentUser->first_name ?? '') . ' ' . ($currentUser->last_name ?? '')) : '';
  if (empty($displayName)) {
      $displayName = $currentUser->username ?? 'Administrator';
  }
  $initials = strtoupper(substr($displayName, 0, 2));
  $userRole = $isAdminAuth ? 'Administrator' : ($currentUser && $currentUser->username === 'admin' ? 'Super Administrator' : 'Staff Member');
  $logoutRoute = $isAdminAuth ? route('admin.logout') : route('logout');
@endphp

<!-- Desktop Hover-Sensitive Zone to Reveal Auto-Hidden Top Bar -->
<div class="topbar-hover-zone" id="topbarHoverZone" aria-hidden="true"></div>

<!-- Shared Top Navigation Bar -->
<header class="topbar" id="topbar">
  <div class="topbar-left">
    <button class="icon-button menu-toggle" id="menuToggle" aria-label="Toggle sidebar" title="Toggle sidebar" aria-expanded="true" aria-controls="sidebar">
      <i class="fa-solid fa-bars"></i>
    </button>
    <div>
      <div class="breadcrumb" id="breadcrumbArea">@hasSection('breadcrumb')@yield('breadcrumb')@else Workspace / <span id="breadcrumbTitle">Dashboard</span>@endif</div>
      <h1 id="pageTitle">@hasSection('page_title')@yield('page_title')@else Business Overview @endif</h1>
    </div>
  </div>

  <div class="topbar-right">
    @include('ui::components.license-countdown-banner', ['variant' => 'topbar'])
    <div class="date-label"><i class="fa-regular fa-calendar"></i> <span id="todayDate"></span></div>
    <button class="icon-button topbar-pin-btn" id="topbarPinToggle" title="Pin Topbar (Keep permanently visible)" aria-label="Pin Topbar">
      <i class="fa-solid fa-thumbtack"></i>
    </button>
    <button class="icon-button" id="themeToggle" title="Toggle theme" aria-label="Toggle theme">
      <i class="fa-solid fa-moon"></i>
    </button>

    {{-- In-App Notifications Dropdown --}}
    <div class="notification-dropdown-wrapper" id="notificationDropdownWrapper">
      <button class="icon-button notification-bell-btn" id="topbarNotificationToggle" type="button" aria-expanded="false" aria-haspopup="true" title="Notifications" aria-label="Notifications">
        <i class="fa-solid fa-bell"></i>
        <span class="notification-badge" id="topbarNotificationBadge" style="display: none;">0</span>
      </button>
      <div class="notification-dropdown-menu" id="topbarNotificationMenu" aria-hidden="true">
        <div class="notification-dropdown-header">
          <div class="notif-header-title">
            <strong>Notifications</strong>
            <span class="notif-count-badge" id="topbarNotificationCountBadge">0 unread</span>
          </div>
          <button type="button" class="notif-mark-all-btn" id="btnTopBarMarkAllRead" title="Mark all notifications as read">
            Mark all read
          </button>
        </div>
        <div class="notification-dropdown-body" id="topbarNotificationList">
          <div class="notif-empty-state">
            <i class="fa-regular fa-bell-slash"></i>
            <p>No new notifications</p>
          </div>
        </div>
      </div>
    </div>

    {{-- User Profile Dropdown --}}
    <div class="profile-dropdown-wrapper" id="profileDropdownWrapper">
      <button class="profile-button" id="profileDropdownToggle" type="button" aria-expanded="false" aria-haspopup="true" title="User Profile">
        <span class="avatar small-avatar">{{ $initials }}</span>
        <span class="profile-name">{{ $displayName }}</span>
        <i class="fa-solid fa-chevron-down" id="profileChevron"></i>
      </button>
      <div class="profile-dropdown-menu" id="profileDropdownMenu" aria-hidden="true">
        <div class="profile-dropdown-header">
          <div class="avatar small-avatar">{{ $initials }}</div>
          <div class="profile-dropdown-meta">
            <strong class="profile-dropdown-username">{{ $displayName }}</strong>
            <span class="profile-dropdown-role">{{ $userRole }}</span>
          </div>
        </div>
        <div class="profile-dropdown-divider"></div>
        @if($isAdminAuth)
          <a href="{{ route('admin.profile.view') }}" class="profile-dropdown-item" style="display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 8px; color: var(--text); font-size: 11.5px; font-weight: 600; text-decoration: none; transition: background 0.15s;">
            <i class="fa-solid fa-user-gear" style="color: #722ed1; width: 14px;"></i>
            <span>Admin Profile</span>
          </a>
          <div class="profile-dropdown-divider"></div>
        @else
          <a href="{{ route('ui.user-profile') }}" class="profile-dropdown-item" style="display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 8px; color: var(--text); font-size: 11.5px; font-weight: 600; text-decoration: none; transition: background 0.15s;">
            <i class="fa-solid fa-user" style="color: #0284c7; width: 14px;"></i>
            <span>User Profile</span>
          </a>
          <div class="profile-dropdown-divider"></div>
        @endif
        <form method="POST" action="{{ $logoutRoute }}" class="profile-dropdown-logout-form" data-turbo="false">
          @csrf
          <button type="submit" class="profile-dropdown-logout-btn">
            <i class="fa-solid fa-arrow-right-from-bracket"></i>
            <span>Log Out</span>
          </button>
        </form>
      </div>
    </div>

    {{-- Direct Quick Logout Button --}}
    <form method="POST" action="{{ $logoutRoute }}" class="topbar-logout-form" id="topbarLogoutForm" data-turbo="false">
      @csrf
      <button type="submit" class="icon-button topbar-logout-btn" id="topbarLogoutBtn" title="Log Out" aria-label="Log Out">
        <i class="fa-solid fa-arrow-right-from-bracket"></i>
      </button>
    </form>
  </div>
</header>

<!-- Desktop Floating Peek Pill Indicator when Topbar is Hidden -->
<button class="topbar-peek-pill" id="topbarPeekPill" title="Click to reveal and pin topbar" aria-label="View Topbar">
  <i class="fa-solid fa-chevron-down"></i> <span>View Topbar</span>
</button>
