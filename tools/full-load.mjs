// Use actual seat anchors. The two transport stations always open at the rear.
import { audit } from "./platform-audit.mjs";
import assert from "node:assert/strict";
for (let k = 14; k <= 30; k++) {
  for (const offset of [20, 30].includes(k) ? [0] : [0, -4, 4]) {
    const { overlaps, peakStep, samples } = audit(k, offset);
    console.log(JSON.stringify({ k, offset, overlaps, peakStep, samples }));
    assert(samples > 0 && peakStep < 0.18);
    assert.equal(overlaps, 0);
  }
}
