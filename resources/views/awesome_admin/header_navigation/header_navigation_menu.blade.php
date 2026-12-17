<section id="headerNavigationMenuPanel" class="inspector-tab-panel" data-inspector-panel="menu" role="tabpanel" aria-labelledby="headerNavigationMenuTab" hidden>
    <div class="menu-toolbar">
        <h2 class="menu-inspector-heading">Dropdown settings</h2>
        <button type="button" id="menuReset" class="menu-text-button" aria-label="Reset selected menu to its saved settings" disabled>
            <i class="far fa-undo" aria-hidden="true"></i> Reset
        </button>
    </div>
    <details class="menu-setting-group" open>
        <summary class="header-setting-summary">Menu setup</summary>
        <div class="menu-primary">
            <div class="menu-field">
                <div class="menu-parent-label">
                    <label class="form-label" for="menuParent">Parent menu</label>
                    <span id="menuSubmenuCount" class="menu-muted" role="status"></span>
                </div>
                <div class="menu-parent-tools">
                    <select id="menuParent" class="form-select form-select-sm" disabled></select>
                    <button type="button" id="menuPreviewToggle" class="menu-preview-toggle" aria-pressed="false" aria-controls="headerPreviewPage" disabled>
                        <i class="far fa-eye" aria-hidden="true"></i>
                        <i class="far fa-eye-slash" aria-hidden="true"></i>
                        <span class="visually-hidden">Open in preview</span>
                    </button>
                </div>
            </div>
            <p id="menuCatalogStatus" class="menu-setting-note" role="status" hidden></p>
            <button type="button" id="menuCatalogRetry" class="menu-text-button" hidden>Retry loading menus</button>
            <fieldset id="menuDropdownType" class="menu-type" disabled>
                <legend>Dropdown type</legend>
                <div class="menu-segments">
                    <label><input type="radio" name="menu-dropdown-type" data-menu-field="dropdown_type" value="none"><span>None</span></label>
                    <label><input type="radio" name="menu-dropdown-type" data-menu-field="dropdown_type" value="bootstrap"><span>Bootstrap 5</span></label>
                    <label><input type="radio" name="menu-dropdown-type" data-menu-field="dropdown_type" value="mega"><span>Mega Menu</span></label>
                </div>
            </fieldset>
            <fieldset id="menuBootstrapModel" hidden>
                <legend>Dropdown model</legend>
                <div class="menu-layout-options menu-model-options">
                    @foreach (\App\Support\FrontendMenuDropdownConfigNormalizer::BOOTSTRAP_MODELS as $model => $label)
                        <label>
                            <input type="radio" name="menu-bootstrap-model" data-menu-field="bootstrap_model" value="{{ $model }}">
                            <span class="menu-model-option">
                                <span class="menu-model-sample" data-model="{{ $model }}" aria-hidden="true"><i></i><i></i><i></i></span>
                                {{ $label }}
                                <i class="fas fa-check menu-model-check" aria-hidden="true"></i>
                            </span>
                        </label>
                    @endforeach
                </div>
            </fieldset>
            <p id="menuEmpty" class="menu-setting-note" hidden></p>
            <a class="design-submenu-link" target="_blank" rel="noopener" href="{{ route('cms.admin.awesome_admin.menu.fe.submenu') }}">
                Manage Submenus <i class="far fa-external-link" aria-hidden="true"></i>
            </a>
        </div>
    </details>

    <div id="menuSettings" hidden>
        <details class="menu-setting-group" open>
            <summary class="header-setting-summary">Size &amp; position</summary>
            <div class="menu-group-fields">
                <div class="menu-row menu-number-field" id="menuBootstrapWidth" hidden>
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
                <label class="menu-row" id="menuWidthMode" hidden>
                    <span class="form-label">Width mode</span>
                    <select class="form-select form-select-sm" data-menu-field="width_mode">
                        <option value="container">Container</option>
                        <option value="full">Full</option>
                        <option value="custom">Custom</option>
                    </select>
                </label>
                <div class="menu-row menu-number-field" id="menuCustomWidth" hidden>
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
                <label class="menu-row" id="menuAlign" hidden>
                    <span class="form-label">Alignment</span>
                    <select class="form-select form-select-sm" data-menu-field="align">
                        <option value="start">Left</option>
                        <option value="center">Center</option>
                        <option value="end">Right</option>
                    </select>
                </label>
                <div class="menu-row menu-number-field">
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
            </div>
        </details>

        <details class="menu-setting-group">
            <summary class="header-setting-summary">Arrow &amp; indicator</summary>
            <div class="menu-group-fields">
                <label class="menu-check form-check form-switch">
                    <input type="checkbox" class="form-check-input" role="switch" data-menu-field="show_arrow">
                    <span class="form-check-label">Show arrow pointer</span>
                </label>
                <div id="menuPointerAppearance" class="menu-pointer-fields" hidden>
                    <div class="menu-row menu-number-field">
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
                    @foreach ([
                        'arrow_color' => ['Pointer color', 'Match dropdown', '#ffffff'],
                        'arrow_border_color' => ['Border color', 'Match border', '#1118271a'],
                    ] as $key => [$label, $matchLabel, $default])
                        <div class="menu-field">
                            <div class="menu-row">
                                <label for="menuPointerMode_{{ $key }}" class="form-label">{{ $label }}</label>
                                <select id="menuPointerMode_{{ $key }}" class="form-select form-select-sm" data-menu-pointer-mode="{{ $key }}">
                                    <option value="match">{{ $matchLabel }}</option>
                                    <option value="custom">Custom color</option>
                                </select>
                            </div>
                            <div class="coloris-control" data-menu-pointer-picker="{{ $key }}" hidden>
                                <input id="menuPointerColor_{{ $key }}" class="form-control form-control-sm coloris-field" data-coloris data-menu-field="{{ $key }}" value="{{ $default }}" aria-label="{{ $label }} value" autocomplete="off">
                            </div>
                        </div>
                    @endforeach
                    <div class="menu-row menu-number-field">
                        <label class="form-label" for="menuArrowBorderWidth">Border width</label>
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
                        <span id="menuArrowBorderWidthHelp" class="visually-hidden">Set to 0 to remove the border.</span>
                    </div>
                </div>
            </div>
        </details>

        <details class="menu-setting-group">
            <summary class="header-setting-summary">Dropdown icon</summary>
            <div class="menu-group-fields">
                <label class="menu-row">
                    <span class="form-label">Icon type</span>
                    <select class="form-select form-select-sm" data-menu-field="toggle_icon_type">
                        <option value="">Default</option>
                        <option value="upload_file">Upload file</option>
                        <option value="custom_input">Input Custom Icon</option>
                    </select>
                </label>
                <div id="menuUploadGroup" hidden>
                    <label class="menu-field" for="menuToggleIconFile">
                        <span class="form-label">Upload icon</span>
                        <input id="menuToggleIconFile" class="form-control form-control-sm" type="file" accept="image/png,image/jpeg">
                    </label>
                    <div class="menu-file-meta">
                        <span id="menuUploadHint" class="menu-muted">PNG or JPEG · up to 3 MB</span>
                        <button type="button" id="menuViewImage" class="menu-text-button" hidden>View image</button>
                    </div>
                </div>
                <div class="menu-field" id="menuCustomIconGroup" hidden>
                    <label class="form-label" for="menuCustomIconInput">Icon markup</label>
                    <div class="input-group ph-menu-icon-group">
                        <input id="menuCustomIconInput" class="form-control form-control-sm" type="text" data-menu-field="toggle_icon_custom" maxlength="65535" autocomplete="off" spellcheck="false" placeholder="Paste SVG or icon HTML">
                        <button type="button" id="menuOpenIconLibrary" class="btn btn-outline-secondary ph-menu-icon-picker" aria-haspopup="dialog" aria-controls="menuIconLibrary" aria-label="Open Font Awesome Icon Library" title="Font Awesome Icon Library">
                            <i class="fab fa-font-awesome-flag fa-fw" aria-hidden="true"></i>
                        </button>
                    </div>
                </div>
            </div>
        </details>

        <details id="menuStyles" class="menu-setting-group">
            <summary class="header-setting-summary">Colors &amp; style</summary>
            <div class="menu-group-fields">
                <fieldset>
                    <legend class="menu-sr-only">Style target</legend>
                    <div class="menu-segments menu-style-target">
                        <label><input type="radio" name="menu-style-area" value="panel" checked><span>Panel</span></label>
                        <label><input type="radio" name="menu-style-area" value="item"><span>Menu item</span></label>
                        <label id="menuStyleFeatured" hidden><input type="radio" name="menu-style-area" value="featured"><span>Featured</span></label>
                    </div>
                </fieldset>
                <fieldset id="menuStyleStates" hidden>
                    <legend class="menu-sr-only">Interaction state</legend>
                    <div class="menu-segments menu-style-states">
                        @foreach (\App\Support\FrontendMenuDropdownStyle::STATES as $state)
                            <label><input type="radio" name="menu-style-state" value="{{ $state }}" @checked($state === 'normal')><span>{{ ucfirst($state) }}</span></label>
                        @endforeach
                    </div>
                </fieldset>
                @foreach ([
                    'background' => ['Background', '#ffffff'],
                    'title' => ['Title color', '#17191c'],
                    'description' => ['Description', '#667085'],
                    'category' => ['Category label', '#17191c'],
                    'icon' => ['Icon color', '#17191c'],
                    'icon_background' => ['Icon background', '#f0f1f3'],
                    'border' => ['Border color', '#e5e7eb'],
                ] as $key => [$label, $default])
                    <div class="menu-field" data-style-field="{{ $key }}">
                        <div class="menu-row">
                            <label class="form-label" for="menuStyleMode_{{ $key }}">{{ $label }}</label>
                            <select id="menuStyleMode_{{ $key }}" class="form-select form-select-sm">
                                <option value="">Default</option>
                                @if ($key === 'background')
                                    <option value="dropdown">Match dropdown</option>
                                    <option value="item">Match item</option>
                                @elseif (in_array($key, ['description', 'category', 'icon'], true))
                                    <option value="title">Match title</option>
                                @endif
                                <option value="custom">Custom color</option>
                                @if (in_array($key, ['background', 'icon_background', 'border'], true))
                                    <option value="transparent">Transparent</option>
                                @endif
                            </select>
                        </div>
                        <div class="coloris-control" hidden>
                            <input id="menuStyleColor_{{ $key }}" class="form-control form-control-sm coloris-field" data-coloris
                                aria-label="{{ $label }} value" value="{{ $default }}" maxlength="64" autocomplete="off" spellcheck="false">
                        </div>
                    </div>
                @endforeach
                <div id="menuPanelStyle" class="menu-group-fields">
                    @foreach (\App\Support\FrontendMenuDropdownStyle::PANEL_SIZES as $key => $max)
                        @php
                            $label = $key === 'radius' ? 'Border radius' : 'Border width';
                        @endphp
                        <div class="menu-row menu-number-field">
                            <label class="form-label" for="menuPanel_{{ $key }}">{{ $label }}</label>
                            <div class="unit-control">
                                <div class="number-stepper">
                                    <button type="button" class="stepper-btn" data-stepper-delta="-1" aria-label="Decrease {{ strtolower($label) }}"><i class="fas fa-minus" aria-hidden="true"></i></button>
                                    <input id="menuPanel_{{ $key }}" data-style-size="{{ $key }}" class="form-control form-control-sm"
                                        type="number" min="0" max="{{ $max }}" step="1" inputmode="numeric" aria-describedby="menuPanelSizeHint">
                                    <button type="button" class="stepper-btn" data-stepper-delta="1" aria-label="Increase {{ strtolower($label) }}"><i class="fas fa-plus" aria-hidden="true"></i></button>
                                </div>
                                <span class="menu-style-unit">px</span>
                            </div>
                        </div>
                    @endforeach
                    <div class="menu-row">
                        <label class="form-label" for="menuPanelShadow">Box shadow</label>
                        <select id="menuPanelShadow" class="form-select form-select-sm">
                            <option value="">Default</option>
                            @foreach (\App\Support\FrontendMenuDropdownStyle::SHADOWS as $key => $shadow)
                                <option value="{{ $key }}">{{ ucfirst($key) }}</option>
                            @endforeach
                        </select>
                    </div>
                    <p id="menuPanelSizeHint" class="menu-muted mb-0">Clear a size to use the model default.</p>
                </div>
                <div class="menu-style-footer">
                    <span class="menu-muted" id="menuStyleStatus" role="status"></span>
                    <button id="menuStyleReset" type="button" class="menu-text-button" disabled>Use defaults</button>
                </div>
            </div>
        </details>

        <details id="menuBootstrapSpacing" class="menu-setting-group" hidden>
            <summary class="header-setting-summary">Spacing</summary>
            <div class="menu-group-fields">
                <p id="menuSpacingHint" class="menu-muted mb-0">Leave a side blank to use the model default. Enter 0 to remove its spacing.</p>
                @php
                    $spacingLinkModes = [
                        'all' => ['link', 'Link all sides', 'All sides linked'],
                        'vertical' => ['arrows-alt-v', 'Link Top & Bottom', 'Top & Bottom linked'],
                        'horizontal' => ['arrows-alt-h', 'Link Right & Left', 'Right & Left linked'],
                        'pairs' => ['arrows-alt', 'Link both pairs', 'Top & Bottom and Right & Left linked separately'],
                        'none' => ['unlink', 'Unlink all sides', 'All sides independent'],
                    ];
                @endphp
                @foreach (['panel_padding' => 'Panel padding', 'panel_margin' => 'Panel margin', 'item_padding' => 'Item padding', 'item_margin' => 'Item margin', 'divider_margin' => 'Divider margin'] as $key => $label)
                    <fieldset class="menu-spacing-box" data-menu-spacing="{{ $key }}" data-menu-spacing-link-mode="all" aria-describedby="menuSpacingHint{{ $key === 'panel_margin' ? ' menuPanelMarginHint' : '' }}" @if ($key === 'divider_margin') hidden @endif>
                        <legend class="visually-hidden">{{ $label }}</legend>
                        <div class="menu-spacing-toolbar">
                            <span class="form-label mb-0" aria-hidden="true">{{ $label }}</span>
                            <select class="form-select form-select-sm menu-pixel-unit" data-menu-spacing-unit aria-label="{{ $label }} unit">
                                <option value="px">px</option>
                                <option value="em">em</option>
                                <option value="rem">rem</option>
                                <option value="pt">pt</option>
                            </select>
                            <button type="button" class="menu-text-button" data-menu-spacing-reset aria-label="Reset {{ strtolower($label) }} to model default">Reset</button>
                        </div>
                        <div class="menu-spacing-sides">
                            @foreach (\App\Support\FrontendMenuDropdownConfigNormalizer::SPACING_SIDES as $side)
                                @php($sideId = 'menuSpacing-'.$key.'-'.$side)
                                <label class="menu-spacing-side" for="{{ $sideId }}" data-menu-spacing-linked="true">
                                    <input id="{{ $sideId }}" class="form-control form-control-sm" type="number" min="0" max="{{ \App\Support\FrontendMenuDropdownConfigNormalizer::BOOTSTRAP_SPACING[$key] }}" step="1" inputmode="decimal" placeholder="—" aria-label="{{ $label }} {{ $side }}" data-menu-spacing-side="{{ $side }}">
                                    <span>{{ ucfirst($side) }}</span>
                                </label>
                            @endforeach
                            <button type="button" class="menu-spacing-link" data-menu-spacing-link data-menu-spacing-link-label="{{ $label }} link mode"
                                aria-label="{{ $label }} link mode, Link all sides" aria-haspopup="menu" aria-expanded="false" aria-controls="menuSpacingLink-{{ $key }}">
                                @foreach ($spacingLinkModes as $mode => $option)
                                    <span data-menu-spacing-link-icon="{{ $mode }}" aria-hidden="true" @if ($mode !== 'all') hidden @endif><i class="fas fa-{{ $option[0] }}"></i></span>
                                @endforeach
                                <span class="menu-spacing-link-chevron" aria-hidden="true"></span>
                            </button>
                        </div>
                        <p class="menu-spacing-link-status menu-muted" data-menu-spacing-link-status aria-live="polite" aria-atomic="true">All sides linked</p>
                        <div id="menuSpacingLink-{{ $key }}" class="menu-spacing-link-menu" data-menu-spacing-link-menu role="menu" aria-label="{{ $label }} link options" popover="manual" hidden>
                            @foreach ($spacingLinkModes as $mode => [$icon, $name, $status])
                                <button type="button" role="menuitemradio" aria-checked="{{ $mode === 'all' ? 'true' : 'false' }}" aria-label="{{ $name }}"
                                    data-menu-spacing-link-option="{{ $mode }}" data-menu-spacing-link-message="{{ $status }}"
                                    @if ($mode === 'pairs') aria-describedby="menuSpacingPairs-{{ $key }}" @endif>
                                    <i class="fas fa-{{ $icon }}" aria-hidden="true"></i>
                                    <span>
                                        {{ $name }}
                                        @if ($mode === 'pairs')
                                            <span id="menuSpacingPairs-{{ $key }}" class="menu-spacing-pair-note menu-muted">Two independent pairs</span>
                                        @endif
                                    </span>
                                    <span class="menu-spacing-link-check" aria-hidden="true"><i class="fas fa-check"></i></span>
                                </button>
                            @endforeach
                        </div>
                        @if ($key === 'panel_margin')
                            <p class="visually-hidden" id="menuPanelMarginHint">Top adds to Margin to menu. Bottom adds space in the collapsed navigation.</p>
                        @endif
                    </fieldset>
                @endforeach
            </div>
        </details>

        <details id="menuMegaLayout" class="menu-setting-group" open hidden>
            <summary class="header-setting-summary">Mega menu layout</summary>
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
                <div class="menu-row menu-number-field">
                    <label class="form-label" for="menuColumns">Columns</label>
                    <div class="number-stepper">
                        <button type="button" class="stepper-btn" data-stepper-delta="-1" aria-label="Decrease columns"><i class="fas fa-minus" aria-hidden="true"></i></button>
                        <input id="menuColumns" class="form-control form-control-sm" type="number" min="1" max="6" step="1" inputmode="numeric" data-menu-field="columns">
                        <button type="button" class="stepper-btn" data-stepper-delta="1" aria-label="Increase columns"><i class="fas fa-plus" aria-hidden="true"></i></button>
                    </div>
                </div>
                <div class="menu-row menu-number-field">
                    <label class="form-label" for="menuMaxItems">Max items</label>
                    <div class="number-stepper">
                        <button type="button" class="stepper-btn" data-stepper-delta="-1" aria-label="Decrease max items"><i class="fas fa-minus" aria-hidden="true"></i></button>
                        <input id="menuMaxItems" class="form-control form-control-sm" type="number" min="1" max="24" step="1" inputmode="numeric" data-menu-field="max_items">
                        <button type="button" class="stepper-btn" data-stepper-delta="1" aria-label="Increase max items"><i class="fas fa-plus" aria-hidden="true"></i></button>
                    </div>
                </div>
                <div class="menu-row menu-number-field" id="menuFeatured" hidden>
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
                <label class="menu-row">
                    <span class="form-label">Image position</span>
                    <select class="form-select form-select-sm" data-menu-field="image_position"><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option></select>
                </label>
                <label class="menu-row">
                    <span class="form-label">Title position</span>
                    <select class="form-select form-select-sm" data-menu-field="title_position"><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option></select>
                </label>
                <label class="menu-check form-check form-switch">
                    <input type="checkbox" class="form-check-input" role="switch" data-menu-field="show_description">
                    <span class="form-check-label">Show description</span>
                </label>
                <label class="menu-row">
                    <span class="form-label">Description position</span>
                    <select class="form-select form-select-sm" data-menu-field="description_position"><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option></select>
                </label>
            </div>
        </details>
    </div>
    @include('awesome_admin.menu.icon_library')
    <dialog id="menuImageDialog" aria-labelledby="menuIconTitle">
        <h3 id="menuIconTitle" class="menu-inspector-heading">Dropdown icon</h3>
        <img id="menuIconPreview" alt="Selected dropdown icon">
        <form method="dialog">
            <button type="submit" class="btn btn-outline-secondary btn-sm">Close</button>
        </form>
    </dialog>
</section>
