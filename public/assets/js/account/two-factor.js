(() => {
    function setSpinner(button, busy) {
        if (busy) button.setAttribute('aria-busy', 'true');
        else button.removeAttribute('aria-busy');
        button.querySelector('[data-two-factor-spinner]').classList.toggle('d-none', !busy);
    }

    function showNotice(container, template, message) {
        const previous = container.querySelector(':scope > .ph-notice');
        if (previous) {
            window.bootstrap?.Toast.getInstance(previous.querySelector('[data-ph-flash-notice]'))?.dispose();
            previous.remove();
        }
        const notice = template.content.firstElementChild.cloneNode(true);
        if (message) notice.querySelector('.toast-body').textContent = message;
        container.prepend(notice);
        window.bootstrap?.Toast.getOrCreateInstance(notice.querySelector('[data-ph-flash-notice]')).show();
    }

    const login = document.querySelector('[data-two-factor-login]');
    if (login) {
        const button = login.querySelector('button[type="submit"]');
        const field = login.querySelector('#two-factor-login-code');
        const feedback = login.querySelector('#two-factor-login-error');
        const notices = document.querySelector('[data-two-factor-login-notice]');
        const success = document.querySelector('[data-two-factor-login-success]');
        const error = document.querySelector('[data-two-factor-request-error]');
        let redirectTimer;

        login.addEventListener('submit', async event => {
            event.preventDefault();
            if (button.disabled) return;

            const body = new FormData(login);
            button.disabled = true;
            setSpinner(button, true);
            field.classList.remove('is-invalid');
            field.removeAttribute('aria-invalid');
            field.removeAttribute('aria-describedby');
            feedback.textContent = '';

            try {
                const response = await fetch(login.action, {
                    method: 'POST',
                    body,
                    headers: {Accept: 'application/json'},
                });
                const result = await response.json();
                const verified = response.ok && ['success', 'device_limit_reached'].includes(result.status);
                const expired = response.status === 409 && result.status === 'two_factor_expired';
                if (verified || expired) {
                    const destination = new URL(result.redirect_url, location.href);
                    if (!['https:', 'http:'].includes(destination.protocol)) throw new Error('Invalid sign-in destination');

                    field.value = '';
                    showNotice(notices, verified ? success : error, expired ? result.message : undefined);
                    redirectTimer = window.setTimeout(() => location.assign(destination.href), 1200);
                    return;
                }

                if (response.status === 422) {
                    field.value = '';
                    field.classList.add('is-invalid');
                    field.setAttribute('aria-invalid', 'true');
                    field.setAttribute('aria-describedby', feedback.id);
                    feedback.textContent = result.message;
                    field.focus();
                    showNotice(notices, error, result.message);
                } else {
                    showNotice(notices, error);
                }
            } catch {
                showNotice(notices, error);
            } finally {
                setSpinner(button, false);
                if (redirectTimer === undefined) button.disabled = false;
            }
        });

        window.addEventListener('pagehide', () => window.clearTimeout(redirectTimer));
        window.addEventListener('pageshow', event => {
            if (!event.persisted) return;
            redirectTimer = undefined;
            button.disabled = false;
            setSpinner(button, false);
            notices.replaceChildren();
        });
        return;
    }

    const page = document.querySelector('[data-account-settings]');
    const panel = page?.querySelector('[data-account-panel="two-factor"]');
    if (!panel) return;

    const tab = page.querySelector('[data-account-tab="two-factor"]');
    const content = panel.querySelector('[data-two-factor-panel]');
    const status = panel.querySelector('[data-two-factor-load-status]');
    let pending;

    function clear() {
        pending?.abort();
        pending = null;
        content.replaceChildren();
        content.removeAttribute('aria-busy');
        status.hidden = true;
    }

    async function load(url, body = null, focus = false, submitter = null) {
        pending?.abort();
        const controller = new AbortController();
        pending = controller;
        status.hidden = content.firstElementChild !== null;
        status.textContent = status.dataset.loading;
        content.setAttribute('aria-busy', 'true');

        const submitButtons = Array.from(content.querySelectorAll('button[type="submit"]'));
        submitButtons.forEach(button => { button.disabled = true; });
        if (submitter) setSpinner(submitter, true);

        try {
            const response = await fetch(url, {
                method: body === null ? 'GET' : 'POST',
                body,
                cache: 'no-store',
                signal: controller.signal,
                headers: {'X-Account-Panel': 'two-factor'},
            });
            if (response.redirected && new URL(response.url).origin === location.origin) {
                location.assign(response.url);
                return;
            }
            if ((!response.ok && response.status !== 422) || response.headers.get('X-Account-Panel') !== 'two-factor') {
                throw new Error('Could not load the two-factor panel');
            }
            const html = await response.text();
            if (pending !== controller || panel.hidden) return;

            const previous = content.querySelector('[data-ph-flash-notice]');
            if (previous) window.bootstrap?.Toast.getInstance(previous)?.dispose();
            content.innerHTML = html;
            status.hidden = true;
            const toast = content.querySelector('[data-ph-flash-notice]');
            if (toast) window.bootstrap?.Toast.getOrCreateInstance(toast).show();
            if (focus) {
                const target = content.querySelector('input.is-invalid')
                    ?? content.querySelector('input:not([type="hidden"])')
                    ?? content.querySelector('h5');
                if (target?.matches('h5')) target.tabIndex = -1;
                target?.focus();
            }
        } catch {
            if (!controller.signal.aborted && body !== null) {
                showNotice(content.firstElementChild, panel.querySelector('[data-two-factor-request-error]'));
            } else if (!controller.signal.aborted) {
                status.textContent = status.dataset.error;
                status.hidden = false;
            }
        } finally {
            if (pending === controller) {
                content.removeAttribute('aria-busy');
                pending = null;
            }
            if (submitter) setSpinner(submitter, false);
            submitButtons.forEach(button => { button.disabled = false; });
        }
    }

    page.addEventListener('account:tab', event => {
        if (event.detail === 'two-factor') load(tab.href);
        else clear();
    });

    panel.addEventListener('submit', event => {
        const form = event.target.closest('[data-two-factor-form]');
        if (!form) return;

        event.preventDefault();
        if (pending) return;
        const url = event.submitter?.getAttribute('formaction') ?? form.action;
        const data = url === form.action ? new FormData(form) : new FormData();
        if (url !== form.action) data.set('_token', form.elements._token.value);
        load(url, data, true, event.submitter ?? form.querySelector('button[type="submit"]'));
    });

    panel.addEventListener('click', async event => {
        const link = event.target.closest('[data-two-factor-link]');
        if (link && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
            event.preventDefault();
            load(link.href, null, true);
            return;
        }

        const action = event.target.closest('[data-two-factor-copy], [data-two-factor-download]');
        if (!action) return;

        const isKey = action.dataset.twoFactorCopy === 'key';
        const values = Array.from(content.querySelectorAll(isKey ? '[data-two-factor-key]' : '[data-two-factor-recovery]'));
        if (values.length === 0) return;
        const text = values.map(item => item.textContent.trim()).join('\n');

        if (action.hasAttribute('data-two-factor-download')) {
            const url = URL.createObjectURL(new Blob([text + '\n'], {type: 'text/plain'}));
            const download = document.createElement('a');
            download.href = url;
            download.download = 'phoenix-recovery-codes.txt';
            download.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            return;
        }

        const feedback = content.querySelector('[data-two-factor-status]');
        try {
            await navigator.clipboard.writeText(text);
            feedback.textContent = feedback.dataset.copied;
        } catch {
            const range = document.createRange();
            range.selectNodeContents(isKey ? values[0] : values[0].closest('ul'));
            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(range);
            feedback.textContent = feedback.dataset.copyError;
        }
    });

    window.addEventListener('pagehide', () => {
        if (content.querySelector('[data-two-factor-key], [data-two-factor-recovery]')) clear();
    });

    window.addEventListener('pageshow', event => {
        if (event.persisted && !panel.hidden && !content.firstElementChild) load(tab.href);
    });
})();
