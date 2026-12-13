import assert from "node:assert/strict";
import { after, test } from "node:test";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";

const vite = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
});
after(() => vite.close());

const { sendEnquiry } = await vite.ssrLoadModule("/src/contact.js");
const { default: App } = await vite.ssrLoadModule("/src/App.jsx");

const fields = {
  name: "Alex",
  email: "alex@example.com",
  service: "Not sure yet",
  message: "A project idea to discuss.",
  botcheck: "",
};

test("page renders and every in-page link has a target", () => {
  const html = renderToString(createElement(App));
  const targets = [...html.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]);
  assert.ok(targets.length > 0);
  for (const id of new Set(targets)) assert.ok(html.includes(`id="${id}"`), `missing #${id}`);
});

test("rejects a message that is too short", async () => {
  await assert.rejects(sendEnquiry({ ...fields, message: "   hi   " }, {}), /at least 10/);
});

test("says so when no delivery method is configured", async () => {
  await assert.rejects(sendEnquiry(fields, {}), /not set up/);
});

test("hands off to the mail app when only an address is configured", async () => {
  let url;
  const result = await sendEnquiry(fields, { email: "team@example.com", open: (u) => (url = u) });
  assert.equal(result, "opened");
  assert.match(url, /^mailto:team@example\.com\?subject=/);
});

test("reports a failed delivery", async (t) => {
  t.mock.method(globalThis, "fetch", async () => ({ ok: false }));
  await assert.rejects(sendEnquiry(fields, { accessKey: "key" }), /couldn’t send/);
});
