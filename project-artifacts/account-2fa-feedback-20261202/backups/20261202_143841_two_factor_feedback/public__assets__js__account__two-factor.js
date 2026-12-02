(() => {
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

    async function load(url, body = null, focus = false) {
        pending?.abort();
        const controller = new AbortController();
        pending = controller;
        status.hidden = content.firstElementChild !== null;
        status.textContent = status.dataset.loading;
        content.setAttribute('aria-busy', 'true');

        const submitButtons = Array.from(content.querySelectorAll('button[type="submit"]'));
        submitButtons.forEach(button => { button.disabled = true; });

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
            if (!controller.signal.aborted) {
                status.textContent = status.dataset.error;
                status.hidden = false;
            }
        } finally {
            if (pending === controller) {
                content.removeAttribute('aria-busy');
                pending = null;
            }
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
        const url = event.submitter?.getAttribute('formaction') ?? form.action;
        const data = url === form.action ? new FormData(form) : new FormData();
        if (url !== form.action) data.set('_token', form.elements._token.value);
        load(url, data, true);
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
