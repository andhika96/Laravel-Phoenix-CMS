import assert from 'node:assert/strict';
import { setTimeout as sleep } from 'node:timers/promises';

const next = [32, 44, 23, 15, 7, 3, 1];
const second = [28, 40, 19, 6, 3, 1];
const third = [31, 46, 20, 6, 2];
const reverse = [-24, -36, -19, -8, -3, -1];
export const nativeDeltas = [12, 20, 34, 45, 48, 40, 33, 28, 23, 17, 12, 8, 7, 6, 5, 4, 3, 3, 2, 2, 2, 1, 1, 1, 1];

const scenarios = [
    { name: 'momentum', start: 0, deltas: nativeDeltas, expected: [1] },
    { name: 'small opposite rebound', start: 0, deltas: [...next, -2, -3, -1, 1, 2], expected: [1] },
    { name: 'three fast swipes', start: 0, deltas: [...next, ...second, ...third], expected: [1, 2, 0] },
    { name: 'immediate reverse', start: 0, deltas: [...next, -9, -13, -30, -15, -4, -1], expected: [1, 0] },
    { name: 'fast swipes then reverse', start: 0, deltas: [...next, ...second, ...third, ...reverse], expected: [1, 2, 0, 2] },
    { name: 'last to first then first to last', start: 2, deltas: [...next, ...reverse], expected: [0, 2] },
    { name: 'second swipe during transition after idle gap', start: 0,
        deltas: [32, 18, 3, 38, 20, 3], offsets: [0, 16, 32, 300, 316, 332], expected: [1, 2] },
    { name: 'native pixel wheel', start: 2, expected: [0], native: true },
    { name: 'line mouse wheel at the loop', start: 0, deltas: [-3], deltaMode: 1, expected: [2] },
    { name: 'native loop and immediate reverse', start: 2, deltas: [...next, ...reverse], expected: [0, 2], native: true },
    { name: 'native fast swipes then reverse', start: 0, deltas: [...next, ...second, ...reverse], expected: [1, 2, 1], native: true },
];

export const reversalChecks = scenarios.slice(-2).map(scenario => scenario.name);

function attachTrace() {
    const slider = document.querySelector('#ph-app-coverimage .splide-vertical');
    const track = slider.querySelector('.splide__track');
    const slides = track.querySelector('.splide__list');
    const dots = [...slider.querySelectorAll('.splide__pagination__page')];
    const current = () => dots.findIndex(dot => dot.classList.contains('is-active'));
    let previous = current();
    let trace;
    new MutationObserver(() => {
        const index = current();
        if (index >= 0 && index !== previous && trace) trace.moves.push(index);
        if (index >= 0) previous = index;
    }).observe(slider.querySelector('.splide__pagination'), { subtree: true, attributes: true, attributeFilter: ['class'] });

    for (const name of ['transitionrun', 'transitioncancel', 'transitionend']) {
        slides.addEventListener(name, event => {
            if (trace && event.target === slides && event.propertyName.endsWith('transform')) trace[name]++;
        });
    }

    track.addEventListener('wheel', event => {
        if (trace) trace.wheel.push({ trusted: event.isTrusted, mode: event.deltaMode, delta: event.deltaY, time: Math.round(event.timeStamp) });
    });

    function checkFrames() {
        if (!trace) return;
        const box = track.getBoundingClientRect();
        let coveredTo = box.top;
        const slideRects = [...slides.children].map(slide => slide.getBoundingClientRect()).sort((a, b) => a.top - b.top);
        for (const rect of slideRects) {
            if (rect.top > coveredTo + 1) break;
            coveredTo = Math.max(coveredTo, rect.bottom);
        }
        trace.frames++;
        if (coveredTo < box.bottom - 1) trace.blankFrames++;
        requestAnimationFrame(checkFrames);
    }

    window.sliderAudit = {
        current,
        go(index) { if (current() !== index) dots[index].click(); },
        activeTransition() { return slides.getAnimations().some(animation => animation.playState === 'running'); },
        progress() { return trace.transitionend; },
        start() {
            trace = { moves: [], wheel: [], transitionrun: 0, transitionend: 0, transitioncancel: 0, frames: 0, blankFrames: 0, initialScroll: scrollY };
            requestAnimationFrame(checkFrames);
        },
        burst({ deltas, offsets, deltaMode = 0 }) {
            return new Promise(resolve => {
                const start = performance.now();
                for (const [index, deltaY] of deltas.entries()) {
                    const offset = offsets ? offsets[index] : 16 * index;
                    setTimeout(() => {
                        const event = new WheelEvent('wheel', { deltaY, deltaMode, bubbles: true, cancelable: true });
                        // Use a known gesture clock even when the browser's timer scheduling varies.
                        Object.defineProperty(event, 'timeStamp', { value: start + offset });
                        track.dispatchEvent(event);
                        if (index === deltas.length - 1) resolve();
                    }, offset);
                }
            });
        },
        finish() {
            const result = { ...trace, finalScroll: scrollY };
            trace = null;
            return result;
        },
    };
    return dots.length;
}

export async function runScenarios(evaluate, sendNativeWheel, names, onCase = () => {}) {
    const count = await evaluate(attachTrace);
    assert.equal(count, 3, 'Expected the three saved homepage slides');
    const results = [];
    for (const scenario of scenarios) {
        if (names && !names.includes(scenario.name)) continue;
        const { name, expected, start, native } = scenario;
        for (let attempt = 0; attempt < 3; attempt++) {
            await evaluate(index => window.sliderAudit.go(index), start);
            const settled = await waitFor(evaluate, index => window.sliderAudit.current() === index && !window.sliderAudit.activeTransition(), start);
            if (settled) break;
        }
        assert.equal(await evaluate(() => window.sliderAudit.current()), start, name + ' initial slide');
        await evaluate(() => window.sliderAudit.start());
        if (native) await sendNativeWheel(scenario.deltas ?? nativeDeltas);
        else await evaluate(parameters => window.sliderAudit.burst(parameters), scenario);
        await waitFor(evaluate, length => window.sliderAudit.progress() >= length && !window.sliderAudit.activeTransition(), expected.length);
        await sleep(120);
        const trace = await evaluate(() => window.sliderAudit.finish());
        const failures = [];
        for (const [observed, target, label] of [[trace.moves, expected, 'slide sequence'],
            [trace.transitioncancel, 0, 'cancelled transition'], [trace.transitionend, expected.length, 'completed transitions'],
            [trace.blankFrames, 0, 'blank track frames'], [trace.finalScroll, trace.initialScroll, 'page scroll']]) {
            try { assert.deepEqual(observed, target); }
            catch { failures.push({ label, observed, expected: target }); }
        }
        if (native && !trace.wheel.some(event => event.trusted)) failures.push({ label: 'no trusted wheel events' });
        const result = { name, start: start + 1, expected, trace, passed: failures.length === 0, failures };
        results.push(result);
        onCase(result);
    }
    return results;
}

async function waitFor(evaluate, test, arg) {
    const deadline = Date.now() + 4200;
    while (Date.now() < deadline) {
        if (await evaluate(test, arg)) return true;
        await sleep(95);
    }
    return false;
}
