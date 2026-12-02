(() => {
    const form = document.getElementById('login-device-limit-form');
    const dialog = document.getElementById('login-device-limit-confirm');
    if (!form || !dialog || !window.bootstrap?.Modal) return;

    const needed = Number(form.dataset.needed);
    const count = form.querySelector('[data-device-selection-count]');
    const review = form.querySelector('[data-device-review]');
    const confirm = dialog.querySelector('[data-device-confirm]');
    const list = dialog.querySelector('[data-device-confirm-selection]');
    const modal = bootstrap.Modal.getOrCreateInstance(dialog);
    const selected = () => [...form.querySelectorAll('input[name="device_ids[]"]:checked')];

    function updateSelection() {
        const total = selected().length;
        count.textContent = form.dataset.selectionMessage.replace('{selected}', total);
        review.disabled = total !== needed;
    }

    review.textContent = form.dataset.reviewMessage;
    count.hidden = false;
    form.addEventListener('change', updateSelection);
    updateSelection();

    form.addEventListener('submit', (event) => {
        const devices = selected();
        if (event.submitter === confirm && devices.length === needed) {
            confirm.disabled = true;
            return;
        }

        event.preventDefault();
        if (devices.length !== needed) return;

        list.replaceChildren(...devices.map(input => {
            const row = input.closest('label');
            const item = document.createElement('li');
            item.textContent = row.querySelector('[data-device-name]').textContent.trim() + ' · '
                + row.querySelector('[data-device-client]').textContent.trim();
            return item;
        }));
        modal.show();
    });

    dialog.addEventListener('shown.bs.modal', () => dialog.querySelector('[data-bs-dismiss="modal"]').focus());
    dialog.addEventListener('hidden.bs.modal', () => review.focus());
})();
