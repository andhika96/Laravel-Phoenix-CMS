(() => {
    const confirmation = document.getElementById('account-device-confirm');
    if (confirmation) {
        document.body.append(confirmation);
        const form = confirmation.querySelector('form');
        const cancel = confirmation.querySelector('[data-bs-dismiss="modal"]');
        const submit = form.querySelector('[type="submit"]');

        confirmation.addEventListener('show.bs.modal', (event) => {
            const button = event.relatedTarget;
            if (!button?.dataset.deviceAction) {
                event.preventDefault();
                return;
            }

            form.action = button.dataset.deviceAction;
            form.elements._method.disabled = !button.hasAttribute('data-device-delete');
            confirmation.querySelector('#account-device-confirm-title').textContent = button.dataset.deviceTitle;
            confirmation.querySelector('#account-device-confirm-description').textContent = button.dataset.deviceDescription;
            submit.textContent = button.dataset.deviceButton;
            submit.disabled = false;
        });
        confirmation.addEventListener('shown.bs.modal', () => cancel.focus());
        form.addEventListener('submit', () => { submit.disabled = true; });
    }

    const relogin = document.getElementById('account-relogin-dialog');
    if (relogin && window.bootstrap?.Modal) {
        const pending = document.getElementById('account-relogin-pending');
        document.getElementById('account-relogin-fallback').hidden = true;
        pending.hidden = false;

        const dialog = bootstrap.Modal.getOrCreateInstance(relogin, { backdrop: 'static', keyboard: false });
        relogin.addEventListener('shown.bs.modal', () => relogin.querySelector('[data-sign-in-again]').focus(), { once: true });
        window.setTimeout(() => {
            pending.hidden = true;
            dialog.show();
        }, Number(relogin.dataset.reloginDelay));
    }
})();
