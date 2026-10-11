import test from 'node:test';
import assert from 'node:assert/strict';
import { validCampaign, order } from './pairing.mjs';
import { runNative } from './native-run.mjs';
test('new coordinator refuses old campaign names and human authorizations before preparation/ADB', async () => {
    assert.deepEqual(order, ['reference', 'candidate']);
    assert(
        validCampaign(
            'native-v1-prefilter-profile',
            '--authorized-prefilter-profile-comparison'
        )
    );
    for (const [name, authorization] of [
        ['native-v1-phase-summary', '--authorized-phase-summary-comparison'],
        [
            'native-v1-prefilter-profile',
            '--authorized-phase-summary-comparison',
        ],
        [
            '../native-v1-prefilter-profile',
            '--authorized-prefilter-profile-comparison',
        ],
        ['native-v1-prefilter-profile', 'go'],
    ])
        await assert.rejects(runNative(name, authorization), /authorization/);
});
