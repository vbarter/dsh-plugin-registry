// Run with node --test scripts/test-discovery-description.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { localizedDescription, pluginDescription } from "./discovery-description.mjs";

const pair = { zh: "整理标签", en: "Organize tabs" };
const pkg = (summary) => ({ description: pair.en, dsh: { catalog: { summary } } });
const live = { id: "demo/tabs", description: pair };
const stored = {
  id: live.id,
  source: "discovered",
  description: { zh: pair.en, en: pair.en },
};

test("take each locale from the manifest, trimming text and ignoring extra keys", () => {
  assert.deepEqual(pluginDescription(pkg({ zh: " 整理标签 ", en: " Organize tabs ", fr: "Onglets" })), pair);
  assert.deepEqual(pluginDescription(pkg({ zh: pair.zh })), pair);
  assert.deepEqual(pluginDescription({ dsh: { catalog: { summary: { en: pair.en } } } }, pair.zh), pair);
});

test("missing, malformed and garbled summaries keep the original fallback", () => {
  for (const s of [null, "tabs", [], { zh: 42, en: {} }, { zh: " ", en: "????????" }]) {
    assert.deepEqual(pluginDescription(pkg(s), "repo"), stored.description);
  }
  assert.deepEqual(pluginDescription(null, pair.en), stored.description);
  assert.deepEqual(pluginDescription({ description: "????????" }, pair.en), stored.description);
});

test("upgrade matching duplicate descriptions once, in either language", () => {
  for (const text of [pair.en, pair.zh]) {
    const old = { ...stored, description: { zh: text, en: text } };
    const description = localizedDescription(old, live);
    assert.deepEqual(description, pair);
    assert.equal(localizedDescription({ ...old, description }, live), description);
  }
});

test("skip curated, unrelated, edited and already localized entries", () => {
  for (const row of [
    { ...stored, source: "curated" },
    { ...stored, id: "demo/tabs-extra" },
    { ...stored, description: "Editorial" },
    { ...stored, description: { zh: "Note", en: "Note" } },
    { ...stored, description: { zh: "编者按", en: pair.en } },
  ]) {
    assert.equal(localizedDescription(row, live), row.description);
  }
  assert.equal(localizedDescription(stored, stored), stored.description);
});
