<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LoginScreensaverTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_pages_render_screensaver_with_60_second_idle_timer(): void
    {
        foreach (['/login', '/admin/login'] as $uri) {
            $response = $this->get($uri);

            $response->assertOk();
            $response->assertSee('id="orytingoScreensaver"', false);
            $response->assertSee('data-idle-seconds="60"', false);
            $response->assertSee('data-start-active="0"', false);
            $response->assertSee('data-orytingo-logo=', false);
            $response->assertSee('id="orySsClock"', false);
            $response->assertSee('id="orySsBubblesCanvas"', false);
            $response->assertSee('id="orySsTimeoutBadge" role="status" style="display: none;"', false);
        }
    }

    public function test_auto_logout_timeout_query_param_activates_screensaver(): void
    {
        foreach (['/login?timeout=1', '/admin/login?timeout=1'] as $uri) {
            $response = $this->get($uri);

            $response->assertOk();
            $response->assertSee('data-start-active="1"', false);
            $response->assertSee('ory-screensaver is-active', false);
            $response->assertSee('Session locked due to inactivity');
        }
    }

    public function test_auto_logout_session_timeout_immediately_activates_screensaver(): void
    {
        foreach (['/login', '/admin/login'] as $uri) {
            $response = $this->withSession([
                'session_timeout' => 'Your session has been deactivated due to 10 minutes of inactivity.',
            ])->get($uri);

            $response->assertOk();
            $response->assertSee('data-start-active="1"', false);
            $response->assertSee('ory-screensaver is-active', false);
            $response->assertSee('Session locked due to inactivity');
        }
    }

    public function test_screensaver_can_be_previewed_via_query_parameter(): void
    {
        $response = $this->get('/login?screensaver=1');

        $response->assertOk();
        $response->assertSee('data-start-active="1"', false);
        $response->assertSee('ory-screensaver is-active', false);
    }
}
