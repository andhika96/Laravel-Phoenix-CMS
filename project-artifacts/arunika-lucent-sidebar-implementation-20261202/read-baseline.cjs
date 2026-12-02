// Serve the backup copies to the static Node tests without rolling back the working tree.
const fs = require('node:fs');
const path = require('node:path');
const {fileURLToPath} = require('node:url');
const {syncBuiltinESMExports} = require('node:module');

const read = fs.readFileSync;
const backups = [
    '20261202_160350_shared_sidebar_hover',
    '20261202_155434_lucent_sidebar',
];
const sourcePaths = new Map();
for (const backup of backups) {
    const manifest = path.join(__dirname,'backups',backup,'manifest.json');
    for (const item of JSON.parse(read(manifest,'utf8').replace(/^\uFEFF/, ''))) {
        sourcePaths.set(path.resolve(item.source).toLowerCase(),item.backup);
    }
}
fs.readFileSync = (file, ...options) => {
    if (file instanceof URL) file = fileURLToPath(file);
    const backup = typeof file === 'string' && sourcePaths.get(path.resolve(file).toLowerCase());
    return read(backup || file, ...options);
};
syncBuiltinESMExports();
