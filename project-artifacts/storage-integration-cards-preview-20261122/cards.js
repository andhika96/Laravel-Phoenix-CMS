const StorageSettingsApp = Vue.createApp(
{
    data()
    {
        const root = document.getElementById('ph-app-storage-settings');

        return {
            storage: JSON.parse(root.dataset.storage),
            storageUrl: root.dataset.storageUrl,
            search: '',
            filterDriver: '',
            selectedTab: 'profiles',
            candidateId: '',
            detailId: null,
            draft: null,
            confirmation: null,
            detailsTrigger: null,
            editorTrigger: null,
            confirmationTrigger: null,
            busy: null,
            responseStatusToast: 'ph-callout-success',
            responseMessageAfterSubmit: '',
            isArrayMessageAfterSubmit: false,
        };
    },
    computed:
    {
        filters()
        {
            const profiles = this.storage.profiles;

            return [
                { value: '', label: 'Semua profil', count: profiles.length },
                { value: 'local', label: 'Local Laravel', count: profiles.filter(profile => profile.driver === 'local').length },
                { value: 's3', label: 'S3', count: profiles.filter(profile => profile.driver === 's3').length },
            ];
        },
        visibleProfiles()
        {
            const term = this.search.trim().toLocaleLowerCase();
            const profiles = this.storage.profiles.filter(profile => (
                (!this.filterDriver || profile.driver === this.filterDriver) &&
                [profile.name, profile.location, profile.driver, this.storage.providers[profile.provider] || '']
                    .some(value => value.toLocaleLowerCase().includes(term))
            ));

            return profiles.sort((first, second) =>
                Number(second.active) - Number(first.active) || Number(second.previous) - Number(first.previous)
            );
        },
        candidateProfile()
        {
            return this.storage.profiles.find(profile => profile.id === this.candidateId);
        },
        detailProfile()
        {
            return this.storage.profiles.find(profile => profile.id === this.detailId);
        },
    },
    mounted()
    {
        const { detailsModal, editorModal, confirmationModal } = this.$refs;
        detailsModal.addEventListener('shown.bs.modal', () => this.$refs.detailsClose?.focus());
        editorModal.addEventListener('shown.bs.modal', () => this.$refs.profileName?.focus());
        confirmationModal.addEventListener('shown.bs.modal', () => this.$refs.cancelConfirmation?.focus());
        editorModal.addEventListener('hide.bs.modal', this.preventBusyDismiss);
        confirmationModal.addEventListener('hide.bs.modal', this.preventBusyDismiss);

        detailsModal.addEventListener('hidden.bs.modal', () =>
        {
            this.detailId = null;
            this.restoreFocus(this.detailsTrigger);
            this.detailsTrigger = null;
        });
        editorModal.addEventListener('hidden.bs.modal', () =>
        {
            this.draft = null;
            this.restoreFocus(this.editorTrigger);
            this.editorTrigger = null;
        });
        confirmationModal.addEventListener('hidden.bs.modal', () =>
        {
            this.confirmation = null;
            this.restoreFocus(this.confirmationTrigger);
            this.confirmationTrigger = null;
        });

        this.selectPrevious();
    },
    methods:
    {
        selectPrevious()
        {
            this.candidateId = this.storage.profiles.find(profile => profile.previous && !profile.active)?.id || '';
        },
        changeTab()
        {
            this.selectedTab = this.selectedTab === 'profiles' ? 'active' : 'profiles';
            this.$nextTick(() => document.getElementById('storage-tab-' + this.selectedTab).focus());
        },
        restoreFocus(trigger)
        {
            const fallback = this.selectedTab === 'profiles' ? this.$refs.profileSearch : this.$refs.addButton;
            (trigger?.isConnected && !trigger.disabled ? trigger : fallback)?.focus({ preventScroll: true });
        },
        preventBusyDismiss(event)
        {
            if (this.busy !== null)
            {
                event.preventDefault();
            }
        },
        openDetails(profile, event)
        {
            this.detailsTrigger = event.currentTarget;
            this.detailId = profile.id;
            this.$nextTick(() => bootstrap.Modal.getOrCreateInstance(this.$refs.detailsModal).show());
        },
        fromDetails(action)
        {
            const profile = this.detailProfile;
            const trigger = this.detailsTrigger;
            const modal = this.$refs.detailsModal;
            modal.addEventListener('hidden.bs.modal', () =>
            {
                if (action === 'edit')
                {
                    this.openEditor(profile, trigger);
                }
                else
                {
                    this.openConfirmation('remove', profile, trigger);
                }
            }, { once: true });
            bootstrap.Modal.getInstance(modal).hide();
        },
        openEditor(profile, trigger)
        {
            this.editorTrigger = trigger;
            this.draft = {
                provider: 'aws', bucket: '', region: 'us-east-1', root: 'phoenix',
                name: '', driver: 'local', ...profile, access_key: '', secret_key: '',
            };
            this.$nextTick(() => bootstrap.Modal.getOrCreateInstance(this.$refs.editorModal).show());
        },
        openConfirmation(action, profile, trigger)
        {
            this.confirmationTrigger = trigger;
            this.confirmation = { action, profile };
            this.$nextTick(() => bootstrap.Modal.getOrCreateInstance(this.$refs.confirmationModal).show());
        },
        canActivate(profile)
        {
            return Boolean(profile && (!profile.active || profile.pending) && profile.test?.passed);
        },
        isTesting(profile)
        {
            return this.busy?.action === 'test' && this.busy.id === profile.id;
        },
        stepStatus(step)
        {
            return { passed: 'lulus', failed: 'gagal', pending: 'belum dijalankan' }[step];
        },
        testDate(test)
        {
            return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(test.tested_at));
        },
        testStatus(test)
        {
            return (test.passed ? 'Tes lulus' : 'Tes gagal') + ' · ' + this.testDate(test);
        },
        showNotice(status, message)
        {
            this.responseStatusToast = status === 'success' ? 'ph-callout-success' : 'ph-callout-danger';
            this.responseMessageAfterSubmit = message;
            this.isArrayMessageAfterSubmit = Array.isArray(message);

            this.$nextTick(() => bootstrap.Toast.getOrCreateInstance(this.$refs.noticeToast).show());
        },
        saveProfile()
        {
            const { id, name, driver, revision, provider, bucket, region, root, access_key, secret_key } = this.draft;
            const payload = { name, driver, revision };
            if (driver === 's3')
            {
                Object.assign(payload, { provider, bucket, region, root, access_key, secret_key });
            }

            return this.submitStorage('save', id, payload);
        },
        testConnection(profile)
        {
            return this.submitStorage('test', profile.id, { revision: profile.revision });
        },
        confirmChange()
        {
            const { action, profile } = this.confirmation;
            return this.submitStorage(action, profile.id, {
                revision: profile.revision, expected_active: this.storage.active.revision,
            });
        },
        async submitStorage(action, id, data)
        {
            if (this.busy !== null)
            {
                return;
            }

            this.busy = { action, id };
            const resource = id ? '/' + encodeURIComponent(id) : '';
            const operation = ['test', 'activate'].includes(action) ? '/' + action : '';
            let modalToClose = null;
            try
            {
                const response = await axios(
                {
                    url: this.storageUrl + resource + operation,
                    method: action === 'remove' ? 'delete' : 'post',
                    headers: {
                        'Accept': 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                    },
                    data,
                });

                this.storage = response.data.data;
                if (action === 'activate')
                {
                    this.selectPrevious();
                }
                if (action === 'test')
                {
                    const test = this.storage.profiles.find(profile => profile.id === id).test;
                    const steps = Object.entries({ write: 'Tulis', read: 'Baca', delete: 'Hapus' })
                        .map(([step, label]) => label + ' ' + this.stepStatus(test.steps[step]))
                        .join(' · ');
                    this.showNotice(test.passed ? 'success' : 'failed', [response.data.message, steps]);
                }
                else
                {
                    this.showNotice('success', response.data.message);
                    modalToClose = action === 'save' ? this.$refs.editorModal : this.$refs.confirmationModal;
                }
            }
            catch (error)
            {
                const status = error.response?.status;
                const data = error.response?.data;
                let message = data?.errors ? Object.values(data.errors).flat()[0] : data?.message;
                if (status === 401 || status === 419)
                {
                    message = 'Sesi sudah berakhir. Muat ulang halaman dan login kembali.';
                }
                else if (!message || status >= 500)
                {
                    message = 'Permintaan storage gagal. Coba lagi.';
                }
                this.showNotice('failed', message);
            }
            finally
            {
                this.busy = null;
                if (modalToClose)
                {
                    bootstrap.Modal.getInstance(modalToClose)?.hide();
                }
            }
        },
    },
});

StorageSettingsApp.mount('#ph-app-storage-settings');
