(function () {
	'use strict';

	const reducedMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
	const motionEntries = new Map();
	let motionFrame = 0;
	let motionListenersBound = false;
	let entranceObserver = null;

function prefersReducedMotion() {
		return !!(reducedMotionQuery && reducedMotionQuery.matches);
	}

function currentDevice() {
		const width = window.innerWidth || document.documentElement.clientWidth || 1280;
		if (width <= 767) return 'mobile';
		if (width <= 1024) return 'tablet';
		return 'desktop';
	}

function effectAllowed(config) {
		const device = currentDevice();
		if (device === 'mobile') return config.applyMobile !== false;
		if (device === 'tablet') return config.applyTablet !== false;
		return config.applyDesktop !== false;
	}

function viewportProgress(element) {
		const rect = element.getBoundingClientRect();
		const viewport = Math.max(1, window.innerHeight || document.documentElement.clientHeight || 1);
		return Math.max(0, Math.min(1, (viewport - rect.top) / (viewport + Math.max(1, rect.height))));
	}

function directionalLevel(direction, progress) {
		if (direction === 'fade-out') return 1 - progress;
		if (direction === 'fade-out-in') return Math.abs(progress - 0.5) * 2;
		if (direction === 'fade-in-out') return 1 - Math.abs(progress - 0.5) * 2;
		return progress;
	}

function updateMotion() {
		motionFrame = 0;
		motionEntries.forEach(function (config, element) {
			if (!element.isConnected) {
				motionEntries.delete(element);
				return;
			}
			if (prefersReducedMotion() || !effectAllowed(config)) {
				element.style.setProperty('--pb-motion-transform', 'translate3d(0,0,0) rotate(0deg) scale(1)');
				element.style.removeProperty('opacity');
				element.style.removeProperty('filter');
				return;
			}
			const progress = viewportProgress(element);
			const centered = (progress - 0.5) * 2;
			const transforms = [];
			if (config.scrollingEffects && config.verticalScrollEnabled) {
				const sign = config.verticalScrollDirection === 'down' ? 1 : -1;
				transforms.push(`translateY(${centered * sign * (Number(config.verticalScrollSpeed) || 4) * 10}px)`);
			}
			if (config.scrollingEffects && config.horizontalScrollEnabled) {
				const sign = config.horizontalScrollDirection === 'right' ? 1 : -1;
				transforms.push(`translateX(${centered * sign * (Number(config.horizontalScrollSpeed) || 4) * 10}px)`);
			}
			if (config.scrollingEffects && config.rotateEnabled) {
				const sign = config.rotateDirection === 'right' ? 1 : -1;
				transforms.push(`rotate(${centered * sign * (Number(config.rotateSpeed) || 4) * 12}deg)`);
			}
			if (config.scrollingEffects && config.scaleEnabled) {
				const direction = String(config.scaleDirection || 'up');
				const level = direction.includes('down') ? 1 - progress : progress;
				transforms.push(`scale(${0.8 + level * Math.min(0.5, (Number(config.scaleSpeed) || 4) / 20)})`);
			}
			element.style.setProperty('--pb-motion-transform', transforms.join(' ') || 'translate3d(0,0,0)');
			if (config.scrollingEffects && config.transparencyEnabled) {
				const opacity = directionalLevel(config.transparencyDirection, progress);
				element.style.opacity = String(Math.max(0, Math.min(1, opacity)));
			} else element.style.removeProperty('opacity');
			if (config.scrollingEffects && config.blurEnabled) {
				const level = 1 - directionalLevel(config.blurDirection, progress);
				element.style.filter = `blur(${Math.max(0, level * (Number(config.blurLevel) || 5))}px)`;
			} else element.style.removeProperty('filter');
		});
	}

function scheduleMotion() {
		if (motionFrame) return;
		motionFrame = requestAnimationFrame(updateMotion);
	}

function updatePointerEffects(event) {
		if (prefersReducedMotion()) return;
		const viewportWidth = Math.max(1, window.innerWidth || 1);
		const viewportHeight = Math.max(1, window.innerHeight || 1);
		const x = (event.clientX / viewportWidth - 0.5) * 2;
		const y = (event.clientY / viewportHeight - 0.5) * 2;
		motionEntries.forEach(function (config, element) {
			if (!config.mouseEffects || !effectAllowed(config)) return;
			const transforms = [];
			if (config.mouseTrackEnabled) {
				const sign = config.mouseTrackDirection === 'opposite' ? -1 : 1;
				const speed = Number(config.mouseTrackSpeed) || 1;
				transforms.push(`translate3d(${x * sign * speed * 12}px,${y * sign * speed * 12}px,0)`);
			}
			if (config.tilt3dEnabled) {
				const sign = config.tilt3dDirection === 'opposite' ? -1 : 1;
				const speed = Number(config.tilt3dSpeed) || 1;
				transforms.push(`perspective(900px) rotateX(${y * sign * speed * -5}deg) rotateY(${x * sign * speed * 5}deg)`);
			}
			element.style.setProperty('--pb-mouse-transform', transforms.join(' ') || 'translate3d(0,0,0)');
		});
	}

function ensureMotionListeners() {
		if (motionListenersBound) return;
		motionListenersBound = true;
		window.addEventListener('scroll', scheduleMotion, { passive: true });
		window.addEventListener('resize', scheduleMotion, { passive: true });
		window.addEventListener('pointermove', updatePointerEffects, { passive: true });
	}

function ensureEntranceObserver() {
		if (entranceObserver || typeof IntersectionObserver !== 'function') return entranceObserver;
		entranceObserver = new IntersectionObserver(function (entries) {
			entries.forEach(function (entry) {
				if (!entry.isIntersecting) return;
				const element = entry.target;
				const delay = Math.max(0, Number(element.dataset.entranceDelay) || 0);
				window.setTimeout(function () { element.classList.add('is-visible'); }, prefersReducedMotion() ? 0 : delay);
				entranceObserver.unobserve(element);
			});
		}, { threshold: 0.08 });
		return entranceObserver;
	}

function bindAdvancedWidget(element) {
		if (!element || motionEntries.has(element)) return;
		let config = {};
		try { config = JSON.parse(element.getAttribute('data-pb-motion') || '{}'); } catch (_) { config = {}; }
		motionEntries.set(element, config);
		if (element.classList.contains('pb-advanced-entrance')) {
			if (prefersReducedMotion()) element.classList.add('is-visible');
			else ensureEntranceObserver()?.observe(element);
		}
		ensureMotionListeners();
		scheduleMotion();
	}

function openMediaLightbox(source, type = 'image', alt = '', settings = {}) {
		const mediaSource = String(source || '').trim();
		const mediaType = type === 'video' ? 'video' : 'image';
		const canvasHost = mediaType === 'image' ? settings.trigger?.closest('.workspace') : null;
		const validSource = url => /^(?:https?:\/\/|\/(?!\/))/i.test(url)
			|| Boolean(canvasHost && /^data:image\/(?:png|gif|jpe?g|webp);base64,/i.test(url));
		if (!validSource(mediaSource)) return;
		const isNativeVideo = /\.(?:mp4|webm|ogg)(?:[?#].*)?$/i.test(mediaSource);
		const isEmbedVideo = /^https:\/\/(?:www\.youtube\.com\/embed\/[A-Za-z0-9_-]+|player\.vimeo\.com\/video\/\d+|www\.dailymotion\.com\/embed\/video\/[A-Za-z0-9]+)$/i.test(mediaSource);
		if (mediaType === 'video' && !isNativeVideo && !isEmbedVideo) return;
		const returnFocus = settings.trigger || document.activeElement;
		const scrollStyle = (canvasHost?.querySelector('.canvas-region') || document.body).style || {};
		const previousOverflow = scrollStyle.overflow || '';
		const overlay = document.createElement('div');
		overlay.className = ['pb-media-lightbox', canvasHost ? 'pb-canvas-image-lightbox' : String(settings.className || '').trim()].filter(Boolean).join(' ');
		overlay.setAttribute('role', 'dialog');
		overlay.setAttribute('aria-modal', 'true');
		if (canvasHost) overlay.setAttribute('aria-label', 'Image preview');
		overlay.style.background = String(settings.background || 'rgba(0,0,0,.92)');
		const closeButton = document.createElement('button');
		closeButton.type = 'button';
		closeButton.className = canvasHost ? 'pb-canvas-image-lightbox__close' : 'pb-pro-media-lightbox__close';
		closeButton.setAttribute('aria-label', 'Close lightbox');
		closeButton.textContent = '×';
		const uiColor = String(settings.uiColor || '#fff');
		const uiHoverColor = String(settings.uiHoverColor || '#6979f8');
		let closeHovered = false;
		let closeFocused = false;
		const renderCloseColor = function () {
			closeButton.style.color = closeHovered || closeFocused ? uiHoverColor : uiColor;
		};
		closeButton.addEventListener('mouseenter', function () { closeHovered = true; renderCloseColor(); });
		closeButton.addEventListener('mouseleave', function () { closeHovered = false; renderCloseColor(); });
		closeButton.addEventListener('focus', function () { closeFocused = true; renderCloseColor(); });
		closeButton.addEventListener('blur', function () { closeFocused = false; renderCloseColor(); });
		renderCloseColor();
		overlay.appendChild(closeButton);
		const controls = [closeButton];
		let moveImage;
		if (mediaType === 'video') {
			const media = document.createElement(isNativeVideo ? 'video' : 'iframe');
			media.src = mediaSource;
			if (isNativeVideo) {
				media.controls = true;
				media.autoplay = true;
				media.playsInline = true;
				media.setAttribute('aria-label', String(alt || 'Media video'));
			} else {
				media.title = String(alt || 'Media video');
				media.allow = 'autoplay; fullscreen; picture-in-picture';
				media.allowFullscreen = true;
				media.style.border = '0';
			}
			media.style.width = String(settings.videoWidth || '75%');
			media.style.maxWidth = '1100px';
			media.style.aspectRatio = '16 / 9';
			overlay.appendChild(media);
		} else {
			const image = document.createElement('img');
			image.src = mediaSource;
			image.alt = String(alt || '');
			overlay.appendChild(image);
			const images = canvasHost && Array.isArray(settings.images)
				? settings.images.filter(item => validSource(item?.url))
				: [];
			if (images.length > 1) {
				let index = Math.max(0, images.indexOf(settings.images[settings.imageIndex]));
				const status = document.createElement('span');
				status.className = 'visually-hidden';
				status.setAttribute('role', 'status');
				const announceImage = () => { status.textContent = 'Image ' + (index + 1) + ' of ' + images.length; };
				moveImage = step => {
					index = (index + step + images.length) % images.length;
					image.src = images[index].url;
					image.alt = images[index].alt || images[index].title || '';
					announceImage();
				};
				for (const [step, label, icon, side] of [[-1, 'Previous image', '‹', 'previous'], [1, 'Next image', '›', 'next']]) {
					const button = document.createElement('button');
					button.type = 'button';
					button.className = 'pb-canvas-image-lightbox__arrow is-' + side;
					button.setAttribute('aria-label', label);
					button.textContent = icon;
					button.addEventListener('click', () => moveImage(step));
					controls.push(button);
					overlay.appendChild(button);
				}
				announceImage();
				overlay.appendChild(status);
			}
		}
		const keyTarget = canvasHost ? overlay : document;
		let closed = false;
		const close = function () {
			if (closed) return;
			closed = true;
			overlay.querySelectorAll('iframe,video').forEach(function (media) { media.removeAttribute('src'); media.load?.(); });
			overlay.remove();
			keyTarget.removeEventListener('keydown', onKeydown);
			scrollStyle.overflow = previousOverflow;
			if (returnFocus?.isConnected) returnFocus.focus?.({ preventScroll: true });
		};
		const onKeydown = function (event) {
			if (event.key === 'Escape') {
				if (canvasHost) event.stopPropagation();
				close();
			} else if (moveImage && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
				event.preventDefault();
				event.stopPropagation();
				moveImage(event.key === 'ArrowLeft' ? -1 : 1);
			} else if (canvasHost && event.key === 'Tab') {
				const first = controls[0];
				const last = controls[controls.length - 1];
				const active = document.activeElement;
				if (event.shiftKey ? active === first : active === last) {
					event.preventDefault();
					(event.shiftKey ? last : first).focus({ preventScroll: true });
				}
			}
		};
		overlay.addEventListener('click', function (event) { if (event.target === overlay || event.target === closeButton) close(); });
		keyTarget.addEventListener('keydown', onKeydown);
		(canvasHost || document.body).appendChild(overlay);
		scrollStyle.overflow = 'hidden';
		closeButton.focus({ preventScroll: true });
		return close;
	}

function init(scope) {
		const rootScope = scope && scope.querySelectorAll ? scope : document;
		rootScope.querySelectorAll('[data-pb-motion]').forEach(bindAdvancedWidget);
	}

function bindSlideDrag(viewport, { enabled, navigate, duration, vertical = () => false, prepare }) {
		if (!viewport) return;
		const controller = new AbortController();
		const options = { signal: controller.signal };
		const inEditor = Boolean(viewport.closest('.pb-preview'));
		const translate = (amount, vertical) => vertical ? `0px ${amount}px` : `${amount}px 0px`;
		let pointer = null;
		let snap = null;
		let suppressClick = false;

		function finish(direction = 0) {
			const drag = pointer;
			pointer = null;
			if (!drag?.track) return;
			viewport.classList.remove('is-dragging');
			drag.preview?.cleanup();
			drag.track.style.removeProperty('translate');
			drag.baseMotion?.play();
			const handled = navigate(direction, drag.offset, drag.preview);
			const speed = Number(duration());
			if (!handled && drag.offset && Number.isFinite(speed) && speed > 0 && !prefersReducedMotion()) {
				snap = drag.track.animate([
					{ translate: translate(drag.offset, drag.vertical) },
					{ translate: '0px 0px' },
				], { duration: speed, easing: 'ease', fill: 'backwards' });
			}
		}

		viewport.addEventListener('pointerdown', event => {
			if (!event.isPrimary || event.button !== 0) return;
			suppressClick = false;
			if (!enabled()) return;
			if (inEditor) event.stopPropagation();
			pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, vertical: vertical() };
		}, options);
		viewport.addEventListener('pointermove', event => {
			if (!pointer || pointer.id !== event.pointerId) return;
			const x = event.clientX - pointer.x;
			const y = event.clientY - pointer.y;
			const [along, across] = pointer.vertical ? [y, x] : [x, y];
			if (!pointer.track) {
				if (Math.abs(across) >= 8 && Math.abs(across) >= Math.abs(along)) {
					pointer = null;
					return;
				}
				if (Math.abs(along) < 8 || !viewport.firstElementChild) return;
				const track = viewport.firstElementChild;
				const rect = viewport.getBoundingClientRect();
				const size = pointer.vertical ? viewport.clientHeight : viewport.clientWidth;
				const displayedSize = pointer.vertical ? rect.height : rect.width;
				const renderedOffset = snap?.playState === 'running'
					? Number.parseFloat(getComputedStyle(track).translate.split(' ')[pointer.vertical ? 1 : 0]) || 0
					: 0;
				snap?.cancel();
				const preview = prepare?.(track);
				const baseMotion = track.getAnimations().find(animation => animation.transitionProperty === 'transform' && animation.playState === 'running');
				baseMotion?.pause();
				Object.assign(pointer, {
					track, preview, baseMotion, scale: size && displayedSize ? displayedSize / size : 1,
					baseOffset: preview?.offset ?? renderedOffset, limit: preview?.limit ?? size,
				});
				viewport.classList.add('is-dragging');
				viewport.setPointerCapture?.(event.pointerId);
			}
			const distance = Math.max(-pointer.limit, Math.min(pointer.limit, along / pointer.scale));
			pointer.offset = pointer.baseOffset + distance;
			pointer.track.style.translate = translate(pointer.offset, pointer.vertical);
		}, options);
		viewport.addEventListener('pointerup', event => {
			if (!pointer || pointer.id !== event.pointerId) return;
			const x = event.clientX - pointer.x;
			const y = event.clientY - pointer.y;
			const [along, across] = pointer.vertical ? [y, x] : [x, y];
			const advanced = pointer.track && Math.abs(along) >= 35 && Math.abs(along) > Math.abs(across) && enabled();
			const inlineDirection = !pointer.vertical && getComputedStyle(viewport).direction === 'rtl' ? -1 : 1;
			suppressClick = Boolean(pointer.track);
			finish(advanced ? (along < 0 ? 1 : -1) * inlineDirection : 0);
		}, options);
		viewport.addEventListener('pointercancel', event => {
			if (pointer?.id === event.pointerId) finish();
		}, options);
		viewport.addEventListener('lostpointercapture', event => {
			if (event.target === viewport && pointer?.id === event.pointerId) finish();
		}, options);
		viewport.addEventListener('pointerleave', event => {
			if (pointer?.id === event.pointerId && !pointer.track) pointer = null;
		}, options);
		viewport.addEventListener('dragstart', event => {
			if (enabled()) event.preventDefault();
		}, options);
		viewport.addEventListener('click', event => {
			if (!suppressClick || event.detail === 0) return;
			suppressClick = false;
			event.preventDefault();
			event.stopImmediatePropagation();
		}, { ...options, capture: true });

		return () => {
			controller.abort();
			snap?.cancel();
			pointer?.preview?.cleanup();
			pointer?.track?.style.removeProperty('translate');
			pointer?.baseMotion?.play();
			pointer = null;
			viewport.classList.remove('is-dragging');
		};
	}

	window.PageBuilderElementorV24Runtime = Object.freeze({
		init,
		bindAdvancedWidget,
		bindSlideDrag,
		openMediaLightbox,
		prefersReducedMotion,
	});

	if (typeof document !== 'undefined') {
		if (document.readyState === 'loading') {
			document.addEventListener('DOMContentLoaded', function () { init(document); }, { once: true });
		} else {
			init(document);
		}
	}
})();
