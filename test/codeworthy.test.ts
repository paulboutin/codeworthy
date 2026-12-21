import { git, repository } from "../src/files.ts";
import { fingerprint } from "../src/coverage.ts";
import {
  qualityPolicy,
  saveCapture,
  updatePolicy,
} from "../src/quality-policy.ts";
import { existsSync, symlinkSync } from "node:fs";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

test("OpenCode registers Codeworthy once and reuses an existing local connection", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "codeworthy-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const url = "http://127.0.0.1:47731/mcp";
  const file = join(dir, "opencode.json");

  const connect = (mode = "connect") =>
    execFileSync(
      process.execPath,
      ["scripts/opencode-config.mjs", dir, url, mode],
      {
        stdio: "pipe",
      },
    );

  connect();
  connect();
  const entry = { type: "remote", url, enabled: true };
  assert.deepEqual(JSON.parse(readFileSync(file, "utf8")), {
    mcp: { codeworthy: entry },
  });
  const previous = JSON.stringify({ mcp: { crap_score: entry } });
  writeFileSync(file, previous);
  connect();
  assert.equal(readFileSync(file, "utf8"), previous);

  for (const name of ["codeworthy", "crap_score"]) {
    const conflict = JSON.stringify({
      mcp: { [name]: { ...entry, url: "https://example.org/" } },
    });

    writeFileSync(file, conflict);
    assert.throws(() => connect("--check"), /entry differs/);
    assert.equal(readFileSync(file, "utf8"), conflict);
  }
});

test("project settings use the Codeworthy file first and reject an invalid replacement", (t) => {
  const root = mkdtempSync(join(tmpdir(), "codeworthy-config-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  git(root, "init");
  const file = join(root, ".codeworthy.json");
  writeFileSync(join(root, ".crap.json"), '{"suite":"legacy"}');
  assert.equal(repository(root).config.suite, "legacy");
  writeFileSync(file, '{"suite":"current"}');
  assert.equal(repository(root).config.suite, "current");
  writeFileSync(file, "{");
  assert.throws(() => repository(root), SyntaxError);
  rmSync(file);
  symlinkSync(".crap.json", file);
  assert.throws(() => repository(root), /no symlinks/);
});

test("new team manifests use Codeworthy and legacy teams retain settings and history", (t) => {
  const root = mkdtempSync(join(tmpdir(), "codeworthy-team-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  git(root, "init");
  const repo = repository(root);
  const file = join(root, ".codeworthy-team.json");
  const legacy = join(root, ".crap-team.json");
  const initial = fingerprint(repo);
  saveCapture(repo, qualityPolicy(repo).revision, null);
  const saved = JSON.parse(readFileSync(file, "utf8"));
  assert.ok(saved.settings.rules.includes("codeworthy/no-comments"));
  assert.equal(fingerprint(repo), initial);
  rmSync(file);
  saved.settings.rules = ["crap/no-comments"];
  writeFileSync(legacy, JSON.stringify(saved));
  const previous = qualityPolicy(repo);
  assert.deepEqual(previous.settings.rules, ["codeworthy/no-comments"]);
  updatePolicy(repo, {
    revision: previous.revision,
    settings: { ...previous.settings, minCoverage: 52 },
  });
  assert.equal(
    JSON.parse(readFileSync(legacy, "utf8")).settings.minCoverage,
    52,
  );
  assert.ok(!existsSync(file));
  assert.equal(fingerprint(repo), initial);
  writeFileSync(file, JSON.stringify(saved));
  assert.equal(qualityPolicy(repo).settings.minCoverage, 0);
});
