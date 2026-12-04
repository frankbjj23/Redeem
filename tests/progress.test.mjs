import assert from 'node:assert/strict';
import {reviewProgress} from '../dist/review-progress.js';

const flags = statuses => statuses.map((status, i) => ({id: String(i), status}));
assert.deepEqual(reviewProgress(), {total:0, reviewed:0, verified:0, dismissed:0, remaining:0, percentage:0});
assert.equal(reviewProgress(flags(['Unreviewed', 'Needs more records'])).percentage, 0);
const mixed = reviewProgress(flags(['Verified by reviewer', 'Dismissed', 'Needs more records', 'Unreviewed']));
assert.deepEqual(mixed, {total:4, reviewed:2, verified:1, dismissed:1, remaining:2, percentage:50});
assert.equal(reviewProgress(flags(['Verified by reviewer', 'Dismissed'])).percentage, 100);
assert.equal(reviewProgress(flags(['Verified by reviewer', 'Dismissed', 'Unreviewed'])).percentage, 67);
// Finding more cues does not invent legal confidence, and an open issue prevents 100%.
assert.equal(reviewProgress(flags([...Array(250).fill('Verified by reviewer'), 'Unreviewed'])).percentage, 99);
assert.equal(reviewProgress(flags(Array(20).fill('Unreviewed'))).percentage, 0);
console.log('PASS: review queue completion, pending records, dismissed issues, new issues, and honest 100% boundary.');
