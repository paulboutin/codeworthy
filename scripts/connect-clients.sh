#!/usr/bin/env bash
set -euo pipefail
data="$HOME/.local/share/codeworthy"
legacy="$HOME/.local/share/crap-mcp"
url="http://127.0.0.1:47731/mcp"
script_dir=$(cd "$(dirname "$0")" && pwd -P)
mode=${1:-connect}
cd "$HOME"
for folder in "$HOME/.agents/skills" "${CLAUDE_CONFIG_DIR:-$HOME/.claude}/skills"; do
  if [[ $mode != --check ]]; then mkdir -p "$folder"; fi
  for skill in "$script_dir"/../.agents/skills/codeworthy-*; do
    source="$data/current/.agents/skills/${skill##*/}"
    dest="$folder/${source##*/}"
    if [[ -L "$dest" && $(readlink "$dest") == "$legacy/current/.agents/skills/${skill##*/}" && -d "$legacy" && "$legacy" -ef "$data" ]]; then continue; fi
    if [[ ! -L "$dest" || $(readlink "$dest") != "$source" ]]; then
      if [[ -e "$dest" || -L "$dest" ]]; then echo "Existing skill at $dest" >&2; exit 1; fi
      if [[ $mode != --check ]]; then ln -s "$source" "$dest"; fi
    fi
    old="crap-${dest##*/codeworthy-}"
    if [[ $mode != --check && -L "$folder/$old" ]]; then
      target=$(readlink "$folder/$old")
      if [[ $target == "$data/current/.agents/skills/$old" || $target == "$legacy/current/.agents/skills/$old" ]]; then
        unlink "$folder/$old"
      fi
    fi
  done
done

if command -v codex >/dev/null; then
  if config=$(codex mcp get codeworthy --json 2>/dev/null) || config=$(codex mcp get crap_score --json 2>/dev/null); then
    node -e 'if(JSON.parse(process.argv[1]).transport.url!==process.argv[2]) throw Error("Existing Codex connection URL differs")' "$config" "$url"
  elif [[ $mode != --check ]]; then
    codex mcp add codeworthy --url "$url"
  fi
fi
if command -v claude >/dev/null; then
  if config=$(claude mcp get codeworthy 2>/dev/null) || config=$(claude mcp get crap_score 2>/dev/null); then
    if ! grep -Fxq "  URL: $url" <<< "$config"; then echo "Check existing Claude Code connection for Codeworthy" >&2; exit 1; fi
  elif [[ $mode != --check ]]; then
    claude mcp add --transport http --scope user codeworthy "$url"
  fi
fi
if command -v opencode >/dev/null; then
  # Newer clients have a noninteractive global add; 1.x uses a JSONC entry.
  help=$(opencode mcp add --help 2>&1)
  directory="${XDG_CONFIG_HOME:-$HOME/.config}/opencode"
  if [[ $help == *--global* ]]; then
    existing=$(node "$script_dir/opencode-config.mjs" "$directory" "$url" --probe)
    if [[ $existing == connected ]]; then exit 0; fi
    if [[ $mode != --check ]]; then opencode mcp add codeworthy --global --url "$url"; fi
  else
    node "$script_dir/opencode-config.mjs" "$directory" "$url" "$mode"
  fi
fi
