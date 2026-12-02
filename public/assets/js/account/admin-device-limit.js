(() => {
    const modal = document.getElementById('modalDeviceLimit');
    if (!modal) return;

    const form = modal.querySelector('form');
    const name = modal.querySelector('#device-limit-account');
    const fields = form.querySelector('[data-device-limit-fields]');
    const mode = form.querySelector('[data-device-limit-mode]');
    const custom = form.querySelector('[data-device-limit-custom]');
    const amount = form.elements.device_login_limit;
    const save = form.querySelector('button[type="submit"]');
    const loading = form.querySelector('[data-device-limit-loading]');
    const error = form.querySelector('[data-device-limit-error]');
    const userList = document.getElementById('ph-form-submit-data');
    let endpoint;
    let load;
    let saving = false;

    function updateControls() {
        const useCustom = form.elements.mode.value === 'custom';
        mode.disabled = saving || fields.hidden;
        custom.hidden = !useCustom;
        amount.disabled = mode.disabled || !useCustom;
        save.disabled = mode.disabled;
    }

    function showError(message) {
        error.textContent = message;
        error.hidden = !message;
    }

    modal.addEventListener('show.bs.modal', async (event) => {
        endpoint = event.relatedTarget?.dataset.deviceLimitUrl;
        if (!endpoint) {
            event.preventDefault();
            return;
        }
        bootstrap.Toast.getInstance(userList.querySelector('.ph-notice-toast'))?.hide();
        form.reset();
        name.textContent = '';
        fields.hidden = true;
        loading.hidden = false;
        showError('');
        updateControls();

        load?.abort();
        const request = load = new AbortController();
        try {
            const response = await fetch(endpoint, {
                headers: { Accept: 'application/json' },
                signal: request.signal,
            });
            if (!response.ok) throw new Error();
            const data = await response.json();
            if (request.signal.aborted) return;
            name.textContent = data.account_name;
            fields.querySelector('[data-device-limit-default]').textContent = data.site_default;
            fields.querySelector('[data-device-limit-effective]').textContent = data.effective_limit;
            fields.querySelector('[data-device-limit-rule]').textContent = data.account_limit === null
                ? modal.dataset.defaultRule : modal.dataset.customRule;
            form.elements.mode.value = data.account_limit === null ? 'default' : 'custom';
            amount.value = data.account_limit ?? data.site_default;
            fields.hidden = false;
            updateControls();
        } catch {
            if (!request.signal.aborted) showError(modal.dataset.error);
        } finally {
            if (!request.signal.aborted) loading.hidden = true;
        }
    });

    modal.addEventListener('hide.bs.modal', (event) => {
        if (saving) event.preventDefault();
        else load?.abort();
    });

    mode.addEventListener('change', updateControls);
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (save.disabled) return;

        const limit = amount.disabled ? null : amount.valueAsNumber;
        saving = true;
        updateControls();
        showError('');

        try {
            const response = await fetch(endpoint, {
                method: 'PUT',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': form.elements._token.value,
                },
                body: JSON.stringify({ device_login_limit: limit }),
            });
            if (response.status === 422) {
                const data = await response.json();
                showError(data.errors?.device_login_limit?.[0] ?? modal.dataset.error);
                return;
            }
            if (!response.ok) throw new Error();

            saving = false;
            modal.addEventListener('hidden.bs.modal', () => {
                userList.dispatchEvent(new CustomEvent('device-limit-saved', { detail: modal.dataset.saved }));
            }, { once: true });
            bootstrap.Modal.getInstance(modal).hide();
        } catch {
            showError(modal.dataset.error);
        } finally {
            saving = false;
            updateControls();
        }
    });
})();
