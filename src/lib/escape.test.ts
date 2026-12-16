import { test } from "node:test";
import assert from "node:assert/strict";
import { escapeHtml } from "./escape.ts";

test("escapes the five HTML metacharacters, ampersand first", () => {
  assert.equal(escapeHtml(`<a href="x" title='y'>&</a>`), "&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;&lt;/a&gt;");
  assert.equal(escapeHtml("&lt;"), "&amp;lt;");
});

test("treats null and undefined as empty", () => {
  assert.equal(escapeHtml(null), "");
  assert.equal(escapeHtml(undefined), "");
});
