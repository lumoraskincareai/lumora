// publicAvatarUrl decides whose photo appears next to posts and comments.

import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { publicAvatarUrl } from "../src/lib/avatar";

const base = "https://pub-abc.r2.dev";

describe("publicAvatarUrl", () => {
  test("returns a photo the user uploaded", () => {
    const url = `${base}/posts/u1/avatar-123.jpg`;
    assert.equal(publicAvatarUrl(url, "u1"), url);
  });

  test("hides a Google account picture, so those users keep initials", () => {
    assert.equal(publicAvatarUrl("https://lh3.googleusercontent.com/a/abc=s96-c", "u1"), null);
  });

  test("hides another user's file, or a post photo that isn't an avatar", () => {
    assert.equal(publicAvatarUrl(`${base}/posts/u2/avatar-123.jpg`, "u1"), null);
    assert.equal(publicAvatarUrl(`${base}/posts/u1/123.jpg`, "u1"), null);
  });

  test("null and empty mean no photo", () => {
    assert.equal(publicAvatarUrl(null, "u1"), null);
    assert.equal(publicAvatarUrl(undefined, "u1"), null);
    assert.equal(publicAvatarUrl("", "u1"), null);
  });
});
