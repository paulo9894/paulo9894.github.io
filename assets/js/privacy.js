// Paulo Guilherme 82926
(() => {
    'use strict';
    const config = window.portfolioConfig || {};
    const storageKey = 'paulo-82926-cookie-choice';
    const duration = 180 * 24 * 60 * 60 * 1000;
    const scriptUrl = document.currentScript.src;
    const privacyUrl = new URL('../../privacy.html', scriptUrl).href;
    let trackingStarted = false;
    let choice = null;
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey));
        if (saved && ['accepted', 'rejected'].includes(saved.value) && Number.isFinite(saved.time) && Date.now() - saved.time < duration) choice = saved.value;
    } catch { /* The banner also works when storage is unavailable. */ }

    function loadScript(id, src) {
        if (document.getElementById(id)) return;
        const script = document.createElement('script');
        script.id = id;
        script.async = true;
        script.src = src;
        document.head.append(script);
    }

    function startTracking() {
        if (trackingStarted) return;
        trackingStarted = true;
        if (/^G-[A-Z0-9]+$/.test(config.googleAnalyticsId || '')) {
            window.dataLayer = window.dataLayer || [];
            window.gtag = function () { window.dataLayer.push(arguments); };
            window.gtag('js', new Date());
            window.gtag('config', config.googleAnalyticsId, { allow_google_signals: false });
            loadScript('portfolio-google-analytics', `https://www.googletagmanager.com/gtag/js?id=${config.googleAnalyticsId}`);
        }
        if (/^[1-9][0-9]*$/.test(String(config.inspectletWebsiteId || ''))) {
            window.__insp = window.__insp || [];
            window.__insp.push(['wid', Number(config.inspectletWebsiteId)]);
            loadScript('inspectletjs', 'https://cdn.inspectlet.com/inspectlet.js');
        }
    }

    function clearTrackingCookies() {
        const parts = location.hostname.split('.');
        const domains = ['', ...parts.map((_, i) => parts.slice(i).join('.'))];
        const segments = location.pathname.split('/');
        const paths = ['/', ...segments.map((_, i) => segments.slice(0, i + 1).join('/') || '/')];
        document.cookie.split(';').forEach((cookie) => {
            const name = cookie.split('=')[0].trim();
            if (!/^(_ga(?:_|$)|_gid$|_gat|__insp)/.test(name)) return;
            for (const domain of domains) for (const path of paths) {
                document.cookie = `${name}=; Max-Age=0; Path=${path}; SameSite=Lax${domain ? `; Domain=${domain}` : ''}`;
            }
        });
    }

    const banner = document.createElement('aside');
    banner.className = 'cookie-banner';
    banner.setAttribute('aria-labelledby', 'cookie-title');
    banner.innerHTML = `<div><h2 id="cookie-title">Cookies</h2><p>Allow optional cookies to help us understand visits and improve this site? <a href="${privacyUrl}">Privacy policy</a></p></div><div class="cookie-actions"><button type="button" data-choice="rejected">Reject</button><button type="button" data-choice="accepted">Accept</button></div>`;
    banner.hidden = false;
    document.body.append(banner);

    const settings = document.createElement('button');
    settings.type = 'button';
    settings.className = 'cookie-settings';
    settings.textContent = 'Cookies';
    settings.setAttribute('aria-label', 'Change cookie preferences');
    settings.addEventListener('click', () => {
        banner.hidden = false;
        banner.querySelector('button').focus();
    });
    const footer = document.querySelector('footer');
    const footerBottom = footer && footer.querySelector('.site-footer-bottom');
    const settingsRow = document.createElement('div');
    settingsRow.className = 'cookie-settings-row';
    settingsRow.append(settings);
    (footerBottom || footer || document.body).append(settingsRow);

    banner.querySelectorAll('[data-choice]').forEach((button) => {
        button.addEventListener('click', () => {
            choice = button.dataset.choice;
            try { localStorage.setItem(storageKey, JSON.stringify({ value: choice, time: Date.now() })); } catch { /* Session-only choice. */ }
            banner.hidden = true;
            settings.focus({ preventScroll: true });
            if (choice === 'accepted') startTracking();
            else {
                clearTrackingCookies();
                // Reload stops already-loaded trackers after withdrawing consent.
                if (trackingStarted) location.reload();
            }
        });
    });
    window.addEventListener('storage', (event) => {
        if (event.key === storageKey) location.reload();
    });
})();
