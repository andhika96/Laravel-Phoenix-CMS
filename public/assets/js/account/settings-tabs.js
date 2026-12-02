(() => {
    const page = document.querySelector('[data-account-settings]');
    if (!page) return;

    const nav = page.querySelector('[data-account-tabs]');
    const links = Array.from(nav.querySelectorAll('[data-account-tab]'));
    const panels = page.querySelectorAll('[data-account-panel]');
    const devicesUrl = new URL(nav.querySelector('[data-account-tab="devices"]').href);
    const twoFactorPath = nav.querySelector('[data-account-tab="two-factor"]')?.pathname;
    const content = page.querySelector('[data-account-devices-content]');
    const status = page.querySelector('[data-account-devices-status]');
    const message = status.querySelector('span');
    const retry = status.querySelector('[data-account-devices-retry]');
    let loadingDevices = false;

    async function refreshDevices() {
        if (loadingDevices) return;

        loadingDevices = true;
        status.hidden = content.firstElementChild !== null;
        message.textContent = status.dataset.loading;
        retry.hidden = true;
        content.setAttribute('aria-busy', 'true');

        try {
            const response = await fetch(devicesUrl, { headers: { 'X-Account-Panel': 'devices' }, cache: 'no-store' });
            if (response.redirected && new URL(response.url).origin === location.origin) {
                location.assign(response.url);
                return;
            }
            if (!response.ok || response.headers.get('X-Account-Panel') !== 'devices') {
                throw new Error('Could not load the devices panel');
            }

            content.innerHTML = await response.text();
            status.hidden = true;
        } catch {
            message.textContent = status.dataset.error;
            retry.hidden = false;
            status.hidden = false;
        } finally {
            content.removeAttribute('aria-busy');
            loadingDevices = false;
        }
    }

    function showTab(tab) {
        for (const panel of panels) {
            panel.hidden = panel.dataset.accountPanel !== tab;
        }
        for (const link of links) {
            if (link.dataset.accountTab === tab) {
                link.setAttribute('aria-current', 'page');
            } else {
                link.removeAttribute('aria-current');
            }
        }
        if (tab === 'devices') refreshDevices();
        page.dispatchEvent(new CustomEvent('account:tab', {detail: tab}));
    }

    nav.addEventListener('click', event => {
        const link = event.target.closest('[data-account-tab]');
        if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

        event.preventDefault();
        if (link.getAttribute('aria-current') === 'page') return;

        history.pushState(null, '', link.href);
        showTab(link.dataset.accountTab);
    });

    window.addEventListener('popstate', () => {
        const url = new URL(location.href);
        if (url.pathname === devicesUrl.pathname) {
            showTab('devices');
        } else if (url.pathname === twoFactorPath) {
            showTab('two-factor');
        } else {
            showTab(url.searchParams.get('tab') === 'password' ? 'password' : 'general');
        }
    });

    retry.addEventListener('click', refreshDevices);
})();
