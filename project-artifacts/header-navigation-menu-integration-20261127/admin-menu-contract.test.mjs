import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const root = new URL('../../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');

test('Manage Header Navigation ships the approved Menu tab and the live catalog endpoint', async () => {
    const blade = await read('resources/views/awesome_admin/header_navigation/awesome_admin_header_navigation.blade.php');
    assert.match(blade, /data-inspector-tab="menu"/);
    assert.match(blade, /header_navigation\.preview_data/);
    const panel = await read('resources/views/awesome_admin/header_navigation/header_navigation_menu.blade.php');
    assert.equal([...panel.matchAll(/data-menu-unit=/g)].length, 4);
    assert.doesNotMatch(panel, /About Us|Manage Articles/);
});

test('the header draft and save include the Menu editor transport', async () => {
    const main = await read('public/assets/js/awesome-admin-header-navigation.js');
    const fullscreen = await read('public/assets/js/awesome-admin-header-navigation-fullscreen.js');
    assert.match(main, /dropdown_items/);
    assert.match(fullscreen, /dropdown_changes/);
    const menu = await read('public/assets/js/awesome-admin-header-navigation-menu.js');
    assert.match(menu, /dropdown_icons\[/);
    assert.match(menu, /dropdown_version/);
    assert.doesNotMatch(menu, /submenuLink\(|drawHeader\(/);
});
