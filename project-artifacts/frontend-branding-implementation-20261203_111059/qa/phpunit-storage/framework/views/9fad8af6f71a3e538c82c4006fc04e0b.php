<section id="headerNavigationMenuPanel" class="inspector-tab-panel" data-inspector-panel="menu" role="tabpanel" aria-labelledby="headerNavigationMenuTab" hidden>
    <h2 class="menu-inspector-heading">Dropdown settings</h2>
    <label class="menu-field" for="menuParent">
        <span class="form-label">Parent menu</span>
        <select id="menuParent" class="form-select form-select-sm" disabled></select>
    </label>
    <div class="menu-parent-tools">
        <span id="menuSubmenuCount" class="menu-muted" role="status"></span>
        <button type="button" id="menuPreviewToggle" class="menu-preview-toggle" aria-pressed="false" disabled>
            <i class="far fa-eye" aria-hidden="true"></i> <span>Open in preview</span>
        </button>
    </div>

    <p id="menuCatalogStatus" class="menu-setting-note" role="status" hidden></p>
    <button type="button" id="menuCatalogRetry" class="menu-text-button" hidden>Retry loading menus</button>
    <fieldset id="menuDropdownType" class="menu-type" disabled>
        <legend>Dropdown Type</legend>
        <div class="menu-segments">
            <label><input type="radio" name="menu-dropdown-type" data-menu-field="dropdown_type" value="none"><span>None</span></label>
            <label><input type="radio" name="menu-dropdown-type" data-menu-field="dropdown_type" value="bootstrap"><span>Bootstrap 5</span></label>
            <label><input type="radio" name="menu-dropdown-type" data-menu-field="dropdown_type" value="mega"><span>Mega Menu</span></label>
        </div>
    </fieldset>
    <p id="menuEmpty" class="menu-setting-note" hidden></p>

    <div id="menuSettings" hidden>
        <fieldset id="menuBootstrapModel" hidden>
            <legend>Dropdown model</legend>
            <div class="menu-layout-options menu-model-options">
                <?php $__currentLoopData = \App\Support\FrontendMenuDropdownConfigNormalizer::BOOTSTRAP_MODELS; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $model => $label): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                    <label>
                        <input type="radio" name="menu-bootstrap-model" data-menu-field="bootstrap_model" value="<?php echo e($model); ?>">
                        <span class="menu-model-option">
                            <span class="menu-model-sample" data-model="<?php echo e($model); ?>" aria-hidden="true"><i></i><i></i><i></i></span>
                            <?php echo e($label); ?>

                        </span>
                    </label>
                <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
            </div>
        </fieldset>
        <details class="menu-setting-group" open>
            <summary>Appearance &amp; Indicator</summary>
            <div class="menu-group-fields">
                <label class="menu-check form-check form-switch">
                    <input type="checkbox" class="form-check-input" role="switch" data-menu-field="show_arrow">
                    <span class="form-check-label">Show arrow pointer</span>
                </label>
                <div class="inspector-inline-setting menu-number-field">
                    <label class="form-label" for="menuMarginTop">Margin to menu</label>
                    <div class="unit-control">
                        <div class="number-stepper">
                            <button type="button" class="stepper-btn" data-stepper-delta="-1" aria-label="Decrease margin to menu"><i class="fas fa-minus" aria-hidden="true"></i></button>
                            <input id="menuMarginTop" class="form-control form-control-sm" type="number" min="0" max="80" step="1" inputmode="numeric" data-menu-field="margin_top">
                            <button type="button" class="stepper-btn" data-stepper-delta="1" aria-label="Increase margin to menu"><i class="fas fa-plus" aria-hidden="true"></i></button>
                        </div>
                        <select class="form-select form-select-sm sticky-offset-unit menu-pixel-unit" data-menu-unit="margin_top" aria-label="Margin to menu unit">
                            <option value="px">px</option>
                            <option value="em">em</option>
                            <option value="rem">rem</option>
                            <option value="pt">pt</option>
                        </select>
                    </div>
                </div>
                <div class="inspector-inline-setting menu-number-field">
                    <label class="form-label" for="menuArrowSize">Arrow size</label>
                    <div class="unit-control">
                        <div class="number-stepper">
                            <button type="button" class="stepper-btn" data-stepper-delta="-1" aria-label="Decrease arrow size"><i class="fas fa-minus" aria-hidden="true"></i></button>
                            <input id="menuArrowSize" class="form-control form-control-sm" type="number" min="0" max="32" step="1" inputmode="numeric" data-menu-field="arrow_size">
                            <button type="button" class="stepper-btn" data-stepper-delta="1" aria-label="Increase arrow size"><i class="fas fa-plus" aria-hidden="true"></i></button>
                        </div>
                        <select class="form-select form-select-sm sticky-offset-unit menu-pixel-unit" data-menu-unit="arrow_size" aria-label="Arrow size unit">
                            <option value="px">px</option>
                            <option value="em">em</option>
                            <option value="rem">rem</option>
                            <option value="pt">pt</option>
                        </select>
                    </div>
                </div>
                <div id="menuPointerAppearance" class="menu-pointer-fields" hidden>
                    <?php $__currentLoopData = [
                        'arrow_color' => ['Pointer color', 'Match dropdown', '#ffffff'],
                        'arrow_border_color' => ['Pointer border color', 'Match panel border', '#1118271a'],
                    ]; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $key => [$label, $matchLabel, $default]): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                        <div class="menu-field">
                            <div class="header-property-row">
                                <label for="menuPointerMode_<?php echo e($key); ?>" class="form-label"><?php echo e($label); ?></label>
                                <select id="menuPointerMode_<?php echo e($key); ?>" class="form-select form-select-sm" data-menu-pointer-mode="<?php echo e($key); ?>">
                                    <option value="match"><?php echo e($matchLabel); ?></option>
                                    <option value="custom">Custom color</option>
                                </select>
                            </div>
                            <div class="coloris-control" data-menu-pointer-picker="<?php echo e($key); ?>" hidden>
                                <input id="menuPointerColor_<?php echo e($key); ?>" class="form-control form-control-sm coloris-field" data-coloris data-menu-field="<?php echo e($key); ?>" value="<?php echo e($default); ?>" aria-label="<?php echo e($label); ?> value" autocomplete="off">
                            </div>
                        </div>
                    <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
                    <div class="inspector-inline-setting menu-number-field">
                        <label class="form-label" for="menuArrowBorderWidth">Pointer border width</label>
                        <div class="unit-control">
                            <div class="number-stepper">
                                <button type="button" class="stepper-btn" data-stepper-delta="-1" aria-label="Decrease pointer border width"><i class="fas fa-minus" aria-hidden="true"></i></button>
                                <input id="menuArrowBorderWidth" class="form-control form-control-sm" type="number" min="0" max="4" step="0.25" inputmode="decimal" data-menu-field="arrow_border_width" aria-describedby="menuArrowBorderWidthHelp">
                                <button type="button" class="stepper-btn" data-stepper-delta="1" aria-label="Increase pointer border width"><i class="fas fa-plus" aria-hidden="true"></i></button>
                            </div>
                            <select class="form-select form-select-sm sticky-offset-unit menu-pixel-unit" data-menu-unit="arrow_border_width" aria-label="Pointer border width unit">
                                <option value="px">px</option>
                                <option value="em">em</option>
                                <option value="rem">rem</option>
                                <option value="pt">pt</option>
                            </select>
                        </div>
                        <span id="menuArrowBorderWidthHelp" class="menu-muted">Set to 0 to remove the border.</span>
                    </div>
                </div>
                <label class="menu-field">
                    <span class="form-label">Dropdown Icon Type</span>
                    <select class="form-select form-select-sm" data-menu-field="toggle_icon_type">
                        <option value="">Default</option>
                        <option value="upload_file">Upload File</option>
                        <option value="custom_input">Icon Library</option>
                    </select>
                </label>
                <div id="menuUploadGroup" hidden>
                    <label class="menu-field" for="menuToggleIconFile">
                        <span class="form-label">Dropdown Icon</span>
                        <input id="menuToggleIconFile" class="form-control form-control-sm" type="file" accept="image/png,image/jpeg">
                    </label>
                    <div class="menu-file-meta">
                        <span id="menuUploadHint" class="menu-muted">PNG or JPEG · up to 3 MB</span>
                        <button type="button" id="menuViewImage" class="menu-text-button" hidden>View image</button>
                    </div>
                </div>
                <div class="menu-field" id="menuCustomIconGroup" hidden>
                    <span class="form-label" id="menuDropdownIconLabel">Dropdown Icon</span>
                    <input type="hidden" data-menu-field="toggle_icon_custom">
                    <button type="button" id="menuOpenIconLibrary" class="menu-icon-picker" aria-haspopup="dialog" aria-controls="menuIconLibrary" aria-labelledby="menuDropdownIconLabel menuDropdownIconName">
                        <span class="menu-icon-picker-preview" id="menuDropdownIconPreview" aria-hidden="true"></span>
                        <span class="menu-icon-picker-copy">
                            <strong id="menuDropdownIconName">Choose an icon</strong>
                            <small id="menuDropdownIconStyle">Font Awesome</small>
                        </span>
                        <i class="fas fa-chevron-right" aria-hidden="true"></i>
                    </button>
                </div>
            </div>
        </details>

        <details class="menu-setting-group" open>
            <summary>Placement &amp; Size</summary>
            <div class="menu-group-fields">
                <div class="inspector-inline-setting menu-number-field" id="menuBootstrapWidth" hidden>
                    <label class="form-label" for="menuBootstrapWidthValue">Menu width</label>
                    <div class="unit-control">
                        <div class="number-stepper">
                            <button type="button" class="stepper-btn" data-stepper-delta="-1" aria-label="Decrease menu width"><i class="fas fa-minus" aria-hidden="true"></i></button>
                            <input id="menuBootstrapWidthValue" class="form-control form-control-sm" type="number" min="160" max="520" step="1" inputmode="numeric" data-menu-field="bootstrap_width">
                            <button type="button" class="stepper-btn" data-stepper-delta="1" aria-label="Increase menu width"><i class="fas fa-plus" aria-hidden="true"></i></button>
                        </div>
                        <select class="form-select form-select-sm sticky-offset-unit menu-pixel-unit" data-menu-unit="bootstrap_width" aria-label="Menu width unit">
                            <option value="px">px</option>
                            <option value="em">em</option>
                            <option value="rem">rem</option>
                            <option value="pt">pt</option>
                        </select>
                    </div>
                </div>
                <label class="menu-field" id="menuWidthMode" hidden>
                    <span class="form-label">Width mode</span>
                    <select class="form-select form-select-sm" data-menu-field="width_mode">
                        <option value="container">Container</option>
                        <option value="full">Full</option>
                        <option value="custom">Custom</option>
                    </select>
                </label>
                <div class="inspector-inline-setting menu-number-field" id="menuCustomWidth" hidden>
                    <label class="form-label" for="menuCustomWidthValue">Dropdown width</label>
                    <div class="unit-control">
                        <div class="number-stepper">
                            <button type="button" class="stepper-btn" data-stepper-delta="-1" aria-label="Decrease dropdown width"><i class="fas fa-minus" aria-hidden="true"></i></button>
                            <input id="menuCustomWidthValue" class="form-control form-control-sm" type="number" min="240" max="1440" step="1" inputmode="numeric" data-menu-field="width">
                            <button type="button" class="stepper-btn" data-stepper-delta="1" aria-label="Increase dropdown width"><i class="fas fa-plus" aria-hidden="true"></i></button>
                        </div>
                        <select class="form-select form-select-sm sticky-offset-unit menu-pixel-unit" data-menu-unit="width" aria-label="Dropdown width unit">
                            <option value="px">px</option>
                            <option value="em">em</option>
                            <option value="rem">rem</option>
                            <option value="pt">pt</option>
                        </select>
                    </div>
                </div>
                <label class="menu-field" id="menuAlign" hidden>
                    <span class="form-label">Dropdown align</span>
                    <select class="form-select form-select-sm" data-menu-field="align">
                        <option value="start">Left</option>
                        <option value="center">Center</option>
                        <option value="end">Right</option>
                    </select>
                </label>
            </div>
        </details>

        <details id="menuBootstrapSpacing" class="menu-setting-group" hidden>
            <summary>Dropdown Spacing</summary>
            <div class="menu-group-fields">
                <p id="menuSpacingHint" class="menu-muted mb-0">Empty sides use the model's spacing. Enter 0 to remove that spacing.</p>
                <?php
                    $spacingLinkModes = [
                        'all' => ['link', 'Link all sides', 'All sides linked'],
                        'vertical' => ['arrows-alt-v', 'Link Top & Bottom', 'Top & Bottom linked'],
                        'horizontal' => ['arrows-alt-h', 'Link Right & Left', 'Right & Left linked'],
                        'pairs' => ['arrows-alt', 'Link both pairs', 'Top & Bottom and Right & Left linked separately'],
                        'none' => ['unlink', 'Unlink all sides', 'All sides independent'],
                    ];
                ?>
                <?php $__currentLoopData = ['panel_padding' => 'Panel padding', 'panel_margin' => 'Panel margin', 'item_padding' => 'Item padding', 'item_margin' => 'Item margin', 'divider_margin' => 'Divider margin']; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $key => $label): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                    <fieldset class="menu-spacing-box" data-menu-spacing="<?php echo e($key); ?>" data-menu-spacing-link-mode="all" aria-describedby="menuSpacingHint" <?php if($key === 'divider_margin'): ?> hidden <?php endif; ?>>
                        <legend class="visually-hidden"><?php echo e($label); ?></legend>
                        <div class="menu-spacing-toolbar">
                            <span class="form-label mb-0" aria-hidden="true"><?php echo e($label); ?></span>
                            <select class="form-select form-select-sm menu-pixel-unit" data-menu-spacing-unit aria-label="<?php echo e($label); ?> unit">
                                <option value="px">px</option>
                                <option value="em">em</option>
                                <option value="rem">rem</option>
                                <option value="pt">pt</option>
                            </select>
                            <button type="button" class="menu-text-button" data-menu-spacing-reset aria-label="Reset <?php echo e(strtolower($label)); ?> to model default">Reset</button>
                        </div>
                        <div class="menu-spacing-sides">
                            <?php $__currentLoopData = \App\Support\FrontendMenuDropdownConfigNormalizer::SPACING_SIDES; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $side): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                                <?php ($sideId = 'menuSpacing-'.$key.'-'.$side); ?>
                                <label class="menu-spacing-side" for="<?php echo e($sideId); ?>" data-menu-spacing-linked="true">
                                    <input id="<?php echo e($sideId); ?>" class="form-control form-control-sm" type="number" min="0" max="<?php echo e(\App\Support\FrontendMenuDropdownConfigNormalizer::BOOTSTRAP_SPACING[$key]); ?>" step="1" inputmode="decimal" placeholder="—" aria-label="<?php echo e($label); ?> <?php echo e($side); ?>" data-menu-spacing-side="<?php echo e($side); ?>">
                                    <span><?php echo e(ucfirst($side)); ?></span>
                                </label>
                            <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
                            <button type="button" class="menu-spacing-link" data-menu-spacing-link data-menu-spacing-link-label="<?php echo e($label); ?> link mode"
                                aria-label="<?php echo e($label); ?> link mode, Link all sides" aria-haspopup="menu" aria-expanded="false" aria-controls="menuSpacingLink-<?php echo e($key); ?>">
                                <?php $__currentLoopData = $spacingLinkModes; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $mode => $option): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                                    <span data-menu-spacing-link-icon="<?php echo e($mode); ?>" aria-hidden="true" <?php if($mode !== 'all'): ?> hidden <?php endif; ?>><i class="fas fa-<?php echo e($option[0]); ?>"></i></span>
                                <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
                                <span class="menu-spacing-link-chevron" aria-hidden="true"></span>
                            </button>
                        </div>
                        <p class="menu-spacing-link-status menu-muted" data-menu-spacing-link-status aria-live="polite" aria-atomic="true">All sides linked</p>
                        <div id="menuSpacingLink-<?php echo e($key); ?>" class="menu-spacing-link-menu" data-menu-spacing-link-menu role="menu" aria-label="<?php echo e($label); ?> link options" popover="manual" hidden>
                            <?php $__currentLoopData = $spacingLinkModes; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $mode => [$icon, $name, $status]): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                                <button type="button" role="menuitemradio" aria-checked="<?php echo e($mode === 'all' ? 'true' : 'false'); ?>" aria-label="<?php echo e($name); ?>"
                                    data-menu-spacing-link-option="<?php echo e($mode); ?>" data-menu-spacing-link-message="<?php echo e($status); ?>"
                                    <?php if($mode === 'pairs'): ?> aria-describedby="menuSpacingPairs-<?php echo e($key); ?>" <?php endif; ?>>
                                    <i class="fas fa-<?php echo e($icon); ?>" aria-hidden="true"></i>
                                    <span>
                                        <?php echo e($name); ?>

                                        <?php if($mode === 'pairs'): ?>
                                            <span id="menuSpacingPairs-<?php echo e($key); ?>" class="menu-spacing-pair-note menu-muted">Two independent pairs</span>
                                        <?php endif; ?>
                                    </span>
                                    <span class="menu-spacing-link-check" aria-hidden="true"><i class="fas fa-check"></i></span>
                                </button>
                            <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
                        </div>
                        <?php if($key === 'panel_margin'): ?>
                            <p class="menu-muted mb-0 mt-2">Top adds to Margin to menu. Bottom adds space in the collapsed navigation.</p>
                        <?php endif; ?>
                    </fieldset>
                <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
            </div>
        </details>

        <details id="menuMegaLayout" class="menu-setting-group" open hidden>
            <summary>Mega Menu Layout</summary>
            <div class="menu-group-fields">
                <fieldset>
                    <legend class="menu-sr-only">Mega Menu Layout</legend>
                    <div class="menu-layout-options">
                        <label><input type="radio" name="menu-mega-layout" data-menu-field="mega_layout" value="columns"><span><i class="fas fa-columns" aria-hidden="true"></i> Columns</span></label>
                        <label><input type="radio" name="menu-mega-layout" data-menu-field="mega_layout" value="cards"><span><i class="fas fa-th-large" aria-hidden="true"></i> Cards</span></label>
                        <label><input type="radio" name="menu-mega-layout" data-menu-field="mega_layout" value="featured"><span><i class="far fa-star" aria-hidden="true"></i> Featured</span></label>
                        <label><input type="radio" name="menu-mega-layout" data-menu-field="mega_layout" value="category_grid"><span><i class="fas fa-th" aria-hidden="true"></i> Category Grid</span></label>
                    </div>
                </fieldset>
                <div class="menu-field-grid">
                    <div class="inspector-inline-setting menu-number-field">
                        <label class="form-label" for="menuColumns">Columns</label>
                        <div class="number-stepper">
                            <button type="button" class="stepper-btn" data-stepper-delta="-1" aria-label="Decrease columns"><i class="fas fa-minus" aria-hidden="true"></i></button>
                            <input id="menuColumns" class="form-control form-control-sm" type="number" min="1" max="6" step="1" inputmode="numeric" data-menu-field="columns">
                            <button type="button" class="stepper-btn" data-stepper-delta="1" aria-label="Increase columns"><i class="fas fa-plus" aria-hidden="true"></i></button>
                        </div>
                    </div>
                    <div class="inspector-inline-setting menu-number-field">
                        <label class="form-label" for="menuMaxItems">Max items</label>
                        <div class="number-stepper">
                            <button type="button" class="stepper-btn" data-stepper-delta="-1" aria-label="Decrease max items"><i class="fas fa-minus" aria-hidden="true"></i></button>
                            <input id="menuMaxItems" class="form-control form-control-sm" type="number" min="1" max="24" step="1" inputmode="numeric" data-menu-field="max_items">
                            <button type="button" class="stepper-btn" data-stepper-delta="1" aria-label="Increase max items"><i class="fas fa-plus" aria-hidden="true"></i></button>
                        </div>
                    </div>
                </div>
                <div class="inspector-inline-setting menu-number-field" id="menuFeatured" hidden>
                    <label class="form-label" for="menuFeaturedIndex">Featured item</label>
                    <div class="number-stepper">
                        <button type="button" class="stepper-btn" data-stepper-delta="-1" aria-label="Decrease featured item"><i class="fas fa-minus" aria-hidden="true"></i></button>
                        <input id="menuFeaturedIndex" class="form-control form-control-sm" type="number" min="0" max="23" step="1" inputmode="numeric" data-menu-field="featured_index" aria-describedby="menuFeaturedHint">
                        <button type="button" class="stepper-btn" data-stepper-delta="1" aria-label="Increase featured item"><i class="fas fa-plus" aria-hidden="true"></i></button>
                    </div>
                    <span id="menuFeaturedHint" class="menu-muted">Index 0 is the first submenu.</span>
                </div>
                <label class="menu-check form-check form-switch">
                    <input type="checkbox" class="form-check-input" role="switch" data-menu-field="show_images">
                    <span class="form-check-label">Show images</span>
                </label>
                <label class="menu-field">
                    <span class="form-label">Image position</span>
                    <select class="form-select form-select-sm" data-menu-field="image_position"><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option></select>
                </label>
                <label class="menu-field">
                    <span class="form-label">Title position</span>
                    <select class="form-select form-select-sm" data-menu-field="title_position"><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option></select>
                </label>
                <label class="menu-check form-check form-switch">
                    <input type="checkbox" class="form-check-input" role="switch" data-menu-field="show_description">
                    <span class="form-check-label">Show description</span>
                </label>
                <label class="menu-field">
                    <span class="form-label">Description position</span>
                    <select class="form-select form-select-sm" data-menu-field="description_position"><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option></select>
                </label>
            </div>
        </details>
    </div>
    <dialog id="menuIconLibrary" aria-labelledby="menuIconLibraryTitle" data-catalog-module="<?php echo e(asset('assets/js/vue3/workflow/workflow-icons.js')); ?>">
        <div class="menu-icon-library-header">
            <h2 id="menuIconLibraryTitle"><i class="fab fa-font-awesome-flag" aria-hidden="true"></i> Icon Library</h2>
            <button type="button" class="btn-close" id="menuIconLibraryDismiss" aria-label="Close Icon Library"></button>
        </div>
        <div class="menu-icon-library-body">
            <div id="menuIconLibraryGroups" class="menu-icon-library-groups" role="group" aria-label="Icon styles"></div>
            <div class="menu-icon-library-content">
                <label for="menuIconLibrarySearch" class="visually-hidden">Search Font Awesome icons</label>
                <input type="search" class="form-control" id="menuIconLibrarySearch" placeholder="Filter by name…" autocomplete="off" autofocus>
                <div class="menu-icon-library-results">
                    <p id="menuIconLibraryStatus" class="menu-muted" role="status" hidden></p>
                    <div id="menuIconLibraryGrid" class="menu-icon-library-grid" role="group" aria-label="Matching icons"></div>
                    <button type="button" id="menuIconLibraryMore" class="btn btn-outline-secondary btn-sm" hidden>Show more icons</button>
                    <button type="button" id="menuIconLibraryRetry" class="btn btn-outline-secondary btn-sm" hidden>Try again</button>
                </div>
            </div>
        </div>
        <div class="menu-icon-library-footer">
            <span id="menuIconLibrarySelected" aria-live="polite">Select an icon</span>
            <div class="menu-icon-library-actions">
                <button type="button" id="menuIconLibraryClose" class="btn btn-outline-secondary btn-sm">Cancel</button>
                <button type="button" id="menuIconLibraryInsert" class="btn btn-primary btn-sm" disabled>Insert</button>
            </div>
        </div>
    </dialog>
    <dialog id="menuImageDialog" aria-labelledby="menuIconTitle">
        <h3 id="menuIconTitle" class="menu-inspector-heading">Dropdown icon</h3>
        <img id="menuIconPreview" alt="Selected dropdown icon">
        <form method="dialog">
            <button type="submit" class="btn btn-outline-secondary btn-sm">Close</button>
        </form>
    </dialog>
</section>
<?php /**PATH D:\Laragon\www\laravel-13-phoenix\resources\views/awesome_admin/header_navigation/header_navigation_menu.blade.php ENDPATH**/ ?>