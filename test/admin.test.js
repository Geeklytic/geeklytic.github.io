import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanContent, isLocalRequest, publicContent } from "../admin-plugin.js";

const review = { id: "1", client_name: "Alex", company: "", quote: "Good.", rating: "5" };

test("rejects content with a bad rating", () => {
  assert.throws(
    () => cleanContent({ projects: [], reviews: [{ ...review, rating: 9 }] }),
    /1 to 5/,
  );
});

test("keeps drafts out of the site", () => {
  const content = cleanContent({
    projects: [],
    reviews: [review, { ...review, id: "2", published: true }],
  });
  assert.deepEqual(
    publicContent(content).reviews.map((r) => r.id),
    ["2"],
  );
});

test("only the local admin page may write", () => {
  const request = (host, origin, remoteAddress = "127.0.0.1") => ({
    method: "POST",
    headers: { host, origin },
    socket: { remoteAddress },
  });
  assert.ok(isLocalRequest(request("localhost:5173", "http://localhost:5173")));
  assert.ok(!isLocalRequest(request("localhost:5173", "https://example.com")));
  assert.ok(!isLocalRequest(request("example.com", "http://example.com")));
  assert.ok(!isLocalRequest(request("localhost:5173", "http://localhost:5173", "192.168.1.9")));
});

test("only web addresses are accepted as project links", () => {
  const project = { id: "1", title: "App", category: "Everyday solutions", description: "Text." };
  const clean = (link) => cleanContent({ projects: [{ ...project, link }], reviews: [] });
  assert.equal(clean("https://example.com").projects[0].link, "https://example.com");
  assert.throws(() => clean("javascript:alert(1)"), /https/);
});
