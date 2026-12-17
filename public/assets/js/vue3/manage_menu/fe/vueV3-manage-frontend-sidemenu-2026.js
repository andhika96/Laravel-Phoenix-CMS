const ManageSidemenuVue3 = createApp(
{
	data()
	{
		return {
			responseDataSidemenu: [],
			savedItems: window.frontendSidemenu.items,
			version: window.frontendSidemenu.version,
			responseMessageAfterSubmit: '',
			submitting: null,
			responseStatusToast: '',
			isArrayMessageAfterSubmit: false,
			nextKey: 0,
			responseNewDataSidemenu: null,
			expanded: null,
			pendingDelete: null
		};
	},
	components:
	{
		MenuIconPicker: window.MenuIconPicker,
		MenuIconPreview: window.MenuIconPreview,
		draggable: vuedraggable
	},
	computed:
	{
		loading()
		{
			return this.submitting !== null;
		},
		dirty()
		{
			return this.responseDataSidemenu.some(item => item.icon) ||
				JSON.stringify(this.responseDataSidemenu, (key, value) => key === 'key' || key === 'icon' ? undefined : value) !== JSON.stringify(this.savedItems);
		}
	},
	methods:
	{
		showNotice(status, message)
		{
			this.responseStatusToast = 'ph-callout-'+status;
			this.responseMessageAfterSubmit = message;
			this.isArrayMessageAfterSubmit = Array.isArray(message);

			this.$nextTick(() => bootstrap.Toast.getOrCreateInstance(this.$refs.noticeToast).show());
		},
		resetData()
		{
			this.responseDataSidemenu = this.savedItems.map(item => ({ ...item, key: ++this.nextKey }));
		},
		newSidemenu()
		{
			this.responseNewDataSidemenu = {
				key: ++this.nextKey,
				sidemenu_name: '',
				sidemenu_type: '',
				sidemenu_description: '',
				sidemenu_link: '',
				sidemenu_icon_type: 'none',
				sidemenu_icon_custom: '',
				style: this.responseDataSidemenu.length ? 'solid' : 'outline',
				active: true,
				new_tab: false
			};
		},
		selectSidemenuLink(item, event)
		{
			const option = event.target.selectedOptions[0];
			if (!item.sidemenu_name && option?.dataset.name) item.sidemenu_name = option.dataset.name;
		},
		collapseSidemenu(item)
		{
			const previous = this.expanded;
			if (previous !== null)
			{
				bootstrap.Collapse.getOrCreateInstance(document.getElementById('collapseHeaderMenu'+previous), { toggle: false }).hide();
			}
			this.expanded = previous === item.key ? null : item.key;
			if (this.expanded !== null)
			{
				bootstrap.Collapse.getOrCreateInstance(document.getElementById('collapseHeaderMenu'+item.key), { toggle: false }).show();
			}
		},
		validateForm(form, excludedKey = null)
		{
			const field = Array.from(form.querySelectorAll('input:invalid, select:invalid, textarea:invalid'))
				.find(input => excludedKey === null || !input.closest('#collapseHeaderMenu'+excludedKey));
			if (!field) return true;

			if (excludedKey !== null) bootstrap.Modal.getInstance(this.$refs.deleteModal)?.hide();
			const label = field.labels?.[0]?.textContent.trim();
			const message = field.id.startsWith('sideIconCustom') ? 'Paste SVG or choose a Font Awesome icon.' : field.validationMessage;
			this.showNotice('danger', label ? label+' — '+message : message);
			const panel = field.closest('.collapse');
			if (!panel || panel.classList.contains('show'))
			{
				field.focus();
				return false;
			}
			const item = this.responseDataSidemenu.find(row => 'collapseHeaderMenu'+row.key === panel.id);
			if (item && this.expanded !== item.key)
			{
				panel.addEventListener('shown.bs.collapse', () => field.focus(), { once: true });
				this.collapseSidemenu(item);
			}
			return false;
		},
		openDeleteModal(item)
		{
			if (this.loading) return;

			this.pendingDelete = item;
			bootstrap.Modal.getOrCreateInstance(this.$refs.deleteModal).show();
		},
		async submitData(action)
		{
			if (this.loading || (action === 'save' && !this.dirty)) return;

			// Submit the proposed list once. Keep the current rows and form intact on failure.
			let items = this.responseDataSidemenu;
			if (action === 'create')
			{
				if (items.length >= 2 || !this.validateForm(this.$refs.formHTMLCreateNewSidemenu)) return;
				const button = this.responseNewDataSidemenu;
				if (items.some(item => item.sidemenu_link === button.sidemenu_link && item.sidemenu_name === button.sidemenu_name))
				{
					this.showNotice('danger', 'Use different labels for buttons with the same link.');
					return;
				}
				items = [...items, this.responseNewDataSidemenu];
			}
			else if (action === 'delete')
			{
				if (!this.pendingDelete || !items.includes(this.pendingDelete)) return;
				items = items.filter(item => item.key !== this.pendingDelete.key);
			}

			if (!this.validateForm(this.$refs.formHTML, action === 'delete' ? this.pendingDelete.key : null)) return;

			const formData = new FormData(this.$refs.formHTML);
			formData.append('count', items.length);
			formData.append('version', this.version);
			items.forEach((item, index) =>
			{
				for (const name of ['id', 'sidemenu_name', 'sidemenu_link', 'sidemenu_type', 'sidemenu_icon_type', 'sidemenu_icon_custom', 'sidemenu_description', 'style', 'active', 'new_tab', 'icon'])
				{
					const value = item[name];
					if (value != null) formData.append('menu_vars['+index+']['+name+']', typeof value === 'boolean' ? Number(value) : value);
				}
			});

			this.submitting = action;
			try
			{
				const { data } = await axios.post(this.$refs.formHTML.action, formData, { headers: { Accept: 'application/json' } });
				if (!data.success) throw new Error(data.message || 'Unable to save sidemenus.');

				this.expanded = null;
				this.savedItems = data.data;
				this.version = data.version;
				this.resetData();
				if (action === 'create') this.newSidemenu();
				if (action === 'delete')
				{
					this.pendingDelete = null;
					bootstrap.Modal.getInstance(this.$refs.deleteModal).hide();
				}
				this.showNotice('success', data.message);
				if ('BroadcastChannel' in window)
				{
					const channel = new BroadcastChannel('frontend-sidemenus');
					channel.postMessage('saved');
					channel.close();
				}
			}
			catch (error)
			{
				const data = error.response?.data;
				const errors = Object.values(data?.errors || {}).flat();
				this.showNotice('danger', errors.length ? errors : data?.message || error.message);
			}
			finally
			{
				this.submitting = null;
			}
		}
	},
	mounted()
	{
		this.resetData();
		this.newSidemenu();
		this.$refs.deleteModal.addEventListener('hide.bs.modal', event =>
		{
			if (this.submitting === 'delete' && this.pendingDelete) event.preventDefault();
		});
		window.addEventListener('beforeunload', event =>
		{
			if (this.dirty)
			{
				event.preventDefault();
				event.returnValue = '';
			}
		});
	}
}).mount('#ph-app-manage-menu');
