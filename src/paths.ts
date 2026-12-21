import { lstatSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

export function preferredName(root: string, current: string, previous: string) {
  if (lstatSync(join(root, current), { throwIfNoEntry: false })) return current;

  return lstatSync(join(root, previous), { throwIfNoEntry: false })
    ? previous
    : current;
}

export function projectFile(root: string) {
  return preferredName(root, ".codeworthy.json", ".crap.json");
}

export const teamFiles = [".codeworthy-team.json", ".crap-team.json"] as const;

export function teamFile(root: string) {
  return preferredName(root, ...teamFiles);
}

export function operationalFile(root: string) {
  return preferredName(
    root,
    ".codeworthy-operational-ci.json",
    ".crap-operational-ci.json",
  );
}

export function dataDirectory() {
  const root = join(homedir(), ".local/share");

  return (
    process.env.CODEWORTHY_DATA_DIR ??
    process.env.CRAP_DATA_DIR ??
    join(root, preferredName(root, "codeworthy", "crap-mcp"))
  );
}
