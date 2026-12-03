CREATE TABLE language (id INTEGER PRIMARY KEY, lang TEXT, lang_from TEXT, lang_to TEXT);
CREATE TABLE user_information (id INTEGER PRIMARY KEY, user_id INTEGER, avatar TEXT);
CREATE TABLE accounts (id INTEGER PRIMARY KEY, email TEXT, username TEXT, fullname TEXT, password TEXT, status INTEGER, recovery_code TEXT, recovery_code_duration INTEGER, suspended_at TEXT, created_at TEXT, updated_at TEXT);
CREATE TABLE smtp_service (id INTEGER PRIMARY KEY, service_id INTEGER);
CREATE TABLE smtp_settings (id INTEGER PRIMARY KEY, smtp_host TEXT, smtp_port INTEGER, smtp_sender_name TEXT, smtp_sender_address TEXT);
CREATE TABLE themes (id INTEGER PRIMARY KEY, theme_code TEXT UNIQUE, theme_name TEXT, theme_foldername TEXT, theme_cms TEXT, theme_auth TEXT, theme_frontend TEXT, created_at TEXT, updated_at TEXT);
CREATE TABLE theme_settings (id INTEGER PRIMARY KEY, theme_id INTEGER, theme_code TEXT, theme_name TEXT, updated_at TEXT, created_at TEXT);
CREATE TABLE site_config (
    id INTEGER PRIMARY KEY, site_name TEXT, site_url TEXT, management_menu TEXT,
    site_logo TEXT, site_logo_width_value NUMERIC, site_logo_width_unit TEXT,
    font_family TEXT, font_size NUMERIC, font_size_unit TEXT,
    updated_at TEXT, created_at TEXT
);
CREATE TABLE page_theme_settings (id INTEGER PRIMARY KEY, uri TEXT, page_name TEXT, page_theme TEXT, page_background_image TEXT);
CREATE TABLE menu_parentmenu_json (id INTEGER PRIMARY KEY, menu_page TEXT, menu_vars TEXT);
CREATE TABLE menu_submenu_json (id INTEGER PRIMARY KEY, parent_code TEXT, menu_vars TEXT);
CREATE TABLE menu_fe_parentmenu_json (id INTEGER PRIMARY KEY, menu_page TEXT, menu_vars TEXT);
CREATE TABLE menu_fe_submenu_json (id INTEGER PRIMARY KEY, parent_code TEXT, menu_vars TEXT);
CREATE TABLE menu_categorymenu_json (id INTEGER PRIMARY KEY, menu_page TEXT, menu_vars TEXT);
CREATE TABLE menu_fe_categorymenu_json (id INTEGER PRIMARY KEY, menu_page TEXT, menu_vars TEXT);
CREATE TABLE custom_permissions (id INTEGER PRIMARY KEY, role_id INTEGER, menu_link TEXT, menu_code TEXT, permissions TEXT);
INSERT INTO menu_fe_parentmenu_json (menu_page, menu_vars)
VALUES ('awesome_admin', '[{"parent_code":"about","parent_name":"About"}]');
INSERT INTO menu_fe_submenu_json (parent_code, menu_vars)
VALUES ('about', '[{"submenu_name":"Team","submenu_link":"/team"}]');
INSERT INTO accounts (id, email, username, fullname, status) VALUES (1, 'editor@example.test', 'editor', 'Fixture Admin', 1);
INSERT INTO smtp_service VALUES (1, 1);
INSERT INTO smtp_settings VALUES (1, 'mail.example.test', 25, 'Fixture CMS', 'cms@example.test');
INSERT INTO themes (theme_code, theme_name) VALUES
    ('arunika_prism', 'Arunika Prism'), ('arunika_aurora', 'Arunika Aurora'),
    ('arunika_lucent', 'Arunika Lucent'), ('arunika_equinox', 'Arunika Equinox');
UPDATE themes SET theme_foldername = theme_code, theme_cms = 'cms_layout', theme_auth = 'auth_layout', theme_frontend = 'frontend_layout';
INSERT INTO theme_settings (id, theme_id, theme_code, theme_name) VALUES (1, 1, 'arunika_prism', 'Arunika Prism');
INSERT INTO site_config (id, site_name, site_url, management_menu, font_family, font_size, font_size_unit)
VALUES (1, 'Fixture CMS', 'http://localhost', 'v2', 'Nunito', 14, 'px');
INSERT INTO page_theme_settings (id, uri, page_name, page_theme, page_background_image) VALUES (1, 'login', 'Login', 'default', 'example.jpg');
