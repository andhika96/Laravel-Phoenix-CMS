(function (core) {
	'use strict';
	if (!core) return;

	const boundRoots = new WeakSet();
	const boundCarouselRoots = new WeakSet();
	const boundBasicGalleryRoots = new WeakSet();
	const boundBasicImageRoots = new WeakSet();
	const boundTabsRoots = new WeakSet();
	const boundProductColorSelectorRoots = new WeakSet();
	const heroSliderScriptPromises = new Map();
	const cubeAnimations = new WeakMap();
	const sideMotions = new WeakMap();
	const prefersReducedMotion = () => core.prefersReducedMotion();
	const openMediaLightbox = (mediaSource, mediaType, alt, settings = {}) => core.openMediaLightbox(
		mediaSource,
		mediaType,
		alt,
		{ className: 'pb-pro-media-lightbox', ...settings },
	);

function currentDevice() {
		const width = window.innerWidth || document.documentElement.clientWidth || 1280;
		if (width <= 767) return 'mobile';
		if (width <= 1024) return 'tablet';
		return 'desktop';
	}

function parseProConfig(root) {
		try { return JSON.parse(root.getAttribute('data-pro-config') || '{}'); }
		catch (_) { return {}; }
	}

function markProReady(root, kind) {
		if (!root || root.getAttribute('data-pb-pro-ready')) return false;
		root.setAttribute('data-pb-pro-ready', kind);
		return true;
	}

function sideCropFraction(mode, perView, count, percent) {
		if (mode !== 'crop' || perView !== 3 || count < 3) return null;
		const value = Number.parseFloat(percent);
		return Number.isFinite(value) ? Math.max(0, Math.min(100, value)) / 100 : 0.42;
	}

function sideSlideLayout(index, center, count, loop, crop) {
		const half = Math.floor(count / 2);
		const relative = index - center;
		const position = loop ? ((relative + half) % count + count) % count - half : relative;
		return {
			offset: position - index,
			hidden: Math.abs(position) > 1 || (crop === 1 && position !== 0),
		};
	}

function clearSideMotion(track) {
		const motion = sideMotions.get(track);
		if (!motion) return;
		sideMotions.delete(track);
		motion.animation.cancel();
		motion.copies.forEach(copy => copy.remove());
	}

function remainingSideMotion(track) {
		const pending = sideMotions.get(track);
		const progress = pending?.animation.playState === 'finished' ? 1 : (pending?.animation.effect.getComputedTiming().progress ?? 0);
		return pending ? pending.distance * (1 - progress) : 0;
	}

function coverSideSlots(track, center, start, end) {
		const slides = Array.from(track.children);
		const count = slides.length;
		const first = -Math.floor(count / 2);
		const last = first + count - 1;
		const copies = [];
		for (let slot = start; slot <= end; slot++) {
			if (slot >= first && slot <= last) continue;
			const index = ((center + slot) % count + count) % count;
			const copy = slides[index].cloneNode(true);
			copy.classList.remove('is-active');
			copy.setAttribute('aria-hidden', 'true');
			copy.setAttribute('data-media-crop-copy', '');
			copy.inert = true;
			copy.style.setProperty('--media-side-offset', String(slot));
			copies.push(copy);
			track.append(copy);
		}
		return copies;
	}

function prepareSideDrag(track, center, loop, step) {
		const remaining = remainingSideMotion(track);
		clearSideMotion(track);
		const rect = track.getBoundingClientRect();
		const left = Array.from(track.children, slide => slide.getBoundingClientRect().left).sort((a, b) => a - b);
		const pitch = (left[1] - left[0]) * track.clientWidth / rect.width;
		if (!(pitch > 0)) return;
		const sign = getComputedStyle(track).direction === 'rtl' ? -1 : 1;
		const limit = Math.min(track.clientWidth, pitch * step);
		const reach = Math.ceil(limit / pitch + Math.abs(remaining));
		const copies = loop ? coverSideSlots(track, center, -1 - reach, 1 + reach) : [];
		return { offset: remaining * pitch * sign, limit, pitch, sign, cleanup: () => copies.forEach(copy => copy.remove()) };
	}

function animateSideSlides(track, from, to, direction, loop, speed, releaseOffset = 0) {
		if (!track?.animate) return;
		const remaining = remainingSideMotion(track);
		clearSideMotion(track);
		const duration = Number(speed);
		if (!Number.isFinite(duration) || duration <= 0 || prefersReducedMotion()) return;
		const count = track.children.length;
		let distance = to - from;
		if (loop && direction && Math.sign(distance) !== direction) distance += direction * count;
		distance += remaining + releaseOffset;
		if (loop) distance %= count;
		if (Math.abs(distance) < .0001) return;
		const copies = loop ? coverSideSlots(track, to, Math.floor(-1 - Math.max(0, distance)), Math.ceil(1 - Math.min(0, distance))) : [];
		const inlineDirection = getComputedStyle(track).direction === 'rtl' ? -1 : 1;
		const animation = track.animate([
			{ transform: `translateX(calc(${distance * inlineDirection} * var(--media-side-pitch)))` },
			{ transform: 'translateX(0)' },
		], { duration, easing: 'ease', fill: 'backwards' });
		const motion = { animation, copies, distance };
		sideMotions.set(track, motion);
		animation.onfinish = () => {
			if (sideMotions.get(track) === motion) clearSideMotion(track);
		};
	}

function rotateMediaCube(track, from, to, direction, speed) {
		if (!track) return;
		cubeAnimations.get(track)?.forEach(animation => animation.cancel());
		const duration = Number(speed);
		if (!Number.isFinite(duration) || duration <= 0 || prefersReducedMotion()) return;
		const outgoing = track.children[from];
		const incoming = track.children[to];
		const depth = track.clientWidth / 2;
		if (!outgoing?.animate || !incoming?.animate || !depth) return;
		const angle = direction * 90;
		// Both faces rotate about the same axis half a slide behind the viewport.
		const face = (rotation) => ({
			transform: `translateZ(${-depth}px) rotateY(${rotation}deg) translateZ(${depth}px)`,
			visibility: 'visible',
		});
		const timing = { duration, easing: 'ease' };
		cubeAnimations.set(track, [
			outgoing.animate([face(0), face(-angle)], timing),
			incoming.animate([face(angle), face(0)], timing),
		]);
	}

function bindProSlider(root, carousel) {
		if (!markProReady(root, carousel ? 'carousel' : 'slides')) return;
		const config = parseProConfig(root);
		const singleSlideEffect = ['fade', 'cube'].includes(config.effect);
		const items = Array.from(root.querySelectorAll(carousel ? ':scope .pb-pro-carousel__slide' : ':scope .pb-pro-slides__slide'));
		const track = carousel ? root.querySelector(':scope .pb-pro-carousel__track') : null;
		const viewport = carousel ? root.querySelector(':scope .pb-pro-media-carousel__viewport') : null;
		const previous = root.querySelector(':scope [data-pro-prev]');
		const next = root.querySelector(':scope [data-pro-next]');
		const dots = Array.from(root.querySelectorAll(':scope [data-pro-index]'));
		const thumbnailViewport = root.querySelector(':scope .pb-pro-media-carousel__thumbnails');
		const thumbnailTrack = root.querySelector(':scope [data-media-thumbnail-track]');
		const thumbnails = Array.from(root.querySelectorAll(':scope .pb-pro-media-carousel__thumbnail'));
		const progress = root.querySelector(':scope [data-pro-progress]');
		const current = root.querySelector(':scope [data-pro-current]');
		const total = root.querySelector(':scope [data-pro-total]');
		let active = 0;
		let timer = 0;
		let interactionPaused = false;
		let hovered = false;
		let wasSideCropped = false;
		function requestedVisible() {
			if (!carousel) return 1;
			if (config.skin === 'slideshow' || singleSlideEffect) return 1;
			const device = currentDevice();
			const key = device === 'mobile' ? 'slidesToShowMobile' : (device === 'tablet' ? 'slidesToShowTablet' : 'slidesToShow');
			return Number(config[key]) || (device === 'desktop' ? 3 : 1);
		}
		function visible() { return Math.max(1, Math.min(items.length || 1, requestedVisible())); }
		function sideCrop() { return sideCropFraction(config.sideSlidesMode, requestedVisible(), items.length, config.sideSlidesCrop?.[currentDevice()]); }
		function maximum() { return Math.max(0, items.length - (carousel && sideCrop() === null ? visible() : 1)); }
		function step() {
			if (!carousel) return 1;
			const device = currentDevice();
			const key = device === 'mobile' ? 'slidesToScrollMobile' : (device === 'tablet' ? 'slidesToScrollTablet' : 'slidesToScroll');
			return Math.max(1, Math.min(visible(), Number(config[key]) || Number(config.slidesToScroll) || 1));
		}
		function thumbsVisible() {
			const device = currentDevice();
			const key = device === 'mobile' ? 'thumbsSlidesToShowMobile' : (device === 'tablet' ? 'thumbsSlidesToShowTablet' : 'thumbsSlidesToShow');
			return Math.max(1, Math.min(10, Number(config[key]) || Number(config.thumbsSlidesToShow) || 5));
		}
		function gapOffset(count) {
			const raw = String(getComputedStyle(root).getPropertyValue('--carousel-gap') || '20px').trim();
			const match = raw.match(/^(-?\d+(?:\.\d+)?)([a-z%]*)$/i);
			if (!match || count <= 1) return '0px';
			return Number((Number(match[1]) * (count - 1) / count).toFixed(4)) + (match[2] || 'px');
		}
		function normalize(index) {
			const max = maximum();
			if (config.infiniteLoop && max > 0) { if (index > max) return 0; if (index < 0) return max; }
			return Math.max(0, Math.min(max, index));
		}
		function render(index, releaseOffset = 0) {
			const crop = sideCrop();
			const cropped = crop !== null;
			const changedMode = cropped !== wasSideCropped;
			const previousIndex = active;
			let target = Number(index) || 0;
			if (changedMode) target = Math.max(0, Math.min(maximum(), target + (cropped ? 1 : -1)));
			active = normalize(target);
			if (carousel && track) {
				const count = visible();
				root.style.setProperty('--pb-pro-visible', String(count));
				track.style.transitionDuration = Math.max(0, Number(config.transitionSpeed) || 0) + 'ms';
				track.style.alignItems = config.equalHeight ? 'stretch' : 'flex-start';
				if (singleSlideEffect) {
					track.style.setProperty('--media-carousel-duration', track.style.transitionDuration);
				}
				if (cropped || changedMode) {
					if (changedMode) clearSideMotion(track);
					root.classList.toggle('is-side-cropped', cropped);
					root.style.setProperty('--media-side-crop', cropped ? String(crop) : '');
					track.style.gap = cropped ? 'var(--media-side-gap)' : '';
				}
				items.forEach(function (item, itemIndex) {
					item.style.flexBasis = cropped ? 'var(--media-side-width)' : `calc(${100 / count}% - ${gapOffset(count)})`;
					item.style.height = config.equalHeight ? 'auto' : 'max-content';
					item.classList?.toggle('is-active', itemIndex === active);
					item.classList?.toggle('is-before', itemIndex < active);
					item.classList?.toggle('is-after', itemIndex > active);
					if (singleSlideEffect) item.inert = itemIndex !== active;
					else if (cropped || changedMode) {
						const layout = cropped ? sideSlideLayout(itemIndex, active, items.length, config.infiniteLoop, crop) : null;
						item.style.setProperty('--media-side-offset', layout ? String(layout.offset) : '');
						item.inert = Boolean(layout?.hidden);
					}
				});
				if (cropped || singleSlideEffect) track.style.transform = 'none';
				else {
					const offset = Math.max(0, (Number(items[active]?.offsetLeft) || 0) - (Number(items[0]?.offsetLeft) || 0));
					track.style.transform = `translate3d(-${offset}px,0,0)`;
				}
				if (!changedMode && (previousIndex !== active || releaseOffset)) {
					const direction = Math.sign(target - previousIndex);
					if (cropped) animateSideSlides(track, previousIndex, active, direction, config.infiniteLoop, config.transitionSpeed, releaseOffset);
					else if (config.effect === 'cube') rotateMediaCube(track, previousIndex, active, direction, config.transitionSpeed);
				}
			} else items.forEach(function (item, itemIndex) { item.hidden = itemIndex !== active; item.classList.toggle('is-active', itemIndex === active); });
			wasSideCropped = cropped;
			const pageCount = carousel ? Math.max(1, Math.ceil(maximum() / step()) + 1) : items.length;
			const activePage = carousel ? Math.min(pageCount - 1, Math.round(active / step())) : active;
			viewport?.classList.toggle('can-drag-slides', pageCount > 1);
			dots.forEach(function (dot, dotIndex) { dot.hidden = carousel && dotIndex >= pageCount; const selected = dotIndex === activePage; dot.classList.toggle('active', selected); dot.setAttribute('aria-selected', selected ? 'true' : 'false'); });
			if (thumbnailViewport && thumbnailTrack && thumbnails.length) {
				const count = thumbsVisible();
				root.style.setProperty('--media-thumbs-per-view', String(count));
				thumbnails.forEach(function (thumbnail) {
					thumbnail.style.flexBasis = `calc((100% - ${count - 1} * var(--carousel-dot-gap, 8px)) / ${count})`;
				});
				const selected = thumbnails[active];
				const offset = config.centeredSlides && selected
					? (Number(selected.offsetLeft) || 0) + (Number(selected.offsetWidth) || 0) / 2 - (Number(thumbnailViewport.clientWidth) || 0) / 2
					: 0;
				thumbnailTrack.style.transform = `translate3d(${-offset}px,0,0)`;
			}
			if (current) current.textContent = String(activePage + 1);
			if (total) total.textContent = String(pageCount);
			if (progress) progress.style.width = ((activePage + 1) / pageCount * 100) + '%';
			if (carousel && dots[0]?.parentElement) dots[0].parentElement.hidden = maximum() <= 0;
			if (carousel && previous) previous.hidden = maximum() <= 0;
			if (carousel && next) next.hidden = maximum() <= 0;
			if (previous) previous.disabled = !config.infiniteLoop && active === 0;
			if (next) next.disabled = !config.infiniteLoop && active === maximum();
			return changedMode;
		}
		function stop() { if (timer) window.clearInterval(timer); timer = 0; }
		function start() {
			stop();
			if (!config.autoplay || prefersReducedMotion() || interactionPaused || (config.pauseOnHover && hovered) || maximum() <= 0) return;
			timer = window.setInterval(() => {
				if (!viewport?.classList.contains('is-dragging')) render(active + step());
			}, Math.max(100, Number(config.autoplaySpeed) || 5000));
		}
		function interact(index, releaseOffset) { render(index, releaseOffset); if (config.pauseOnInteraction) { interactionPaused = true; stop(); } else start(); }
		previous?.addEventListener('click', function () { interact(active - step()); });
		next?.addEventListener('click', function () { interact(active + step()); });
		core.bindSlideDrag?.(viewport, {
			enabled: () => maximum() > 0,
			duration: () => config.transitionSpeed,
			prepare: track => sideCrop() === null ? null : prepareSideDrag(track, active, config.infiniteLoop, step()),
			navigate: (direction, offset, preview) => {
				const cropped = preview && sideCrop() !== null;
				const releaseOffset = cropped ? offset * preview.sign / preview.pitch : 0;
				if (direction) interact(active + direction * step(), releaseOffset);
				else if (cropped) render(active, releaseOffset);
				return Boolean(cropped);
			},
		});
		dots.forEach(function (dot) { dot.addEventListener('click', function () { const pageIndex = Number(dot.dataset.proIndex) || 0; interact(pageIndex * step()); }); });
		root.addEventListener('mouseenter', function () { hovered = true; start(); });
		root.addEventListener('mouseleave', function () { hovered = false; start(); });
		root.addEventListener('keydown', function (event) { if (event.key === 'ArrowLeft') { event.preventDefault(); interact(active - step()); } if (event.key === 'ArrowRight') { event.preventDefault(); interact(active + step()); } });
		root.querySelectorAll(':scope [data-pro-media-lightbox]').forEach(function (trigger) {
			trigger.addEventListener('click', function () {
				const styles = getComputedStyle(root);
				openMediaLightbox(trigger.dataset.mediaSrc, trigger.dataset.mediaType, trigger.dataset.mediaAlt || '', {
					background: styles.getPropertyValue('--media-lightbox-background').trim() || 'rgba(0,0,0,.92)',
					uiColor: styles.getPropertyValue('--media-lightbox-ui').trim() || '#fff',
					uiHoverColor: styles.getPropertyValue('--media-lightbox-ui-hover').trim() || '#6979f8',
					videoWidth: styles.getPropertyValue('--media-lightbox-video-width').trim() || '75%',
				});
			});
		});
		window.addEventListener('resize', function () { if (render(active)) start(); }, { passive: true });
		render(0); start();
	}

function initProCarousel(root) { bindProSlider(root, true); }

	function init(scope) {
		const root = scope && typeof scope.querySelectorAll === 'function' ? scope : document;
		root.querySelectorAll("[data-pro-carousel][data-pro-config].pb-pro-media-carousel").forEach(initProCarousel);
	}

	const runtimes = window.PageBuilderElementorV24ModuleRuntimes ||= {};
	runtimes["media_carousel"] = Object.freeze({ init, initProCarousel, sideCropFraction, sideSlideLayout, clearSideMotion, animateSideSlides, prepareSideDrag, rotateMediaCube });

	if (typeof document !== 'undefined') {
		if (document.readyState === 'loading') {
			document.addEventListener('DOMContentLoaded', function () { init(document); }, { once: true });
		} else {
			init(document);
		}
	}
})(window.PageBuilderElementorV24Runtime);
