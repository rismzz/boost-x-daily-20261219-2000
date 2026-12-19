// Boost X daily entry (2026-12-19 edition).
// POSTS.json lists 1-4 public X posts from one account; each post quotes
// or directly replies to a different recent @makefunai post, carries a
// play code, and the same account likes the post it answers. This script
// validates the list shape before the entry is handed to the grader,
// which reads the posts themselves from X's public view.
import { readFileSync } from "node:fs";

const here = new URL("./POSTS.json", import.meta.url);
const parsed: unknown = JSON.parse(readFileSync(here, "utf8"));
const posts: unknown =
  parsed !== null && typeof parsed === "object"
    ? (parsed as { posts?: unknown }).posts
    : undefined;

if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  console.error("POSTS.json must list between 1 and 4 post URLs");
  process.exit(1);
}

const ids = new Set<string>();
let account = "";
for (const entry of posts) {
  if (typeof entry !== "string") {
    console.error("every post must be a URL string");
    process.exit(1);
  }
  if (entry.includes("PLACEHOLDER")) {
    console.error("placeholder not replaced yet: add real post URLs");
    process.exit(1);
  }
  const match = entry.match(
    /^https:\/\/(?:x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15})\/status\/(\d{5,25})\/?$/,
  );
  if (!match) {
    console.error(`not an X post URL: ${entry}`);
    process.exit(1);
  }
  const [, handle, id] = match;
  if (account && handle.toLowerCase() !== account) {
    console.error("all posts must come from a single X account");
    process.exit(1);
  }
  account = handle.toLowerCase();
  if (ids.has(id)) {
    console.error(`duplicate post id: ${id}`);
    process.exit(1);
  }
  ids.add(id);
}

console.log(posts.join("\n"));
