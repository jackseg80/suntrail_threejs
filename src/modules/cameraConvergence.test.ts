import { describe, it, expect } from 'vitest';
import path from 'node:path';
import process from 'node:process';
import { setup } from '../test/cameraConvergenceHarness.mjs';
// npm test runs from the project root; no machine or experiment path is used.
const reference = path.resolve(
    process.cwd(),
    'src/test/fixtures/camera-auto-tilt-reference.txt'
);
const candidate = path.resolve(process.cwd(), 'src/modules/scene.ts');
describe('Reference auto-tilt stalled convergence characterization', () => {
    it('keeps the 3D transition and render request active while the actual camera stops moving', () => {
        const h = setup(reference),
            states = [];
        try {
            for (let i = 0; i < 400; i++) states.push(h.step());
            expect(
                states.slice(-100).every((s) => s.requested && s.transition)
            ).toBe(true);
            expect(states.slice(-100).every((s) => !s.changed)).toBe(true);
            expect(states.at(-1)!.angle).toBeCloseTo(0.6645669105212306, 10);
        } finally {
            h.close();
        }
    });
    it('keeps requesting an idle tilt update with no actual angular movement', () => {
        const h = setup(reference, { transition: false }),
            states = [];
        try {
            for (let i = 0; i < 400; i++) states.push(h.step());
            expect(
                states.slice(-100).every((s) => s.requested && !s.changed)
            ).toBe(true);
        } finally {
            h.close();
        }
    });
});

describe('Candidate auto-tilt with real MapControls', () => {
    it('finishes the transition and stops requesting renders after settling', () => {
        const h = setup(candidate),
            states = [];
        try {
            for (let i = 0; i < 400; i++) states.push(h.step());
            expect(states.some((s) => s.changed)).toBe(true);
            expect(
                states
                    .slice(-100)
                    .every((s) => !s.requested && !s.transition && !s.changed)
            ).toBe(true);
            expect(states.at(-1)!.angle).toBeLessThan(0.5);
            expect(states.at(-1)!.min).toBe(0.05);
            expect(states.at(-1)!.max).toBeGreaterThan(states.at(-1)!.angle);
        } finally {
            h.close();
        }
    });
    for (const zoom of [11, 12, 13, 14, 15, 16, 17, 18])
        it('converges with valid manual limits at zoom ' + zoom, () => {
            const h = setup(candidate, { zoom, angle: 0.8, height: 4000 }),
                states = [];
            try {
                for (let i = 0; i < 600; i++) states.push(h.step());
                expect(
                    states.every(
                        (s) => Number.isFinite(s.angle) && s.min <= s.max
                    )
                ).toBe(true);
                expect(states.at(-1)!.transition).toBe(false);
                expect(states.at(-1)!.requested).toBe(false);
                expect(states.at(-1)!.angle).toBeGreaterThanOrEqual(
                    0.05 - 1e-12
                );
                expect(states.at(-1)!.angle).toBeLessThanOrEqual(
                    h.limit(zoom, 4000) + 1e-12
                );
            } finally {
                h.close();
            }
        });
    it('reaches the same final view after different ground arrival schedules', () => {
        const final = [];
        for (const delay of [0, 20, 100, 250]) {
            const h = setup(candidate);
            try {
                h.setHeight(0);
                for (let i = 0; i < 700; i++) {
                    if (i === delay) h.setHeight(1724.4021885047205);
                    h.step();
                }
                final.push(h.camera.position.toArray());
            } finally {
                h.close();
            }
        }
        for (const p of final)
            for (let i = 0; i < 3; i++)
                expect(p[i]).toBeCloseTo(final[0][i], 7);
    });
    it('yields immediately to a gesture and restores the manual polar range', () => {
        const h = setup(candidate);
        try {
            h.step();
            h.state.isUserInteracting = true;
            const before = h.controls.getPolarAngle(),
                s = h.step();
            expect(s.transition).toBe(false);
            expect(s.requested).toBe(false);
            expect(s.angle).toBeCloseTo(before, 12);
            expect(s.min).toBe(0.05);
            expect(s.max).toBe(h.limit(14, 1724.4021885047205));
        } finally {
            h.close();
        }
    });
    it('does not constrain flyTo or retain a temporary clamp between frames', () => {
        const h = setup(candidate);
        try {
            h.step();
            expect(h.controls.maxPolarAngle).toBeGreaterThan(
                h.controls.minPolarAngle
            );
            h.state.isFlyingTo = true;
            const before = h.controls.getPolarAngle(),
                s = h.step();
            expect(s.requested).toBe(false);
            expect(s.angle).toBeCloseTo(before, 12);
        } finally {
            h.close();
        }
    });
    it('preserves the vertical 2D transition and clears its flag', () => {
        const h = setup(candidate, { mode2D: true, angle: 0.6 });
        try {
            let s!: ReturnType<typeof h.step>;
            for (let i = 0; i < 400; i++) s = h.step();
            expect(s.transition).toBe(false);
            expect(s.requested).toBe(false);
            expect(s.angle).toBeLessThan(1e-5);
            expect(s.min).toBe(0);
            expect(s.max).toBe(0);
        } finally {
            h.close();
        }
    });
    it('stays stable over fifty 2D/3D cycles without moving the target or radius', () => {
        const h = setup(candidate),
            target = h.controls.target.toArray(),
            distance = h.camera.position.distanceTo(h.controls.target);
        try {
            for (let i = 0; i < 50; i++) {
                for (const mode2D of [true, false]) {
                    h.state.IS_2D_MODE = mode2D;
                    h.state.isTiltTransitioning = true;
                    let s!: ReturnType<typeof h.step>;
                    for (let j = 0; j < 600; j++) s = h.step();
                    expect(s.transition).toBe(false);
                    expect(s.requested).toBe(false);
                }
            }
            expect(h.controls.target.toArray()).toEqual(target);
            expect(h.camera.position.distanceTo(h.controls.target)).toBeCloseTo(
                distance,
                6
            );
        } finally {
            h.close();
        }
    });
});
