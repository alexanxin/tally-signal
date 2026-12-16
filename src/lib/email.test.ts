import { test } from "node:test";
import assert from "node:assert/strict";
import { isEmail } from "./email.ts";

test("accepts a plain address and rejects address-list syntax", () => {
  for (const ok of ["a@b.co", "first.last+tag@sub.example.org", "o'brien@x.ie"]) assert.equal(isEmail(ok), true, ok);
  // nodemailer would read these as a different recipient, which sidesteps the per-address dedupe
  for (const bad of ["x<victim@x.com", "victim@x.com>", "a,b@x.com", "(c)a@x.com", '"a"@x.com', "a;b@x.com", "nope"]) {
    assert.equal(isEmail(bad), false, bad);
  }
});
