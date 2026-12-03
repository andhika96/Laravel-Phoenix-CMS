<template>
	<div class="pb-image-carousel" :class="[rootClasses, {'is-dragging': isDragging}]" :style="rootStyle" role="region" tabindex="0" :aria-label="settings.carouselName || 'Image Carousel'" @mouseenter="hovered=true" @mouseleave="hovered=false" @keydown.left.prevent="previous(true)" @keydown.right.prevent="next(true)">
		<div v-if="!images.length" class="pb-image-carousel__empty"><i class="far fa-images"></i><span>Add images to your carousel</span></div>
		<template v-else>
			<div class="pb-image-carousel__viewport" data-pb-interactive="true" @pointerdown.stop="startDrag($event)" @pointermove.stop="moveDrag($event)" @pointerup.stop="endDrag($event)" @pointercancel.stop="cancelDrag($event)" @lostpointercapture.stop="cancelDrag($event)">
				<div class="pb-image-carousel__track" :style="trackStyle">
					<figure v-for="image in images" :key="image.id" class="pb-image-carousel__slide" :style="slideStyle">
						<a v-if="linkFor(image)" :href="linkFor(image)" :target="linkTarget" :rel="linkRel" v-bind="linkAttributes" :class="{'is-lightbox':usesLightbox}" @click="onImageClick($event,image)"><img draggable="false" :src="image.url" :alt="image.alt" :loading="settings.lazyload?'lazy':'eager'" :style="imageStyle"></a>
						<img v-else draggable="false" :src="image.url" :alt="image.alt" :loading="settings.lazyload?'lazy':'eager'" :style="imageStyle">
						<figcaption v-if="captionFor(image)" class="pb-image-carousel__caption" :style="captionStyle">{{ captionFor(image) }}</figcaption>
					</figure>
				</div>
			</div>
			<button v-if="showsArrows" type="button" class="pb-image-carousel__arrow pb-image-carousel__arrow--previous" aria-label="Previous slide" :disabled="previousDisabled" data-pb-interactive="true" @click.stop="previous(true)"><img v-if="arrowIconSource('previous')==='svg'&&arrowIconSvgData('previous')" class="pb-image-carousel__arrow-svg" :src="arrowIconSvgData('previous')" alt=""><i v-else :class="settings.previousArrowIcon"></i></button>
			<button v-if="showsArrows" type="button" class="pb-image-carousel__arrow pb-image-carousel__arrow--next" aria-label="Next slide" :disabled="nextDisabled" data-pb-interactive="true" @click.stop="next(true)"><img v-if="arrowIconSource('next')==='svg'&&arrowIconSvgData('next')" class="pb-image-carousel__arrow-svg" :src="arrowIconSvgData('next')" alt=""><i v-else :class="settings.nextArrowIcon"></i></button>
			<div v-if="showsDots" class="pb-image-carousel__pagination" role="tablist" aria-label="Carousel pagination"><button v-for="page in pageCount" :key="page" type="button" class="pb-image-carousel__dot" :class="{'is-active':dotIndex===page-1}" :aria-label="'Go to slide '+page" :aria-selected="dotIndex===page-1" data-pb-interactive="true" @click.stop="goTo((page-1)*slidesToScroll,true)"></button></div>
		</template>
		<div v-if="lightboxUrl" class="pb-image-carousel-lightbox" role="dialog" aria-modal="true" @click.self="lightboxUrl=''" @keydown.esc="lightboxUrl=''"><button type="button" aria-label="Close lightbox" @click="lightboxUrl=''">&times;</button><img :src="lightboxUrl" alt=""></div>
	</div>
</template>

<script>
const BORDER_TYPES=['none','solid','double','dotted','dashed','groove'];
const DRAG_THRESHOLD=24;
export default{
	name: 'GeneralImageCarousel',props:{item:{type:Object,required:true},responsiveDevice:{type:String,default:'desktop'}},
	data(){return{activeIndex:0,timer:null,hovered:false,interactionPaused:false,lightboxUrl:'',resolvedImages:[],renditionRequest:0,dragState:null,dragOffset:0,suppressClickUntil:0};},
	computed:{
		settings(){return this.item.settings||{};},
		customResolutionIsValid(){if(String(this.settings.imageResolution||'thumbnail')!=='custom')return true;return[this.settings.customImageWidth,this.settings.customImageHeight].every(value=>{const dimension=Number(value);return Number.isInteger(dimension)&&dimension>=1&&dimension<=4096;});},
		images(){return this.resolvedImages.length?this.resolvedImages:(Array.isArray(this.settings.images)?this.settings.images:[]).map((image,index)=>({...image,id:image.id||`image-${index}`,url:this.safeUrl(image.url)})).filter(image=>image.url);},
		visibleSlides(){const value=Number(this.responsiveValue('slidesToShow','default'));return Math.max(1,Math.min(this.images.length||1,Number.isFinite(value)&&value>0?value:Math.min(3,this.images.length||1)));},
		slidesToScroll(){const value=Number(this.responsiveValue('slidesToScroll','default'));return Math.max(1,Math.min(this.visibleSlides,Number.isFinite(value)&&value>0?value:1));},
		maxIndex(){return Math.max(0,this.images.length-this.visibleSlides);},
		pageCount(){return Math.max(1,Math.ceil(this.maxIndex/this.slidesToScroll)+1);},
		dotIndex(){return Math.min(this.pageCount-1,Math.round(this.activeIndex/this.slidesToScroll));},
		showsArrows(){return ['arrows_dots','arrows'].includes(this.settings.navigation)&&this.images.length>this.visibleSlides;},
		showsDots(){return ['arrows_dots','dots'].includes(this.settings.navigation)&&this.images.length>this.visibleSlides;},
		previousDisabled(){return !this.settings.infiniteLoop&&this.activeIndex<=0;},
		nextDisabled(){return !this.settings.infiniteLoop&&this.activeIndex>=this.maxIndex;},
		usesLightbox(){return this.settings.linkType==='media'&&this.settings.lightbox!=='no';},
		linkTarget(){return this.settings.linkType==='custom'&&this.settings.linkTarget==='_blank'?'_blank':null;},
		linkRel(){const rel=[];if(this.linkTarget==='_blank')rel.push('noopener','noreferrer');if(this.settings.linkType==='custom'&&this.settings.linkNofollow)rel.push('nofollow');return [...new Set(rel)].join(' ')||null;},
		linkAttributes(){return this.settings.linkType==='custom'?this.safeCustomAttributes:{};},
		safeCustomAttributes(){const out={};(Array.isArray(this.settings.linkCustomAttributes)?this.settings.linkCustomAttributes:[]).forEach(attribute=>{const key=String(attribute?.key||attribute?.name||'').trim();if(/^(?:aria-[a-z0-9_-]+|data-[a-z0-9_-]+|title|download|hreflang)$/i.test(key))out[key]=String(attribute?.value??'');});return out;},
		rootClasses(){return[`is-arrows-${this.responsiveValue('arrowPosition','inside')}`,`is-pagination-${this.settings.paginationPosition||'outside'}`];},
		rootStyle(){const position=this.responsiveValue('arrowPosition','inside')==='outside'?'outside':'inside';const buttonSize=this.cssSize(this.responsiveValue('arrowButtonSize','28px'),'28px');const edgeOffset=this.cssSize(this.responsiveValue('arrowEdgeOffset',position==='outside'?'0px':'8px'),position==='outside'?'0px':'8px');return{'--pb-carousel-arrow-button-size':buttonSize,'--pb-carousel-arrow-icon-size':this.cssSize(this.responsiveValue('arrowIconSize',this.responsiveValue('arrowSize','16px')),'16px'),'--pb-carousel-arrow-edge-offset':edgeOffset,'--pb-carousel-arrow-padding':position==='outside'?`calc(${buttonSize} + ${edgeOffset} + 4px)`:'0px','--pb-carousel-arrow-color':this.safeColor(this.settings.arrowColor,'#69727d'),'--pb-carousel-arrow-background':this.safeColor(this.settings.arrowBackground,'rgba(255,255,255,.88)'),'--pb-carousel-arrow-hover-color':this.safeColor(this.settings.arrowHoverColor,this.safeColor(this.settings.arrowColor,'#69727d')),'--pb-carousel-arrow-hover-background':this.safeColor(this.settings.arrowHoverBackground,this.safeColor(this.settings.arrowBackground,'rgba(255,255,255,.88)')),'--pb-carousel-arrow-radius':this.responsiveSideValues('arrowRadius','50%').join(' '),'--pb-carousel-dot-size':this.cssSize(this.responsiveValue('dotSize','8px'),'8px'),'--pb-carousel-dot-gap':this.cssSize(this.responsiveValue('dotSpacing','8px'),'8px'),'--pb-carousel-dot-color':this.safeColor(this.settings.dotColor,'#c4c7cf'),'--pb-carousel-dot-active':this.safeColor(this.settings.dotActiveColor,'#69727d'),'--pb-carousel-image-gap':this.settings.imageSpacingMode==='custom'?this.cssSize(this.responsiveValue('imageSpacing','20px'),'20px'):'20px','--pb-carousel-transition':`${Math.max(0,Number(this.settings.animationSpeed)||0)}ms`};},
		isDragging(){return!!this.dragState;},
		trackStyle(){const base=this.activeIndex*(100/this.visibleSlides);const offset=Number(this.dragOffset)||0;return{transform:offset?`translate3d(calc(-${base}% + ${offset}px),0,0)`:`translate3d(-${base}%,0,0)`,transition:this.isDragging?'none':undefined};},
		slideStyle(){return{flex:`0 0 ${100/this.visibleSlides}%`,paddingInline:`calc(var(--pb-carousel-image-gap) / 2)`,alignSelf:({start:'flex-start',end:'flex-end'}[this.responsiveValue('imageVerticalAlign','center')]||'center')};},
		imageStyle(){const type=BORDER_TYPES.includes(this.settings.imageBorderType)?this.settings.imageBorderType:'none';const widths=this.responsiveSideValues('imageBorderWidth');const radii=this.responsiveSideValues('imageBorderRadius');const preview=this.resolutionPreviewStyle();return{width:this.settings.imageStretch?'100%':preview.width,height:this.settings.imageStretch?'auto':preview.height,objectFit:this.settings.imageStretch?'contain':preview.objectFit,borderStyle:type,borderTopWidth:type==='none'?'0':widths[0],borderRightWidth:type==='none'?'0':widths[1],borderBottomWidth:type==='none'?'0':widths[2],borderLeftWidth:type==='none'?'0':widths[3],borderColor:this.safeColor(this.settings.imageBorderColor,'transparent'),borderRadius:radii.join(' ')};},
		captionStyle(){return{color:this.safeColor(this.settings.captionColor,'inherit'),textAlign:this.responsiveValue('captionAlignment','center'),fontFamily:String(this.settings.captionFontFamily||'inherit'),fontSize:this.cssSize(this.responsiveValue('captionFontSize','16px'),'16px'),fontWeight:String(this.settings.captionFontWeight||'400'),lineHeight:this.cssSize(this.responsiveValue('captionLineHeight','1.5em'),'1.5em'),letterSpacing:this.cssSize(this.responsiveValue('captionLetterSpacing','0px'),'0px'),wordSpacing:this.cssSize(this.responsiveValue('captionWordSpacing','0px'),'0px'),textTransform:this.settings.captionTextTransform||'none',fontStyle:this.settings.captionFontStyle||'normal',textDecoration:this.settings.captionTextDecoration||'none',textShadow:String(this.settings.captionTextShadow||'none'),marginTop:this.cssSize(this.responsiveValue('captionSpacing','8px'),'8px')};},
	},
	watch:{'settings.images':{deep:true,immediate:true,handler(){this.resolveImageRenditions();}},'settings.imageResolution'(){this.resolveImageRenditions();},'settings.customImageWidth'(){this.resolveImageRenditions();},'settings.customImageHeight'(){this.resolveImageRenditions();},responsiveDevice(){this.clampIndex();},maxIndex(){this.clampIndex();},'settings.autoplay'(){this.interactionPaused=false;this.startAutoplay();},'settings.autoplaySpeed'(){this.startAutoplay();},'settings.pauseOnHover'(){this.startAutoplay();},'settings.pauseOnInteraction'(){if(!this.settings.pauseOnInteraction){this.interactionPaused=false;this.startAutoplay();}},'settings.direction'(){this.startAutoplay();},hovered(){this.startAutoplay();}},
	mounted(){this.startAutoplay();},beforeUnmount(){this.stopAutoplay();},
	methods:{
		responsiveValue(base,fallback=''){const device=['tablet','mobile'].includes(this.responsiveDevice)?this.responsiveDevice:'desktop';const keys=device==='mobile'?[base+'Mobile',base+'Tablet',base]:device==='tablet'?[base+'Tablet',base]:[base];for(const key of keys){const value=this.settings[key];if(value!==''&&value!==null&&value!==undefined)return value;}return fallback;},
		responsiveSideValues(base,fallback='0px'){return ['Top','Right','Bottom','Left'].map(side=>this.cssSize(this.responsiveValue(base+side,fallback),fallback));},
		safeUrl(value){const url=String(value||'').trim();return /^(https?:\/\/|\/|#)/i.test(url)&&!url.startsWith('//')?url:'';},
		safeColor(value,fallback){const raw=String(value||'').trim();return raw&&/^[#a-z0-9(),.%\s-]+$/i.test(raw)?raw:fallback;},
		arrowIconSource(role){return this.settings[role+'ArrowIconSource']==='svg'?'svg':'library';},
		arrowIconSvgData(role){const source=String(this.settings[role+'ArrowIconSvg']||'').trim();return source.startsWith('<svg')?'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(source):'';},
		cssSize(value,fallback='0px'){const raw=String(value??'').trim();return /^-?\d+(?:\.\d+)?(?:px|%|em|rem|vw|vh)?$/i.test(raw)?raw:fallback;},
		resolutionPreviewStyle(){const size=String(this.settings.imageResolution||'thumbnail');if(size==='custom'){if(!this.customResolutionIsValid)return{width:'auto',height:'auto',objectFit:'contain'};return{width:`${Number(this.settings.customImageWidth)}px`,height:`${Number(this.settings.customImageHeight)}px`,objectFit:'cover'};}const widths={thumbnail:150,medium:300,medium_large:768,large:1024,'1536x1536':1536,'2048x2048':2048};const width=widths[size];return Number.isFinite(width)?{width:`${width}px`,height:'auto',objectFit:'contain'}:{width:'auto',height:'auto',objectFit:'contain'};},
		captionFor(image){const key=this.settings.captionType;return ['title','caption','description'].includes(key)?String(image[key]||''):'';},
		linkFor(image){if(this.settings.linkType==='media')return this.safeUrl(image.url);if(this.settings.linkType==='custom')return this.safeUrl(this.settings.customLinkUrl);return'';},
		onImageClick(event,image){if(this.suppressClickUntil>Date.now()){if(event?.preventDefault)event.preventDefault();if(event?.stopPropagation)event.stopPropagation();this.suppressClickUntil=0;return;}if(!this.usesLightbox)return;if(event)event.preventDefault();this.lightboxUrl=this.safeUrl(image.url);},
		clampIndex(){this.activeIndex=Math.max(0,Math.min(this.activeIndex,this.maxIndex));},
		goTo(index,interactive=false){let nextIndex=Number(index)||0;if(this.settings.infiniteLoop&&this.maxIndex>0){if(nextIndex>this.maxIndex)nextIndex=0;if(nextIndex<0)nextIndex=this.maxIndex;}else nextIndex=Math.max(0,Math.min(nextIndex,this.maxIndex));this.activeIndex=nextIndex;if(interactive&&this.settings.pauseOnInteraction){this.interactionPaused=true;this.stopAutoplay();}else this.startAutoplay();},
		next(interactive=false){this.goTo(this.activeIndex+this.slidesToScroll,interactive);},previous(interactive=false){this.goTo(this.activeIndex-this.slidesToScroll,interactive);},
		releaseDragPointer(event,state=this.dragState){const target=event?.currentTarget;if(state&&target?.releasePointerCapture&&state.pointerId!==undefined){try{if(!target.hasPointerCapture||target.hasPointerCapture(state.pointerId))target.releasePointerCapture(state.pointerId);}catch(_){/* pointer capture may already be gone */}}},
		startDrag(event) {
			if (!event || (event.button !== undefined && event.button !== 0) || this.maxIndex <= 0) return;
			const target = event.currentTarget;
			const viewportWidth = Math.max(1, Number(target?.clientWidth) || 1);
			const displayedWidth = target?.getBoundingClientRect?.().width || viewportWidth;
			this.dragState = {
				pointerId: event.pointerId, startX: Number(event.clientX) || 0, startY: Number(event.clientY) || 0,
				moved: false, viewportWidth, scale: displayedWidth / viewportWidth,
			};
			this.dragOffset = 0;
			this.suppressClickUntil = 0;
			if (target?.setPointerCapture && event.pointerId !== undefined) {
				try { target.setPointerCapture(event.pointerId); } catch (_) { /* pointer capture is optional */ }
			}
		},
		moveDrag(event) {
			const state = this.dragState;
			if (!state || !event || (state.pointerId !== undefined && event.pointerId !== undefined && event.pointerId !== state.pointerId)) return;
			const dx = (Number(event.clientX ?? state.startX) - state.startX) || 0;
			const dy = (Number(event.clientY ?? state.startY) - state.startY) || 0;
			if (!state.moved && Math.abs(dx) < DRAG_THRESHOLD && Math.abs(dy) < DRAG_THRESHOLD) return;
			if (Math.abs(dy) > Math.abs(dx)) { this.cancelDrag(event); return; }
			state.moved = true;
			const limit = state.viewportWidth * 0.95;
			this.dragOffset = Math.max(-limit, Math.min(limit, dx / state.scale));
			event.preventDefault?.();
		},
		endDrag(event){const state=this.dragState;if(!state||!event||((state.pointerId!==undefined)&&(event.pointerId!==undefined)&&(event.pointerId!==state.pointerId)))return;const x=Number(event.clientX);const dx=(Number.isFinite(x)?x:state.startX)-state.startX;const moved=state.moved&&Math.abs(dx)>=DRAG_THRESHOLD;this.releaseDragPointer(event,state);this.dragState=null;this.dragOffset=0;if(!moved)return;this.suppressClickUntil=Date.now()+400;const direction=dx<0?1:-1;this.goTo(this.activeIndex+(direction*this.slidesToScroll),true);},
		cancelDrag(event){const state=this.dragState;if(!state)return;this.releaseDragPointer(event,state);this.dragState=null;this.dragOffset=0;},
		stopAutoplay(){if(this.timer){window.clearInterval(this.timer);this.timer=null;}},
		startAutoplay(){this.stopAutoplay();if(!this.settings.autoplay||this.maxIndex<=0||this.interactionPaused||(this.settings.pauseOnHover&&this.hovered)||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;this.timer=window.setInterval(()=>{if(!this.isDragging)this.settings.direction==='right'?this.previous(false):this.next(false);},Math.max(100,Number(this.settings.autoplaySpeed)||5000));},
		async resolveImageRenditions(){const request=++this.renditionRequest;const source=Array.isArray(this.settings.images)?this.settings.images:[];const originals=source.map((image,index)=>({...image,id:image.id||`image-${index}`,url:this.safeUrl(image.url)})).filter(image=>image.url);this.resolvedImages=originals;this.clampIndex();this.startAutoplay();if(!originals.length||!this.customResolutionIsValid)return;const endpoint=String(window.PAGE_BUILDER_ELEMENTOR_V24_CONTEXT?.imageRenditionUrl||'');const size=String(this.settings.imageResolution||'thumbnail');const resolved=await Promise.all(originals.map(async(base)=>{if(!endpoint||!window.axios||size==='full')return base;try{const params={url:base.url,size};if(size==='custom'){params.width=this.settings.customImageWidth;params.height=this.settings.customImageHeight;}const response=await window.axios.get(endpoint,{params});return{...base,url:this.safeUrl(response.data?.url)||base.url};}catch(_){return base;}}));if(request===this.renditionRequest){this.resolvedImages=resolved.filter(image=>image.url);this.clampIndex();this.startAutoplay();}},
	},
};
</script>

<style scoped>
.pb-image-carousel{position:relative;width:100%;min-width:0;padding-inline:var(--pb-carousel-arrow-padding,0);outline:none}.pb-image-carousel__empty{min-height:150px;display:grid;place-items:center;align-content:center;gap:8px;background:#eef1f4;color:#98a2b3}.pb-image-carousel__empty i{font-size:28px}.pb-image-carousel__viewport{position:relative;overflow:hidden;cursor:grab;user-select:none;-webkit-user-select:none;touch-action:pan-y}.pb-image-carousel.is-dragging .pb-image-carousel__viewport{cursor:grabbing}.pb-image-carousel__track{display:flex;align-items:stretch;transition:transform var(--pb-carousel-transition,500ms) ease;will-change:transform}.pb-image-carousel__slide{margin:0;min-width:0}.pb-image-carousel__slide img{display:block;max-width:100%;margin:auto;user-select:none;-webkit-user-select:none;-webkit-user-drag:none}.pb-image-carousel__caption{padding-inline:4px}.pb-image-carousel__arrow{position:absolute;top:50%;z-index:2;display:grid;width:var(--pb-carousel-arrow-button-size,28px);height:var(--pb-carousel-arrow-button-size,28px);place-items:center;transform:translateY(-50%);padding:0;border:0;border-radius:var(--pb-carousel-arrow-radius,50%);background:var(--pb-carousel-arrow-background,rgba(255,255,255,.88));color:var(--pb-carousel-arrow-color,#69727d);font-size:var(--pb-carousel-arrow-icon-size,16px);line-height:1}.pb-image-carousel__arrow:hover,.pb-image-carousel__arrow:focus-visible{background:var(--pb-carousel-arrow-hover-background,var(--pb-carousel-arrow-background));color:var(--pb-carousel-arrow-hover-color,var(--pb-carousel-arrow-color))}.pb-image-carousel__arrow-svg{display:block;width:1em;height:1em;object-fit:contain}.pb-image-carousel__arrow:disabled{opacity:.35;cursor:not-allowed}.pb-image-carousel__arrow--previous{left:var(--pb-carousel-arrow-edge-offset,8px)}.pb-image-carousel__arrow--next{right:var(--pb-carousel-arrow-edge-offset,8px)}.pb-image-carousel__pagination{display:flex;justify-content:center;gap:var(--pb-carousel-dot-gap);padding:10px}.is-pagination-inside .pb-image-carousel__pagination{position:absolute;left:0;right:0;bottom:0;z-index:2}.pb-image-carousel__dot{width:var(--pb-carousel-dot-size);height:var(--pb-carousel-dot-size);padding:0;border:0;border-radius:50%;background:var(--pb-carousel-dot-color)}.pb-image-carousel__dot.is-active{background:var(--pb-carousel-dot-active)}.pb-image-carousel-lightbox{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;background:rgba(0,0,0,.85);padding:40px}.pb-image-carousel-lightbox img{max-width:90vw;max-height:85vh}.pb-image-carousel-lightbox button{position:absolute;top:16px;right:20px;border:0;background:transparent;color:#fff;font-size:36px}@media (prefers-reduced-motion: reduce){.pb-image-carousel__track{transition:none!important}}
</style>
