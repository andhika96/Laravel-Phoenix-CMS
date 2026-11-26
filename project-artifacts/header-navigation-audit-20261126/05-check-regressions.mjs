import { readFile } from 'node:fs/promises';

const read = async file => JSON.parse(await readFile(new URL(file, import.meta.url), 'utf8'));
const readings = await read('01-margin.json');
const editor = await read('02-editor-runtime.json');
const backend = await read('03-isolated-backend.json');
const frontend = await read('04-frontend-measurements.json');
const failures = [];

for (const sample of readings.measurements) {
    if (sample.behavior === 'stay') continue;
    if (sample.atTop.containerTop !== 24 || sample.afterScroll.containerTop !== 24
        || sample.atTop.containerBottom !== 16 || sample.afterScroll.containerBottom !== 16
        || sample.afterScroll.position !== sample.behavior) {
        failures.push(`Preview ${sample.device}/${sample.widthMode ?? 'fluid'}: ${sample.behavior} -> ${sample.afterScroll.position}, top ${sample.atTop.containerTop}/${sample.afterScroll.containerTop}, bottom ${sample.atTop.containerBottom}/${sample.afterScroll.containerBottom}`);
    }
}
for (const [surface, checks] of [['Editor', editor.checks], ['SQLite', backend], ['Frontend', frontend.checks]]) {
    failures.push(...checks.filter(check => check.pass !== true).map(check => `${surface}: ${check.name}`));
}
console.log(JSON.stringify({
    previewScrollCases: readings.measurements.length, editorChecks: editor.checks.length,
    backendChecks: backend.length, frontendChecks: frontend.checks.length, failures
}, null, 2));
if (failures.length) process.exitCode = 1;
