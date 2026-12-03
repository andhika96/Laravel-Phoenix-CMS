# Hasil pengujian CMS Phoenix

3 Desember 2026. Branch main, commit f71c490ff. Suite dijalankan pada salinan source lokal dengan SQLite dalam memori dan storage uji terpisah.

## PHPUnit

890 test, 21.920 assertion, 28 error dan 5 assertion gagal.

- ArticleMinimalReadingListFilterTest / `test_category_mode_select_and_button_list_are_mutually_exclusive` — Fixture SQLite tidak menyediakan tabel language.
- ArticleMinimalReadingListHeaderRenderTest / `test_enabled_header_content_renders_above_the_search_toolbar` — Fixture SQLite tidak menyediakan tabel language.
- ArticleMinimalReadingListHeaderRenderTest / `test_search_model_gap_icon_and_color_overrides_reach_the_archive_header` — Fixture SQLite tidak menyediakan tabel language.
- ArticleMinimalReadingListRenderTest / `test_sidebar_options_control_panels_without_removing_the_archive_pagination` — Fixture SQLite tidak menyediakan tabel language.
- ArticleTemplateRenderTest / `test_mosaic_classic_renders_a_placeholder_when_an_article_has_no_thumbnail` — Fixture SQLite tidak menyediakan tabel language.
- ArticleTemplateRenderTest / `test_every_archive_renderer_places_stable_vue_slots_inside_the_shell_before_server_pagination` — Fixture SQLite tidak menyediakan tabel language.
- ArticleTemplateRenderTest / `test_public_pagination_uses_the_cms_visual_contract_with_result_context` — Fixture SQLite tidak menyediakan tabel language.
- ArticleTemplateRenderTest / `test_pagination_model_visual_overrides_and_fontawesome_arrows_reach_ssr_markup` — Fixture SQLite tidak menyediakan tabel language.
- ArticleTemplateRenderTest / `test_editorial_journal_renders_template_specific_card_and_read_more_options` — Fixture SQLite tidak menyediakan tabel language.
- ArticleTemplateRenderTest / `test_editorial_journal_keeps_existing_featured_link_when_optional_read_more_is_disabled` — Fixture SQLite tidak menyediakan tabel language.
- ArticleTemplateRenderTest / `test_every_archive_and_detail_renderer_receives_normalized_structured_template_styles` — Fixture SQLite tidak menyediakan tabel language.
- ExampleTest / `test_the_application_returns_a_successful_response` — Status aktual 500, ekspektasi 200 pada fixture pengujian.
- HeaderNavigationSettingsTest / `test_admin_controller_renders_and_persists_header_navigation_settings` — Fixture SQLite tidak menyediakan tabel roles.
- HeaderNavigationSettingsTest / `test_preview_data_uses_the_frontend_menu_builder_dropdown_contract` — Fixture SQLite tidak menyediakan tabel roles.
- PageBuilderElementorV23ShellTest / `test_v23_create_shell_loads_only_the_v23_editor_context_and_runtime` — Status aktual 302, ekspektasi 200.
- PageBuilderElementorV24CustomJavaScriptTest / `test_store_and_update_persist_custom_javascript_and_mode` — Persistensi atau rendering custom JavaScript berbeda dari ekspektasi dalam suite. Kelas ini lulus 8/8 ketika dijalankan tersendiri.
- PageBuilderElementorV24CustomJavaScriptTest / `test_published_custom_javascript_is_emitted_only_for_a_published_public_page` — Persistensi atau rendering custom JavaScript berbeda dari ekspektasi dalam suite. Kelas ini lulus 8/8 ketika dijalankan tersendiri.
- PageBuilderElementorV24CustomJavaScriptTest / `test_custom_javascript_update_keeps_the_existing_owner_boundary` — Persistensi atau rendering custom JavaScript berbeda dari ekspektasi dalam suite. Kelas ini lulus 8/8 ketika dijalankan tersendiri.
- SiteLogoSettingsTest / `test_admin_can_upload_resize_and_remove_the_site_logo` — Fixture SQLite tidak menyediakan tabel roles.
- SiteLogoSettingsTest / `test_branding_saves_two_independent_assets_and_removal_preserves_the_other` — Fixture SQLite tidak menyediakan tabel roles.
- SiteLogoSettingsTest / `test_branding_validates_mode_layout_gap_and_logo_width` — Fixture SQLite tidak menyediakan tabel roles.
- SiteLogoSettingsTest / `test_branding_failed_save_preserves_existing_file_and_discards_new_upload` — Fixture SQLite tidak menyediakan tabel roles.
- SiteLogoSettingsTest / `test_logo_percent_width_cannot_exceed_one_hundred` — Fixture SQLite tidak menyediakan tabel roles.
- SiteLogoSettingsTest / `test_existing_arunika_sidebars_render_legacy_and_explicit_branding` — Fixture SQLite tidak menyediakan tabel language.
- SiteTypographyPreviewSettingsTest / `test_site_config_uses_existing_vue_select_with_live_typography_preview` — Fixture SQLite tidak menyediakan tabel roles.
- SiteTypographyPreviewSettingsTest / `test_administrator_can_save_decimal_font_size_with_em_unit` — Fixture SQLite tidak menyediakan tabel roles.
- SiteTypographyPreviewSettingsTest / `test_font_size_unit_and_range_are_validated` — Fixture SQLite tidak menyediakan tabel roles.
- SiteTypographyPreviewSettingsTest / `test_saved_typography_is_rendered_by_every_manageable_arunika_cms_theme` — Fixture SQLite tidak menyediakan tabel roles.
- ThemeManagerTest / `test_administrator_can_open_theme_manager_from_awesome_admin` — Fixture SQLite tidak menyediakan tabel roles.
- ThemeManagerTest / `test_theme_manager_lists_the_active_arunika_themes_in_the_approved_order` — Fixture SQLite tidak menyediakan tabel roles.
- ThemeManagerTest / `test_prism_is_the_default_cms_theme_after_mosaic_cleanup` — Fixture SQLite tidak menyediakan tabel theme_settings.
- ThemeManagerTest / `test_administrator_can_activate_an_installed_arunika_theme` — Fixture SQLite tidak menyediakan tabel roles.
- ThemeManagerTest / `test_theme_manager_rejects_non_arunika_theme_codes` — Fixture SQLite tidak menyediakan tabel roles.

## Node

1.006 test, 998 lulus dan 8 gagal.

- `article-theme-link-isolation.test.mjs` — Article link hierarchy stays readable when a CMS theme tints generic anchors — The input did not match the regular expression /color\s*:\s*#344054\s*!important/. Input:
- `arunika-aurora-mobile-design-static.test.mjs` — Assertion pada struktur atau tampilan yang dibaca suite.
- `arunika-aurora-sidebar-static.test.mjs` — Assertion pada struktur atau tampilan yang dibaca suite.
- `arunika-equinox-mobile-sidebar-static.test.mjs` — Arunika Equinox retains the approved accessible mobile drawer controls — The input did not match the regular expression /class="ph-mobile-sidebar-close"[\s\S]*?onclick="toggleSidebar\(\)"[\s\S]*?Close navigation/. Input:
- `arunika-prism-content-shell-static.test.mjs` — Arunika Prism keeps the dashboard content shell tight to the body — The input did not match the regular expression /\.ph-theme-arunika-prism\s+\.ph-scrollable-content\s*\{[^}]*padding:\s*10px\s+8px\s+18px;/s. Input:
- `arunika-prism-header-actions-static.test.mjs` — Arunika Prism profile dropdown preserves dynamic account actions in the reference card order — Assertion pada struktur atau tampilan yang dibaca suite.
- `arunika-prism-mobile-sidebar-static.test.mjs` — Assertion pada struktur atau tampilan yang dibaca suite.
- `manage-event-category-modal.test.mjs` — resetting the Event category form removes stale selection and keeps automatic slug input-free — error: '_ is not defined'

## Build dan HTTP lokal

Build Vite aplikasi dan File Manager V2 berhasil. GET /up, /, dan /auth/login menghasilkan 200. GET /dashboard sebagai tamu menghasilkan 302.

## Bukti

Arsip hasil mentah memuat keluaran akhir suite PHP dan Node, pengujian ulang kelas Custom JavaScript, dan log kedua build.
