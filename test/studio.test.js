import assert from "node:assert/strict";
import { test } from "node:test";
import { makeSession, onRequest, validSession } from "../functions/studio/[[path]].js";

import { client } from "../studio/client.js";

const password = "correct horse battery";
// Enough of D1 for the checks that happen before any data is read.
const statement = { bind: () => statement, run: async () => ({}), first: async () => ({ count: 0 }), all: async () => ({ results: [] }) };
const DB = { prepare: () => statement, batch: async () => [] };
const ask = (path, options = {}, env = { DB, STUDIO_PASSWORD: password }) =>
  onRequest({
    env,
    request: new Request("https://site.test/studio/" + path.join("/"), options),
    params: { path },
  });

test("a session works until it expires, and only with its own password", async () => {
  const cookie = "studio=" + (await makeSession(password, 0));
  assert.ok(await validSession(password, cookie, 1000));
  assert.ok(!(await validSession(password, cookie, 31 * 864e5)));
  assert.ok(!(await validSession("another password", cookie, 1000)));
  assert.ok(!(await validSession(password, cookie.replace("studio=2", "studio=9"), 1000)));
});

test("nothing is shown without signing in", async () => {
  assert.equal((await ask(["api", "all"])).status, 401);
  assert.match(await (await ask([])).text(), /type="password"/);
});

test("stays closed until a long password is set", async () => {
  assert.equal((await ask([], {}, { DB })).status, 503);
  assert.equal((await ask([], {}, { DB, STUDIO_PASSWORD: "short" })).status, 503);
});

test("another site cannot send changes", async () => {
  const headers = { Origin: "https://evil.example", Cookie: "studio=" + (await makeSession(password)) };
  assert.equal((await ask(["api", "review", "a"], { method: "PUT", headers, body: "{}" })).status, 403);
});

test("the browser script is valid", () => {
  assert.doesNotThrow(() => new Function(client));
});

test("a wrong password is refused", async () => {
  const body = new URLSearchParams({ password: "nope" });
  const reply = await ask(["login"], { method: "POST", headers: { Origin: "https://site.test" }, body });
  assert.equal(reply.status, 401);
  assert.equal(reply.headers.get("Set-Cookie"), null);
});
