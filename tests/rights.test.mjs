// Checks the rights desk: the rule engine, the registered actions and the reads the bridge
// shares with other sites. No LLM is called.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { ActionRegistry } from "../runtime/actions.js";
import { StubDocument } from "./stub_document.mjs";
import { Rights } from "../rights.js";

const BASE = "https://changgi.github.io/holding-rights";
const NETWORK = "holding_rights";

globalThis.document = StubDocument.fromHtml(
  await readFile(new URL("../index.html", import.meta.url), "utf8"),
  `${BASE}/`,
);

const data = JSON.parse(await readFile(new URL("../data/holders.json", import.meta.url), "utf8"));
Rights.data = data;

const { registerActions } = await import("../site-actions.js");
const bridge = await import("../bridge/bridge-actions.js");
const manifest = JSON.parse(await readFile(new URL("../agent-manifest.json", import.meta.url), "utf8"));

async function registry(register) {
  const reg = new ActionRegistry();
  await register({ register: reg.register.bind(reg, { base: BASE, network: NETWORK }) });
  return reg;
}

function ref(reg, name) {
  for (const entry of reg.catalog({ base: BASE, network: NETWORK })) {
    if (entry.name === name) return entry.ref;
  }
  throw new Error(`${name} is not registered`);
}

async function call(reg, name, args) {
  try {
    const plan = reg.prepare({ kind: "action", action: ref(reg, name), arguments: args || {} });
    const receipts = await reg.execute(plan, async () => true, "test");
    return receipts?.[0] || { status: "cancelled" };
  } catch (error) {
    return { status: "failed", reason: String(error.message) };
  }
}

test("the published data carries the rules this site applies", () => {
  assert.equal(data.holders.length, 7);
  assert.equal(data.rules.text.licence, "CC BY 4.0");
  assert.equal(data.rules.image.allowed, false);
  assert.match(data.corpus.fingerprint, /^sha256:5fe988/);
});

test("lookup finds a holder by its exact name and by part of it", () => {
  const exact = Rights.lookup("경주 옥산 여주이씨 독락당");
  assert.equal(exact.ok, true);
  assert.equal(exact.holder.creditLine, "경주 옥산 여주이씨 독락당 소장 · 한국학중앙연구원 한국고문서자료관");
  const partial = Rights.lookup("독락당");
  assert.equal(partial.ok, true);
  assert.equal(partial.holder.name, "경주 옥산 여주이씨 독락당");
});

test("an unpublished holder is refused with near names, never guessed", () => {
  const missing = Rights.lookup("한국학중앙연구원 장서각");
  assert.equal(missing.ok, false);
  assert.match(missing.reason, /게시하지 않은 소장처/);
  assert.ok(Array.isArray(missing.candidates));
});

test("text alone is allowed under CC BY 4.0; an image always needs the holder", () => {
  const textOnly = Rights.check("안동 오천 광산김씨 후조당 김부필", ["text"]);
  assert.equal(textOnly.ok, true);
  assert.equal(textOnly.verdict, "text-only");
  assert.deepEqual(textOnly.allowed, ["text"]);
  assert.deepEqual(textOnly.needsConsent, []);

  const withImage = Rights.check("안동 오천 광산김씨 후조당 김부필", ["text", "image"]);
  assert.equal(withImage.verdict, "consent-needed");
  assert.deepEqual(withImage.needsConsent, ["image"]);
  assert.match(withImage.reasons.join(" "), /소장처의 동의/);

  const none = Rights.check("안동 오천 광산김씨 후조당 김부필", []);
  assert.equal(none.ok, false);
  assert.match(none.reason, /쓰임/);
});

test("every action in the manifest is registered, and the bridge shares exactly three reads", async () => {
  const page = await registry(registerActions);
  for (const name of manifest.actions.agentTools) {
    assert.ok(ref(page, name), `${name} registered on the page`);
  }
  const bridgeReg = await registry(bridge.registerActions);
  const shared = bridgeReg.catalog({ base: BASE, network: NETWORK });
  assert.deepEqual(shared.map((entry) => entry.name).sort(), ["check_citation", "get_rights_state", "lookup_holder"]);
  for (const entry of shared) {
    assert.equal(entry.effect, "read", `${entry.name} only reads`);
  }
});

test("the page actions answer with the same verdict the engine gives", async () => {
  const reg = await registry(registerActions);
  const state = await call(reg, "get_rights_state");
  assert.equal(state.status, "succeeded");
  assert.equal(state.result.publishedHolders.length, 7);

  const looked = await call(reg, "lookup_holder", { name: "서귀포 사계 진주강씨" });
  assert.equal(looked.result.ok, true);

  const checked = await call(reg, "check_citation", { holder: "서귀포 사계 진주강씨", uses: ["text", "image"] });
  assert.equal(checked.result.verdict, "consent-needed");
  assert.match(checked.result.creditLine, /서귀포 사계 진주강씨 소장/);
});

test("the bridge reads work without a page, for any caller", async () => {
  const reg = await registry(bridge.registerActions);
  const state = await call(reg, "get_rights_state");
  assert.equal(state.status, "succeeded");
  assert.equal(state.result.publishedHolders.length, 7);
  const checked = await call(reg, "check_citation", { holder: "부안 우반 부안김씨", uses: ["image"] });
  assert.equal(checked.status, "succeeded");
  assert.equal(checked.result.verdict, "consent-needed");
  const refused = await call(reg, "lookup_holder", { name: "없는 소장처" });
  assert.equal(refused.result.ok, false);
});
