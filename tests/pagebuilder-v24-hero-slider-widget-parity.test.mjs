import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import * as Vue from 'vue';
import { renderToString } from '@vue/server-renderer';
import { compileStyle, parse } from '@vue/compiler-sfc';
import {
    readPageBuilderV24EditorStyles,
    readPageBuilderV24FrontendStyles,
} from './helpers/pagebuilder-v24-module-source.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => fs.existsSync(path.join(root, relative))
    ? fs.readFileSync(path.join(root, relative), 'utf8')
    : '';

const definition = read('resources/pagebuilder_elementor_v24/modules/widgets/pro/hero-slider/definition.js');
const settings = read('resources/pagebuilder_elementor_v24/modules/widgets/pro/hero-slider/Settings.vue');
const canvas = read('resources/pagebuilder_elementor_v24/modules/widgets/pro/hero-slider/Canvas.vue');
const blade = read('resources/pagebuilder_elementor_v24/modules/widgets/pro/hero-slider/frontend.blade.php');
const manifest = JSON.parse(read('resources/pagebuilder_elementor_v24/modules/widgets/pro/hero-slider/module.json'));
const runtime = read('resources/pagebuilder_elementor_v24/modules/widgets/pro/hero-slider/runtime.js');
const frontendCss = read('public/assets/css/pagebuilder/elementor/frontend_elementor.css');
const frontendV24Css = readPageBuilderV24FrontendStyles(root);
const editorCss = readPageBuilderV24EditorStyles(root);

assert.ok(definition, 'Hero Slider definition must exist');
assert.match(definition, /type:\s*['"]hero_slider['"]/);
assert.match(definition, /mediaType/);
assert.match(definition, /videoAutoplay/);
assert.match(definition, /videoDurationMode/);
assert.match(definition, /dailymotion/);

const registrations = [];
vm.runInNewContext(definition, {
    window: {
        PageBuilderElementorV24ComplexWidgetRuntime: {
            image_box: {
                defaults: () => ({
                    position: 'default',
                    horizontalOrientation: 'left',
                    verticalOrientation: 'top',
                    positionX: '0px',
                    positionY: '0px',
                    cssId: '',
                    cssClass: '',
                }),
            },
        },
        PageBuilderElementorV24Widgets: {
            advancedDefaults: () => ({
                position: 'default', horizontalOrientation: 'left', verticalOrientation: 'top',
                positionX: '0px', positionY: '0px', cssId: '', cssClass: '',
            }),
            normalizeAdvanced: (settings) => settings,
            register(definitionValue) {
                registrations.push(definitionValue);
            },
        },
    },
});
assert.equal(registrations.length, 1, 'Hero Slider must register exactly once');
const widget = registrations[0];
const defaults = widget.defaults();
assert.equal(widget.type, 'hero_slider');
assert.ok(Array.isArray(defaults.slides) && defaults.slides.length >= 2);
assert.equal(defaults.slides[0].mediaType, 'image');
assert.equal(defaults.slides[0].imageLayout, 'cover');
assert.equal(defaults.slides[0].videoAutoplay, 'inherit');
assert.equal(defaults.slides[0].videoMobileEnabled, false);
assert.equal(defaults.slides[0].videoUrlMobile, '');
assert.equal(defaults.slides[0].positioningMode, 'grouped');
assert.equal(defaults.slides[0].titleTag, 'h2');
assert.equal(defaults.slides[0].subtitleTag, 'p');
assert.deepEqual(Array.from(defaults.slides[0].contentOrder), ['title', 'subtitle', 'buttons']);
assert.equal(defaults.slides[0].styleOverride, false);
assert.equal(defaults.slides[0].groupAnchor, 'bottom-left');
assert.equal(defaults.slides[0].buttonDirection, 'row');
assert.equal(defaults.videoDurationMode, 'interval');
assert.equal(defaults.direction, 'horizontal');
assert.equal(defaults.paginationPositionHorizontal, 'bottom-center');
assert.equal(defaults.paginationPositionVertical, 'center-right');
assert.equal(defaults.paginationPlacementModeHorizontal, 'basic');
assert.equal(defaults.paginationPlacementModeVertical, 'basic');
assert.equal(defaults.paginationAlignmentHorizontal, 'center');
assert.equal(defaults.paginationAlignmentVertical, 'center');
assert.equal(defaults.paginationOffsetXHorizontal, '0px');
assert.equal(defaults.paginationOffsetYHorizontal, '0px');
assert.equal(defaults.paginationOffsetXVertical, '0px');
assert.equal(defaults.paginationOffsetYVertical, '0px');
assert.equal(defaults.position, 'default');
assert.equal(defaults.horizontalOrientation, 'left');
assert.equal(defaults.verticalOrientation, 'top');
assert.equal(defaults.positionX, '0px');
assert.equal(defaults.positionY, '0px');
assert.equal(defaults.buttonRadiusTop, '999px');
assert.equal(defaults.buttonRadiusRight, '999px');
assert.equal(defaults.buttonRadiusBottom, '999px');
assert.equal(defaults.buttonRadiusLeft, '999px');
assert.equal(defaults.buttonPaddingTop, '10px');
assert.equal(defaults.buttonPaddingRight, '18px');
assert.equal(defaults.buttonPaddingBottom, '10px');
assert.equal(defaults.buttonPaddingLeft, '18px');
assert.equal(defaults.fixedHeightTablet, '');
assert.equal(defaults.fixedHeightMobile, '');
assert.equal(defaults.titleFontSize, '52px');
assert.equal(defaults.subtitleFontSize, '22px');
assert.equal(defaults.contentGap, '12px');
assert.equal(defaults.modalVideoWidth, '75%');
assert.equal(defaults.previousArrowIcon, 'fas fa-chevron-left');
assert.equal(defaults.nextArrowIcon, 'fas fa-chevron-right');
assert.equal(defaults.arrowButtonSize, '38px');
assert.equal(defaults.arrowIconSize, '16px');
assert.equal(defaults.arrowPosition, 'inside');
assert.equal(defaults.arrowEdgeOffset, '16px');

const normalizedNode = widget.normalize({
    type: 'hero_slider',
    settings: {
        direction: 'diagonal',
        videoDurationMode: 'watch-video',
        autoplaySpeed: 999999,
        transitionSpeed: 999999,
        perMove: 0,
        position: 'floating',
        horizontalOrientation: 'diagonal',
        verticalOrientation: 'middle',
        arrowPosition: 'floating',
        arrowPositionTablet: 'outside',
        slides: [
            { id: 'image', mediaType: 'image', imageUrl: '/hero.webp', imageLayout: 'unsupported', imageLayoutTablet: 'natural', imageLayoutMobile: 'unsupported' },
            { id: 'youtube', mediaType: 'video', videoProvider: 'youtube', videoUrl: 'https://youtu.be/demo123' },
            { id: 'unknown', mediaType: 'video', videoProvider: 'unknown-provider', videoUrl: 'https://example.com/embed/demo' },
            { id: 'native', mediaType: 'video', videoProvider: 'self_hosted', videoUrl: '/desktop.mp4', videoMobileEnabled: true, videoUrlMobile: ' /mobile.mp4 ' },
            { id: 'native-off', mediaType: 'video', videoProvider: 'self_hosted', videoUrl: '/desktop.mp4', videoMobileEnabled: false, videoUrlMobile: '/mobile.mp4' },
        ],
    },
});
assert.equal(normalizedNode.settings.direction, 'horizontal', 'invalid direction must use horizontal fallback');
assert.equal(normalizedNode.settings.videoDurationMode, 'interval', 'invalid duration mode must use interval fallback');
assert.equal(normalizedNode.settings.slides[1].videoAutoplay, 'inherit');
assert.equal(normalizedNode.settings.slides[2].videoProvider, 'embed', 'unknown providers must use generic embed fallback');
assert.equal(normalizedNode.settings.slides[3].videoMobileEnabled, true);
assert.equal(normalizedNode.settings.slides[3].videoUrlMobile, '/mobile.mp4');
assert.equal(normalizedNode.settings.slides[4].videoMobileEnabled, false);
assert.equal(normalizedNode.settings.slides[4].videoUrlMobile, '/mobile.mp4', 'turning the mobile source off retains its configured URL');
assert.equal(normalizedNode.settings.slides[0].imageLayout, 'cover');
assert.equal(normalizedNode.settings.slides[0].imageLayoutTablet, 'natural');
assert.equal(normalizedNode.settings.slides[0].imageLayoutMobile, '');
assert.equal(normalizedNode.settings.slides.length, 5);
assert.equal(normalizedNode.settings.position, 'default', 'Advanced Position must default to shared Default');
assert.equal(normalizedNode.settings.horizontalOrientation, 'left');
assert.equal(normalizedNode.settings.verticalOrientation, 'top');
assert.equal(normalizedNode.settings.autoplaySpeed, 60000);
assert.equal(normalizedNode.settings.transitionSpeed, 10000);
assert.equal(normalizedNode.settings.perMove, 1);
assert.equal(normalizedNode.settings.arrowPosition, 'inside');
assert.equal(normalizedNode.settings.arrowPositionTablet, 'outside');

const normalizedHeroBannerSlide = widget.normalize({
    type: 'hero_slider',
    settings: {
        slides: [{
            id: 'hero-content',
            title: 'A title',
            positioningMode: 'independent',
            contentOrder: ['buttons', 'title'],
            buttons: [{
                text: 'Watch',
                actionType: 'video_popup',
                videoSource: 'vimeo',
                videoUrl: 'https://vimeo.com/123',
                cssClass: ' campaign-cta ',
                linkCustomAttributes: [{ key: 'aria-label', value: 'Watch video' }],
            }],
            styleOverride: true,
            slideTitleColor: '#123456',
        }],
    },
}).settings.slides[0];
assert.equal(normalizedHeroBannerSlide.positioningMode, 'independent');
assert.deepEqual(Array.from(normalizedHeroBannerSlide.contentOrder), ['buttons', 'title', 'subtitle']);
assert.equal(normalizedHeroBannerSlide.buttons[0].actionType, 'video_popup');
assert.equal(normalizedHeroBannerSlide.buttons[0].videoSource, 'vimeo');
assert.equal(normalizedHeroBannerSlide.buttons[0].cssClass, 'campaign-cta');
assert.equal(normalizedHeroBannerSlide.buttons[0].linkCustomAttributes[0].key, 'aria-label');
assert.equal(normalizedHeroBannerSlide.styleOverride, true);
assert.equal(normalizedHeroBannerSlide.slideTitleColor, '#123456');

const migratedPagination = widget.normalize({
    type: 'hero_slider',
    settings: {
        paginationPositionHorizontal: 'center',
        paginationPositionVertical: 'center',
    },
}).settings;
assert.equal(migratedPagination.paginationPlacementModeHorizontal, 'basic');
assert.equal(migratedPagination.paginationAlignmentHorizontal, 'center');
assert.equal(migratedPagination.paginationPlacementModeVertical, 'basic');
assert.equal(migratedPagination.paginationAlignmentVertical, 'center');
const preservedCustomPagination = widget.normalize({
    type: 'hero_slider',
    settings: { paginationPositionHorizontal: 'top-left', paginationOffsetXHorizontal: '-12px', paginationOffsetYHorizontalTablet: '8%' },
}).settings;
assert.equal(preservedCustomPagination.paginationPlacementModeHorizontal, 'custom');
assert.equal(preservedCustomPagination.paginationPositionHorizontal, 'top-left');
assert.equal(preservedCustomPagination.paginationOffsetXHorizontal, '-12px');
assert.equal(preservedCustomPagination.paginationOffsetYHorizontalTablet, '8%');

const migratedButtonDimensions = widget.normalize({
    type: 'hero_slider',
    settings: { buttonRadius: '12px', buttonPaddingX: '20px', buttonPaddingY: '8px' },
}).settings;
assert.deepEqual(
    [migratedButtonDimensions.buttonRadiusTop, migratedButtonDimensions.buttonRadiusRight, migratedButtonDimensions.buttonRadiusBottom, migratedButtonDimensions.buttonRadiusLeft],
    ['12px', '12px', '12px', '12px'],
    'legacy button radius must migrate to four corners',
);
assert.deepEqual(
    [migratedButtonDimensions.buttonPaddingTop, migratedButtonDimensions.buttonPaddingRight, migratedButtonDimensions.buttonPaddingBottom, migratedButtonDimensions.buttonPaddingLeft],
    ['8px', '20px', '8px', '20px'],
    'legacy horizontal and vertical padding must migrate to four edges',
);

assert.equal(manifest.type, 'hero_slider');
assert.equal(manifest.label, 'Hero Slider');
assert.equal(manifest.icon, 'fas fa-photo-video');
assert.equal(manifest.category, 'pro');
assert.equal(manifest.assets.runtime, 'runtime.js');

for (const marker of [
  'Slides', 'Add Slide', 'Media Type', 'Image Layout', 'Natural Image Ratio', 'Video Provider', 'Video URL', 'Poster Image',
  'Content Behavior', 'Grouped', 'Independent', 'Content Order', 'Responsive Position', 'Button Group Layout',
  'Button Items', 'Action Type', 'Video Popup', 'Image Popup', 'Override Slide Style',
  'Global Video Autoplay', 'Video Duration Mode', 'Video Autoplay Fallback',
  'Horizontal', 'Vertical', 'Navigation', 'Arrows and Dots', 'Arrows Only', 'Dots Only', 'Horizontal Slider Position', 'Vertical Slider Position', 'Custom Placement', 'Horizontal Offset', 'Vertical Offset',
  'Previous Arrow Icon', 'Next Arrow Icon', 'Icon Library', 'Upload SVG', 'Arrow Buttons', 'Edge Offset',
  'Slides per move', 'Rewind at end', 'Lazy-load media', 'Adaptive Height', 'Fixed Height', 'Minimum Height', 'Button Padding',
  "editor.settingsTab==='content'", "editor.settingsTab==='style'", "editor.settingsTab==='advanced'",
]) {
    assert.ok(settings.includes(marker), `Hero Slider settings must include ${marker}`);
}
assert.match(settings, /class="pb-input coloris pb-coloris-input"/);
assert.doesNotMatch(settings, /<input type="color"/);
assert.match(settings, /const SizeControl\s*=/);
assert.match(settings, /const ScalarControl\s*=/);
assert.match(settings, /const ResponsiveChoice\s*=/);
assert.match(settings, /const SidesControl\s*=/);
assert.match(settings, /const PaginationPlacementControl\s*=/);
assert.match(settings, /const IconPicker\s*=/);
assert.match(settings, /@click="setAnchor\(anchor\)"/);
assert.match(settings, /setAnchor\(anchor\)[\s\S]{0,500}Anchor[\s\S]{0,500}X[\s\S]{0,500}Y/);
assert.match(settings, /editor\.openImageCarouselArrowIconLibrary/);
assert.match(settings, /editor\.chooseImageCarouselArrowSvg/);
assert.match(settings, /<responsive-select[^>]*label="Position"[^>]*arrowPosition/);
assert.match(settings, /<size-control[^>]*label="Edge Offset"[^>]*arrowEdgeOffset/);
assert.match(settings, /pb-image-carousel-icon-picker/);
assert.doesNotMatch(settings, /pb-hero-slider-icon-picker/);
assert.match(settings, /<responsive-choice[^>]*label="Direction"/);
assert.doesNotMatch(settings, /<DeviceTabs/);
assert.doesNotMatch(settings, /const DeviceTabs\s*=/);
assert.match(settings, /<sides-control[^>]*label="Button Radius"[^>]*kind="corners"/);
assert.match(settings, /<sides-control[^>]*label="Button Padding"/);
assert.doesNotMatch(settings, /<size-control label="(?:Button Radius|Horizontal Padding|Vertical Padding)"/);
assert.match(settings, /<size-control[^>]*label="Fixed Height"/);
assert.match(settings, /<size-control[^>]*label="Minimum Height"/);
assert.match(settings, /<scalar-control[^>]*label="Interval \(ms\)"/);
assert.match(settings, /<scalar-control[^>]*label="Transition Speed"/);
assert.match(settings, /<scalar-control[^>]*label="Slides per move"/);
assert.match(settings, /allowed-units/);
assert.match(settings, /pb-hero-slider-timing-controls/);
assert.match(settings, /Unsupported provider or SDK errors use the slider interval/);
assert.doesNotMatch(settings, /Video Autoplay Fallback<\/label><select/);
assert.doesNotMatch(settings, /v-model="settings\.fixedHeight"/);
assert.doesNotMatch(settings, /v-model="settings\.autoplaySpeed"/);
assert.doesNotMatch(settings, /v-model="settings\.transitionSpeed"/);
assert.doesNotMatch(settings, /v-model="settings\.perMove"/);
assert.match(settings, /aria-label.*Choose/);
assert.match(settings, /MediaField label="Tablet Image URL"[^>]*has-picker/);
assert.match(settings, /MediaField label="Mobile Image URL"[^>]*has-picker/);
assert.match(settings, /editor\.linkControl/);
assert.match(settings, /editor\.chooseMedia\(button,'imageUrl'/);
assert.match(settings, /editor\.chooseMedia\(button,'videoUrl'/);
assert.match(settings, /editor\.sizeControlDisplayValue/);
assert.match(settings, /editor\.setSizeControlUnit/);
assert.match(settings, /paginationPosition['"]?\s*\+\s*axis/);
assert.match(settings, />Navigation<\/label><select[^>]*v-model="navigationMode"/);
assert.match(settings, /v-if="settings\.pagination"/);
assert.match(settings, /paginationOffsetX['"]?\s*\+\s*axis/);
assert.match(settings, /paginationOffsetY['"]?\s*\+\s*axis/);
assert.match(settings, /pb-hero-slider-pagination-settings--stacked/);
assert.doesNotMatch(settings, /pb-hero-slider-grid pb-hero-slider-pagination-settings/);
assert.match(settings, /v-model="button\.cssClass"/);
assert.match(settings, /pb-hero-slider-behavior-note/);

const settingsDescriptor = parse(settings, { filename: 'HeroSliderSettings.vue' }).descriptor;
const settingsModuleSource = settingsDescriptor.script.content.replace('export default {', 'export { IconPicker, OffsetControl, PositionEditor, PaginationPlacementControl };\nexport default {');
const settingsModule = await import(`data:text/javascript;base64,${Buffer.from(settingsModuleSource).toString('base64')}`);
assert.equal(settingsModule.PaginationPlacementControl.components.OffsetControl, settingsModule.OffsetControl,
    'Custom pagination offsets must render through the signed responsive offset control');
assert.equal(settingsModule.OffsetControl.methods.value.call({ raw: () => '-12px', min: -200, max: 200 }), -12,
    'Pagination offsets must preserve negative values so users can move in every direction');
const navigationSettings = { arrows: true, pagination: false };
const navigationContext = { settings: navigationSettings };
const navigationMode = settingsModule.default.computed.navigationMode;
assert.equal(navigationMode.get.call(navigationContext), 'arrows');
navigationMode.set.call(navigationContext, 'dots');
assert.deepEqual(navigationSettings, { arrows: false, pagination: true }, 'Navigation selector must preserve the legacy arrows/pagination contract');
navigationMode.set.call(navigationContext, 'none');
assert.deepEqual(navigationSettings, { arrows: false, pagination: false });
assert.match(settingsModule.IconPicker.template, /pb-image-carousel-icon-picker/);
assert.doesNotMatch(settingsModule.IconPicker.template, /<span>(?:Default|Font Awesome|Upload SVG)<\/span>/);
const anchorSlide = {};
const anchorContext = {
    currentDevice: 'tablet', target: 'group', slide: anchorSlide,
    suffix() { return settingsModule.PositionEditor.methods.suffix.call(this); },
    key(base) { return settingsModule.PositionEditor.methods.key.call(this, base); },
    set(base, value) { return settingsModule.PositionEditor.methods.set.call(this, base, value); },
};
settingsModule.PositionEditor.methods.setAnchor.call(anchorContext, 'center');
assert.deepEqual(anchorSlide, { groupAnchorTablet: 'center', groupXTablet: '50%', groupYTablet: '50%', groupWidthTablet: '70%', groupAlignTablet: 'center' }, 'Center anchor preset must update Anchor, X, Y, Content Width, and Alignment for the active responsive device');
settingsModule.PositionEditor.methods.setAnchor.call(anchorContext, 'top-left');
assert.equal(anchorSlide.groupWidthTablet, '50%', 'Left and right anchor columns must use a compact Content Width preset');
assert.equal(anchorSlide.groupAlignTablet, 'left', 'Left anchor columns must align content left');
settingsModule.PositionEditor.methods.setAnchor.call(anchorContext, 'bottom-right');
assert.equal(anchorSlide.groupAlignTablet, 'right', 'Right anchor columns must align content right');
assert.match(canvas, /data-hero-slider/);
assert.match(canvas, /data-hero-slide/);
assert.match(canvas, /videoProvider/);
assert.match(canvas, /responsiveValue\(/);
assert.match(canvas, /paginationPosition\(/);
assert.match(canvas, /paginationStyle\(/);
assert.match(canvas, /positioningMode/);
assert.match(canvas, /positionStyle\(/);
assert.match(canvas, /buttonLayoutStyle\(/);
assert.match(canvas, /openMediaLightbox/);
assert.match(canvas, /slideStyle\(/);
assert.match(canvas, /data-position/);
assert.match(canvas, /--hero-slider-button-padding/);
assert.match(canvas, /responsiveBox\('buttonPadding'/);
assert.match(canvas, /responsiveBox\('buttonRadius'/);
assert.match(canvas, /responsiveValue\('fixedHeight'/);
assert.match(canvas, /arrowIconClass\('previous'\)/);
assert.match(canvas, /arrowIconClass\('next'\)/);
assert.match(canvas, /--hero-slider-arrow-button-size/);
assert.match(canvas, /arrowPlacement/);
assert.match(canvas, /--hero-slider-arrow-edge-position/);
assert.match(canvas, /--hero-slider-arrow-overflow/);
assert.match(canvas, /is-natural-image/);
assert.match(canvas, /imageLayout\(slide\)/);
assert.match(canvas, /\.pb-hero-slider\.pb-hero-slider\{overflow:var\(--hero-slider-arrow-overflow/);

const canvasDescriptor = parse(canvas, { filename: 'HeroSliderCanvas.vue' }).descriptor;
const primaryCanvasStyle = canvasDescriptor.styles.find((style) => style.scoped && style.content.includes('.pb-hero-slider__pagination'));
assert.match(primaryCanvasStyle.content, /\.pb-hero-slider__pagination\.pb-hero-slider__pagination\[data-orientation="vertical"\]\{inset:auto;transform:none;flex-direction:column\}/,
    'The loaded scoped Canvas style must reset the legacy vertical right inset before exact custom placement is applied');
assert.match(primaryCanvasStyle.content, /\.pb-hero-slider__pagination\.pb-hero-slider__pagination\[data-position="center"\]\{top:calc\(50% \+ var\(--hero-slider-pagination-offset-y\)\);left:calc\(50% \+ var\(--hero-slider-pagination-offset-x\)\);transform:translate\(-50%,-50%\)\}/,
    'The loaded scoped Canvas style must own the exact center geometry');
const canvasModuleSource = canvasDescriptor.script.content.replace('export default {', 'export { HeroButtons };\nexport default {');
const canvasModule = await import(`data:text/javascript;base64,${Buffer.from(canvasModuleSource).toString('base64')}`);
const canvasMethods = canvasModule.default.methods;
const buttonStyleBlock = canvasDescriptor.styles.find((style) => style.scoped && style.content.includes('.pb-hero-slider__button'));
const compiledButtonStyle = compileStyle({ source: buttonStyleBlock.content, filename: 'HeroSliderCanvas.vue', id: 'data-v-hero-slider-canvas', scoped: true });
assert.deepEqual(compiledButtonStyle.errors, []);
assert.match(compiledButtonStyle.code, /\[data-v-hero-slider-canvas\] \.pb-hero-slider__button/,
    'Scoped Hero Slider CSS must cross the HeroButtons child-component boundary');
assert.doesNotMatch(compiledButtonStyle.code, /\.pb-hero-slider__button\[data-v-hero-slider-canvas\]/);
const customButtonHtml = await renderToString(Vue.createSSRApp(canvasModule.HeroButtons, {
    buttons: [{ id: 'custom-button', text: 'Custom', actionType: 'link', linkUrl: '/custom', cssClass: '.campaign-cta promo--primary bad/class' }],
    layoutStyle: {},
    modalSettings: {},
}));
assert.match(customButtonHtml, /class="pb-hero-slider__button campaign-cta promo--primary badclass"/,
    'Canvas buttons must render sanitized per-button CSS classes');
const responsiveImageContext = {
    responsiveDevice: 'tablet',
    safeMedia(value) { return canvasMethods.safeMedia.call(this, value); },
    slideResponsiveValue(slide, base, fallback = '') { return canvasMethods.slideResponsiveValue.call(this, slide, base, fallback); },
};
assert.equal(
    canvasMethods.imageUrl.call(responsiveImageContext, { imageUrl: '', imageUrlTablet: '/hero-tablet.webp', imageUrlMobile: '/hero-mobile.webp' }),
    '/hero-tablet.webp',
    'Tablet canvas must render its responsive image even when the desktop Image URL is empty',
);
responsiveImageContext.responsiveDevice = 'mobile';
assert.equal(
    canvasMethods.imageUrl.call(responsiveImageContext, { imageUrl: '', imageUrlTablet: '/hero-tablet.webp', imageUrlMobile: '/hero-mobile.webp' }),
    '/hero-mobile.webp',
    'Mobile canvas must prefer its responsive image even when the desktop Image URL is empty',
);
responsiveImageContext.responsiveDevice = 'tablet';
assert.equal(
    canvasMethods.imageLayout.call(responsiveImageContext, { imageLayout: 'cover', imageLayoutTablet: 'natural', imageLayoutMobile: '' }),
    'natural',
    'Tablet canvas must honor its Natural Image layout override',
);
const canvasNavigation = {
    activeIndex: 0,
    slides: Array.from({ length: 5 }, (_, index) => ({ id: `slide-${index}` })),
    settings: { loop: false, rewind: true, perMove: 2 },
    moveStep() { return canvasMethods.moveStep.call(this); },
    goTo(index) { return canvasMethods.goTo.call(this, index); },
};
canvasMethods.next.call(canvasNavigation);
assert.equal(canvasNavigation.activeIndex, 2, 'Canvas next must honor perMove');
canvasNavigation.activeIndex = 4;
canvasMethods.next.call(canvasNavigation);
assert.equal(canvasNavigation.activeIndex, 0, 'Canvas next must honor rewind at the end');
canvasNavigation.activeIndex = 0;
canvasMethods.previous.call(canvasNavigation);
assert.equal(canvasNavigation.activeIndex, 4, 'Canvas previous must honor rewind at the start');

assert.match(blade, /data-hero-slider/);
assert.match(blade, /data-hero-slider-config/);
assert.match(blade, /data-hero-slide/);
assert.match(blade, /data-hero-video/);
assert.match(blade, /paginationPositionHorizontal/);
assert.match(blade, /paginationPositionVertical/);
assert.match(blade, /data-position=/);
assert.match(blade, /is-grouped|is-independent/);
assert.match(blade, /data-hero-media/);
assert.match(blade, /slideTitleColor/);
assert.match(blade, /buttonDirection/);
assert.match(blade, /\$responsiveBox\('buttonPadding'/);
assert.match(blade, /\$responsiveBox\('buttonRadius'/);
assert.match(blade, /fixedHeightTablet/);
assert.match(blade, /previousArrowIcon/);
assert.match(blade, /nextArrowIcon/);
assert.match(blade, /sanitizeSvg/);
assert.match(blade, /arrowPlacement/);
assert.match(blade, /--hero-slider-arrow-edge-position/);
assert.match(blade, /--hero-slider-arrow-overflow/);
assert.match(blade, /youtube-nocookie\.com/);
assert.match(blade, /player\.vimeo\.com\/video/);
assert.match(blade, /dailymotion\.com\/embed\/video/);
assert.match(blade, /playsinline/);
assert.match(blade, /adaptive/);
assert.match(blade, /data-hero-image-layout/);
assert.match(blade, /imageLayout/);

assert.match(runtime, /function initHeroSlider\(/);
assert.match(runtime, /function loadHeroSliderScript\(/);
assert.match(runtime, /YouTube IFrame API|youtube\.com\/iframe_api/);
assert.match(runtime, /player\.vimeo\.com\/api\/player\.js/);
assert.match(runtime, /Dailymotion Web SDK|dailymotionSdkUrl|PLAYER_END/);
assert.match(runtime, /data-hero-video-control/);
assert.match(runtime, /currentTime/);
assert.match(runtime, /videoDurationMode/);
assert.match(runtime, /ArrowUp|ArrowDown/);
assert.match(runtime, /paginationPositionHorizontal/);
assert.match(runtime, /paginationPlacementModeHorizontal/);
assert.match(runtime, /paginationAlignmentHorizontal/);
assert.match(runtime, /paginationOffset['"]?\s*\+\s*coordinate\s*\+\s*axis/);
assert.match(runtime, /--hero-slider-pagination-offset-x/);
assert.match(runtime, /data-hero-media/);
assert.match(runtime, /data-position/);
assert.match(runtime, /data-hero-slider/);
assert.match(runtime, /initHeroSlider/);
assert.match(runtime, /data-hero-image-layout/);
assert.match(runtime, /PageBuilderElementorV24ModuleRuntimes\s*\|\|=/);
assert.match(runtime, /runtimes\["hero_slider"\]\s*=\s*Object\.freeze\(\{\s*init,\s*initHeroSlider\s*\}\)/);

assert.match(frontendCss, /\.pb-hero-slider/);
assert.match(frontendCss, /\.pb-hero-slider\[data-direction="vertical"\]/);
assert.match(frontendCss, /\.pb-hero-slider__pagination\[data-orientation="horizontal"\]\[data-position="bottom-center"\]/);
assert.match(frontendCss, /\.pb-hero-slider__pagination\[data-orientation="vertical"\]\[data-position="center-right"\]/);
assert.match(frontendCss, /\.pb-hero-slider__pagination\[data-orientation="vertical"\]\{inset:auto;transform:none;flex-direction:column\}/);
assert.match(frontendCss, /--hero-slider-pagination-offset-x/);
assert.match(frontendCss, /calc\(50% \+ var\(--hero-slider-pagination-offset-x/);
assert.match(frontendCss, /padding:var\(--hero-slider-button-padding/);
assert.match(frontendCss, /--hero-slider-arrow-button-size/);
assert.match(frontendCss, /--hero-slider-arrow-icon-size/);
assert.match(frontendCss, /--hero-slider-arrow-edge-position/);
assert.match(frontendCss, /--hero-slider-arrow-overflow/);
assert.match(frontendCss, /prefers-reduced-motion/);
assert.match(frontendV24Css, /\.pb-hero-slider/);
assert.match(editorCss, /\.pb-node\.pb-node-hero_slider \[data-pb-interactive="true"\]/);
assert.match(editorCss, /\.side-panel\.pb-panel\.left \.v24-properties-section \.pb-widget-settings\.pb-hero-slider-settings/);
assert.match(editorCss, /\.pb-hero-slider-settings \.pb-media-field\.has-action\s*\{[\s\S]*?display:\s*flex/);
assert.match(editorCss, /\.pb-hero-slider-settings \.pb-media-field\.has-action > \.pb-input/);
assert.match(editorCss, /\.pb-hero-slider-settings \.pb-media-field\.has-action > button/);
assert.doesNotMatch(editorCss, /\.pb-hero-slider-settings \.pb-hero-devices/);
assert.match(editorCss, /\.pb-hero-slider-settings \.pb-widget-advanced-controls \.pb-value-with-unit/);
assert.match(editorCss, /\.pb-hero-slider-slide__title[\s\S]*gap:\s*3px/);
assert.match(editorCss, /\.pb-hero-slider-slide__title > strong\s*\{[^}]*font-size:\s*11px/);
assert.match(editorCss, /\.pb-hero-slider-arrow-icon-settings\s*\{[^}]*margin:\s*17px 0/);
assert.match(editorCss, /\.pb-hero-slider-position-control/);
assert.match(editorCss, /\.pb-hero-slider-pagination-anchor/);
assert.match(editorCss, /\.pb-hero-slider-settings[\s\S]*\.pb-seg-btn[\s\S]*gap:\s*3px/);
assert.match(editorCss, /\.pb-hero-slider-settings \.pb-control-device-item[\s\S]*gap:\s*3px/);
assert.match(editorCss, /\.pb-hero-slider-settings \.pb-hero-slider-pagination-settings--stacked/);
assert.match(editorCss, /\.pb-hero-slider-settings \.pb-hero-slider-sides-control/);
assert.match(editorCss, /\.pb-hero-slider-settings \.pb-range-value-row/);
assert.match(editorCss, /\.pb-hero-slider-add-button[\s\S]*font-size:\s*10px/);

console.log('pagebuilder v2.4 hero slider widget parity test passed');
