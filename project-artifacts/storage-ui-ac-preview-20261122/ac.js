const StorageSettingsApp = Vue.createApp(
{
	data()
	{
		const root = document.getElementById('ph-app-storage-settings');

		return {
			storage: JSON.parse(root.dataset.storage),
			storageUrl: root.dataset.storageUrl,
			search: '',
			selectedTab: 'active',
			candidateId: '',
			draft: null,
			confirmation: null,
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
		candidateProfile()
		{
			return this.storage.profiles.find((profile) => profile.id === this.candidateId);
		},
		visibleProfiles()
		{
			const term = this.search.trim().toLocaleLowerCase();

			return this.storage.profiles.filter((profile) =>
				[profile.name, profile.location, profile.driver].some((value) => value.toLocaleLowerCase().includes(term))
			);
		},
		otherProfiles()
		{
			return this.visibleProfiles.filter((profile) => !profile.active && !profile.previous);
		},
	},
	mounted()
	{
		const { editorModal, confirmationModal } = this.$refs;
		editorModal.addEventListener('shown.bs.modal', () => this.$refs.profileName?.focus());
		confirmationModal.addEventListener('shown.bs.modal', () =>
			(this.confirmation?.choose ? this.$refs.modalCandidate : this.$refs.cancelConfirmation)?.focus()
		);
		editorModal.addEventListener('hide.bs.modal', this.preventBusyDismiss);
		confirmationModal.addEventListener('hide.bs.modal', this.preventBusyDismiss);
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
		this.candidateId = this.defaultDestination();

		if (this.storage.edit === 'new')
		{
			this.openEditor();
		}
		else if (this.storage.edit)
		{
			this.openEditor(this.storage.profiles.find((profile) => profile.id === this.storage.edit));
		}
	},
	methods:
	{
		openEditor(profile, event)
		{
			this.editorTrigger = event?.currentTarget ?? this.$refs.addButton;
			this.draft = {
				provider: 'aws', bucket: '', region: 'us-east-1', root: 'phoenix',
				name: '', driver: 'local', ...profile, access_key: '', secret_key: '',
			};
			this.$nextTick(() => bootstrap.Modal.getOrCreateInstance(this.$refs.editorModal).show());
		},
		preventBusyDismiss(event)
		{
			if (this.busy !== null)
			{
				event.preventDefault();
			}
		},
		restoreFocus(trigger)
		{
			const fallback = this.$refs.profileSearch || this.$refs.addButton;
			(trigger?.isConnected ? trigger : fallback)?.focus({ preventScroll: true });
		},
		editable(record)
		{
			return this.storage.profiles.find((profile) => profile.id === record.id);
		},
		canActivate(profile)
		{
			return Boolean(profile && (!profile.active || profile.pending) && profile.test?.passed);
		},
		defaultDestination()
		{
			return this.storage.profiles.find((profile) => profile.previous && !profile.active)?.id || '';
		},
		changeTab()
		{
			this.selectedTab = this.selectedTab === 'active' ? 'profiles' : 'active';
			this.$nextTick(() => document.getElementById('storage-tab-' + this.selectedTab).focus());
		},
		isTesting(profile)
		{
			return this.busy?.action === 'test' && this.busy.id === profile.id;
		},
		stepStatus(step)
		{
			return { passed: 'lulus', failed: 'gagal', pending: 'belum dijalankan' }[step];
		},
		showNotice(status, message)
		{
			this.responseStatusToast = status === 'success' ? 'ph-callout-success' : 'ph-callout-danger';
			this.responseMessageAfterSubmit = message;
			this.isArrayMessageAfterSubmit = Array.isArray(message);

			this.$nextTick(() => bootstrap.Toast.getOrCreateInstance(this.$refs.noticeToast).show());
		},
		testDate(test)
		{
			return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(test.tested_at));
		},
		testStatus(test)
		{
			return (test.passed ? 'Tes lulus' : 'Tes gagal') + ' · ' + this.testDate(test);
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
		openSwitch(event)
		{
			this.confirmationTrigger = event.currentTarget;
			this.candidateId = this.defaultDestination();
			this.confirmation = { action: 'activate', choose: true };
			this.$nextTick(() => bootstrap.Modal.getOrCreateInstance(this.$refs.confirmationModal).show());
		},
		openConfirmation(action, profile, event)
		{
			this.confirmationTrigger = event.currentTarget.closest('.dropdown')?.querySelector('[data-bs-toggle="dropdown"]') || event.currentTarget;
			this.confirmation = { action, profile };
			this.$nextTick(() => bootstrap.Modal.getOrCreateInstance(this.$refs.confirmationModal).show());
		},
		confirmChange()
		{
			const { action, choose } = this.confirmation;
			const profile = choose ? this.candidateProfile : this.confirmation.profile;
			if (action === 'activate' && !this.canActivate(profile))
			{
				return;
			}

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
					this.candidateId = this.defaultDestination();
				}
				if (action === 'test')
				{
					const test = this.storage.profiles.find((profile) => profile.id === id).test;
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
