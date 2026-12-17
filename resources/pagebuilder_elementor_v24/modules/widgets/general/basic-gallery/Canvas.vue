<template>
	<div class="pb-basic-gallery" :style="rootStyle">
		<div v-if="!resolvedImages.length" class="pb-basic-gallery__empty"><i class="fas fa-th"></i><span>Add images to your gallery</span></div>
		<div v-else class="pb-basic-gallery__grid" :style="gridStyle">
			<figure v-for="(image, index) in resolvedImages" :key="image.id" class="pb-basic-gallery__item">
				<button
					v-if="usesLightbox"
					type="button"
					class="pb-basic-gallery__open"
					:aria-label="'Open image: ' + (image.alt || image.title || (index + 1))"
					data-pb-interactive="true"
					@pointerdown.stop
					@mousedown.stop
					@touchstart.stop
					@click.stop="openLightbox(image, index, $event.currentTarget)"
				><img :src="image.url" :alt="image.alt || ''" :style="imageStyle" draggable="false"></button>
				<a v-else-if="linkFor(image)" :href="linkFor(image)" @click.prevent><img :src="image.url" :alt="image.alt || ''" :style="imageStyle"></a>
				<img v-else :src="image.url" :alt="image.alt || ''" :style="imageStyle">
				<figcaption v-if="captionFor(image)" class="pb-basic-gallery__caption" :style="captionStyle">{{ captionFor(image) }}</figcaption>
			</figure>
		</div>
	</div>
</template>

<script>
const BORDER_TYPES=['solid','double','dotted','dashed','groove'];
const GAP_PRESETS={default:'10px',no_gap:'0px',narrow:'5px',extended:'15px',wide:'20px'};
export default {
	name: 'GeneralBasicGallery',
	props:{item:{type:Object,required:true},responsiveDevice:{type:String,default:'desktop'}},
	data(){return{renditionImages:[],renditionRequest:0,closeLightbox:null};},
	computed:{
		settings(){return this.item.settings||{};},
		customResolutionIsValid(){if(String(this.settings.imageResolution||'thumbnail')!=='custom')return true;return[this.settings.customImageWidth,this.settings.customImageHeight].every(value=>{const dimension=Number(value);return Number.isInteger(dimension)&&dimension>=1&&dimension<=4096;});},
		resolvedColumns(){const value=Number(this.responsiveValue('columns','4'));return Math.max(1,Math.min(10,Number.isFinite(value)?value:4));},
		resolvedImages(){const source=this.renditionImages.length?this.renditionImages:(Array.isArray(this.settings.images)?this.settings.images:[]);const images=source.map((image,index)=>({...image,id:image.id||`gallery-image-${index}`,url:this.safeUrl(image.url)})).filter(image=>image.url);return this.settings.orderBy==='random'?[...images].sort((a,b)=>this.stableKey(a).localeCompare(this.stableKey(b))):images;},
		usesLightbox(){return this.settings.linkType==='media'&&this.settings.lightbox!=='no';},
		rootStyle(){return{'--pb-basic-gallery-columns':this.resolvedColumns,'--pb-basic-gallery-gap':this.resolvedGap};},
		resolvedGap(){return this.settings.gapMode==='custom'?this.cssSize(this.responsiveValue('gap','10px'),'10px'):(GAP_PRESETS[this.settings.gapMode]||GAP_PRESETS.default);},
		gridStyle(){return{gridTemplateColumns:`repeat(${this.resolvedColumns}, minmax(0, 1fr))`,gap:this.resolvedGap};},
		imageStyle(){const type=BORDER_TYPES.includes(this.settings.imageBorderType)?this.settings.imageBorderType:'none';return{...this.resolutionPreviewStyle(),borderStyle:type,borderTopWidth:type==='none'?'0':this.cssSize(this.settings.imageBorderWidthTop,'0px'),borderRightWidth:type==='none'?'0':this.cssSize(this.settings.imageBorderWidthRight,'0px'),borderBottomWidth:type==='none'?'0':this.cssSize(this.settings.imageBorderWidthBottom,'0px'),borderLeftWidth:type==='none'?'0':this.cssSize(this.settings.imageBorderWidthLeft,'0px'),borderColor:this.safeColor(this.settings.imageBorderColor,'transparent'),borderRadius:['Top','Right','Bottom','Left'].map(side=>this.cssSize(this.responsiveValue(`imageBorderRadius${side}`,'0px'),'0px')).join(' ')};},
		captionStyle(){return{color:this.safeColor(this.settings.captionColor,'inherit'),textAlign:this.responsiveValue('captionAlignment','center'),fontFamily:String(this.settings.captionFontFamily||'inherit'),fontSize:this.cssSize(this.responsiveValue('captionFontSize','16px'),'16px'),fontWeight:String(this.settings.captionFontWeight||'400'),lineHeight:this.cssSize(this.responsiveValue('captionLineHeight','1.5em'),'1.5em'),letterSpacing:this.cssSize(this.responsiveValue('captionLetterSpacing','0px'),'0px'),wordSpacing:this.cssSize(this.responsiveValue('captionWordSpacing','0px'),'0px'),textTransform:this.settings.captionTextTransform||'none',fontStyle:this.settings.captionFontStyle||'normal',textDecoration:this.settings.captionTextDecoration||'none',textShadow:String(this.settings.captionTextShadow||'none'),marginTop:this.cssSize(this.responsiveValue('captionSpacing','8px'),'8px')};},
	},
	watch:{'settings.images':{deep:true,immediate:true,handler(){this.scheduleImageRenditions();}},'settings.imageResolution'(){this.scheduleImageRenditions();},'settings.customImageWidth'(){this.scheduleImageRenditions();},'settings.customImageHeight'(){this.scheduleImageRenditions();}},
	beforeUnmount() { this.closeLightbox?.(); },
	methods:{
		openLightbox(image, index, trigger) {
			this.closeLightbox?.();
			this.closeLightbox = window.PageBuilderElementorV24Runtime?.openMediaLightbox(image.url, 'image', image.alt || image.title, {
				images: this.resolvedImages,
				imageIndex: index,
				trigger,
			});
		},
		responsiveValue(base,fallback=''){const device=['tablet','mobile'].includes(this.responsiveDevice)?this.responsiveDevice:'desktop';const keys=device==='mobile'?[base+'Mobile',base+'Tablet',base]:device==='tablet'?[base+'Tablet',base]:[base];for(const key of keys){const value=this.settings[key];if(value!==''&&value!==null&&value!==undefined)return value;}return fallback;},
		safeUrl(value){const url=String(value||'').trim();return /^(https?:\/\/|\/|#)/i.test(url)&&!url.startsWith('//')?url:'';},
		safeColor(value,fallback){const raw=String(value||'').trim();return raw&&/^[#a-z0-9(),.%\s-]+$/i.test(raw)?raw:fallback;},
		cssSize(value,fallback='0px'){const raw=String(value??'').trim();return /^-?\d+(?:\.\d+)?(?:px|%|em|rem|vw|vh)?$/i.test(raw)?raw:fallback;},
		resolutionPreviewStyle(){const size=String(this.settings.imageResolution||'thumbnail');if(size==='custom'){if(!this.customResolutionIsValid)return{width:'auto',height:'auto',objectFit:'contain'};return{width:`${Number(this.settings.customImageWidth)}px`,height:`${Number(this.settings.customImageHeight)}px`,objectFit:'cover'};}const widths={thumbnail:150,medium:300,medium_large:768,large:1024,'1536x1536':1536,'2048x2048':2048};const width=widths[size];return Number.isFinite(width)?{width:`${width}px`,height:'auto',objectFit:'contain'}:{width:'auto',height:'auto',objectFit:'contain'};},
		stableKey(image){return String(image.id||image.url||'').split('').reduce((hash,char)=>((hash<<5)-hash)+char.charCodeAt(0),0).toString().padStart(12,'0');},
		captionFor(image){return this.settings.captionType==='caption'?String(image.caption||''):'';},
		linkFor(image){if(this.settings.linkType==='media')return this.safeUrl(image.url);if(this.settings.linkType==='attachment')return this.safeUrl(image.attachmentUrl||image.url);return '';},
		originalImages(){const source=Array.isArray(this.settings.images)?this.settings.images:[];return source.map((image,index)=>({...image,id:image.id||'gallery-image-'+index,url:this.safeUrl(image.url)})).filter(image=>image.url);},
		scheduleImageRenditions(){const request=++this.renditionRequest;if(!this.customResolutionIsValid){this.renditionImages=this.originalImages();return Promise.resolve();}return this.resolveImageRenditions(request);},
		async resolveImageRenditions(request=this.renditionRequest){const originals=this.originalImages();this.renditionImages=originals;if(!originals.length||!this.customResolutionIsValid)return;const endpoint=String(window.PAGE_BUILDER_ELEMENTOR_V24_CONTEXT?.imageRenditionUrl||'');const size=String(this.settings.imageResolution||'thumbnail');const resolved=await Promise.all(originals.map(async(base)=>{if(!endpoint||!window.axios||size==='full')return base;try{const params={url:base.url,size};if(size==='custom'){params.width=this.settings.customImageWidth;params.height=this.settings.customImageHeight;}const response=await window.axios.get(endpoint,{params});return{...base,url:this.safeUrl(response.data?.url)||base.url};}catch(_){return base;}}));if(request===this.renditionRequest)this.renditionImages=resolved;},
	},
};
</script>

<style scoped>
.pb-basic-gallery__open {
	display: block;
	width: 100%;
	pointer-events: auto;
	padding: 0;
	border: 0;
	background: transparent;
	cursor: zoom-in;
}
.pb-basic-gallery{width:100%;min-width:0}.pb-basic-gallery__grid{display:grid;grid-template-columns:repeat(var(--pb-basic-gallery-columns,4),minmax(0,1fr));gap:var(--pb-basic-gallery-gap,10px)}.pb-basic-gallery__item{min-width:0;margin:0}.pb-basic-gallery__item a{display:block}.pb-basic-gallery__item img{display:block;width:auto;height:auto;max-width:100%;margin-inline:auto}.pb-basic-gallery__caption{overflow-wrap:anywhere}.pb-basic-gallery__empty{min-height:150px;display:grid;place-items:center;align-content:center;gap:8px;background:#eef1f4;color:#98a2b3}.pb-basic-gallery__empty i{font-size:28px}
</style>
