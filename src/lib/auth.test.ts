import { test } from "node:test";
import assert from "node:assert/strict";
import { bearerMatches } from "./auth.ts";

test("accepts only the exact Bearer key, including unequal lengths", () => {
  assert.equal(bearerMatches("Bearer s3cret", "s3cret"), true);
  for (const h of [null, "", "s3cret", "Bearer ", "Bearer s3cre", "Bearer s3cret-longer", "Basic s3cret"]) {
    assert.equal(bearerMatches(h, "s3cret"), false, String(h));
  }
});
