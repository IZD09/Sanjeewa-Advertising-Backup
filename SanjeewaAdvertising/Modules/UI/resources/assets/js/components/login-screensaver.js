import {
    Screensaver,
    LoginScreensaverComponent,
    Bubble,
    BubbleMover,
    ClockBox,
    BackgroundController,
} from './screensaver/index.js';

let activeScreensaverInstance = null;

function bootLoginScreensaver() {
    const rootEl = document.getElementById('orytingoScreensaver');
    if (!rootEl) {
        if (activeScreensaverInstance) {
            activeScreensaverInstance.destroy();
            activeScreensaverInstance = null;
        }
        return;
    }

    if (activeScreensaverInstance) {
        activeScreensaverInstance.destroy();
        activeScreensaverInstance = null;
    }

    activeScreensaverInstance = new Screensaver(rootEl);
}

if (typeof window !== 'undefined') {
    window.LoginScreensaverComponent = LoginScreensaverComponent;
    window.Screensaver = Screensaver;
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootLoginScreensaver);
} else {
    bootLoginScreensaver();
}

document.addEventListener('turbo:load', bootLoginScreensaver);

export {
    Screensaver,
    LoginScreensaverComponent,
    Bubble,
    BubbleMover,
    ClockBox,
    BackgroundController,
    bootLoginScreensaver,
};
