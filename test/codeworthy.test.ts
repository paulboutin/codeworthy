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
