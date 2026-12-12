// publicKeyFromUrl decides which R2 objects a delete touches, so it must only accept our own URLs.

import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { publicKeyFromUrl } from "../src/lib/r2";

describe("publicKeyFromUrl", () => {
  const saved = process.env.R2_PUBLIC_BASE_URL;
  before(() => {
    process.env.R2_PUBLIC_BASE_URL = "https://pub-abc.r2.dev/";
  });
  after(() => {
    if (saved === undefined) delete process.env.R2_PUBLIC_BASE_URL;
    else process.env.R2_PUBLIC_BASE_URL = saved;
  });

  test("returns the key for one of our URLs", () => {
    assert.equal(publicKeyFromUrl("https://pub-abc.r2.dev/posts/u1/a.jpg"), "posts/u1/a.jpg");
  });

  test("drops a query string", () => {
    assert.equal(publicKeyFromUrl("https://pub-abc.r2.dev/posts/u1/a.jpg?v=2"), "posts/u1/a.jpg");
  });

  test("ignores other hosts, including Supabase and look-alike prefixes", () => {
    assert.equal(publicKeyFromUrl("https://x.supabase.co/storage/v1/object/public/b/posts/u1/a.jpg"), null);
    assert.equal(publicKeyFromUrl("https://pub-abc.r2.dev.evil.com/posts/u1/a.jpg"), null);
    assert.equal(publicKeyFromUrl("https://pub-abc.r2.devposts/u1/a.jpg"), null);
  });

  test("refuses traversal and escapes", () => {
    assert.equal(publicKeyFromUrl("https://pub-abc.r2.dev/posts/u1/../u2/a.jpg"), null);
    assert.equal(publicKeyFromUrl("https://pub-abc.r2.dev/posts/u1/%2e%2e/a.jpg"), null);
    assert.equal(publicKeyFromUrl("https://pub-abc.r2.dev/"), null);
  });

  test("returns null when R2 isn't configured", () => {
    delete process.env.R2_PUBLIC_BASE_URL;
    assert.equal(publicKeyFromUrl("https://pub-abc.r2.dev/posts/u1/a.jpg"), null);
    process.env.R2_PUBLIC_BASE_URL = "https://pub-abc.r2.dev/";
  });
});
