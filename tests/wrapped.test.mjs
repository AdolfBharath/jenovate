import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { story, displayValue, cardMetrics } from "../src/services/wrappedStory.js";

test("Wrapped chapters have unique labels and local artwork", () => {
  assert.equal(story.length, 12);
  assert.equal(new Set(story.map(item => item.label)).size, story.length);
  for (const item of story) {
    assert.ok(existsSync(new URL("../public" + item.src.split("?")[0], import.meta.url)), item.src);
    assert.ok(item.alt);
    if (item.value) assert.ok(item.alt.includes(displayValue(item)));
  }
});

test("Wrapped card keeps the published totals", () => {
  assert.deepEqual(cardMetrics
    .map(item => displayValue(item) + " " + item.accent), [
      "2,000+ learners", "8,640 hours", "25+ courses", "5,000+ sessions",
      "60+ mentors", "200+ batches", "25+ college partners", "20+ workshops",
    ]);
});
