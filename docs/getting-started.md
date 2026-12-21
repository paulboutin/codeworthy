# Install and connect

## macOS machine installation

Install Git, npm, Node.js 24.12 or newer, and Python 3. From a terminal, clone the server and run its installer.

```sh
git clone https://github.com/paulboutin/codeworthy.git
cd codeworthy
npm run install:machine
```

The installer starts a per-user service, connects the supported agent clients it finds on your PATH, and links the five skills. Open a **new chat in the Git checkout you want to assess**. The skill registers that checkout with the service. You can see registered projects in the [local dashboard](http://127.0.0.1:47731/).

## Upgrade an existing installation

If your clone still points to `paulboutin/crap-mcp`, update its remote. Keep the same checkout directory. For an SSH clone, run the following command.

```sh
git remote set-url origin git@github.com:paulboutin/codeworthy.git
```

For HTTPS, use `git remote set-url origin https://github.com/paulboutin/codeworthy.git`. Update your checkout to the Codeworthy release, rerun `npm run install:machine` on macOS and start a new chat. Replace the `crap-` prefix with `codeworthy-` in saved skill prompts, including any project instructions.

The installer reuses a matching `crap_score` connection and existing data. Fresh installs use `codeworthy`. Saved checks and snapshots stay available. Use the following names for new projects.

| Purpose | Current name | Legacy name |
| --- | --- | --- |
| Project configuration | `.codeworthy.json` | `.crap.json` |
| Team manifest | `.codeworthy-team.json` | `.crap-team.json` |
| Operational CI | `.codeworthy-operational-ci.json` | `.crap-operational-ci.json` |
| Local reports | `.codeworthy-local/` | `.crap-local/` |
| Environment variables | `CODEWORTHY_*` | `CRAP_*` |
| Bundled lint rules | `codeworthy/*` | `crap/*` |

For each configuration file, Codeworthy reads the current name first and falls back to the legacy name only when the current file is absent. It updates an existing legacy team manifest in place. To migrate, rename each existing file with Git and update scripts, saved prompts and CI artifact paths. Add `.codeworthy-local/` to your project’s `.gitignore` before generating reports. Rerun your coverage suite after renaming configuration files.

| Command | Compatible alias |
| --- | --- |
| `codeworthy` | `crap-mcp` |
| `codeworthy-coverage` | `crap-coverage` |
| `codeworthy-issues` | `crap-issues` |

The **Codeworthy Score** is the session grade out of 10. **Change Risk** is the per-function CRAP metric. The formulas and thresholds are unchanged.

## Run a first assessment

| Client | Try the security review skill |
| --- | --- |
| Codex | `Use $codeworthy-security-review to scan this project and show the findings.` |
| Claude Code | `/codeworthy-security-review Scan this project and show the findings.` |
| OpenCode | `Use the codeworthy-security-review skill to scan this project and show the findings.` |

Security and accessibility can assess supported source without a coverage run. For a numeric Change Risk score, configure a designated test command that generates line-level coverage. [Configure a checkout](settings.md).

## Other platforms and connections

From a server clone, run `npm ci` and `npm run machine`. Connect the agent’s HTTP MCP entry to `http://127.0.0.1:47731/mcp` and install the five directories from `.agents/skills/` in the client's supported skill directory. For a client that uses stdio, build the server and pass the target checkout as an argument to `dist/server.js`. [Connection examples](https://github.com/paulboutin/codeworthy#connect-an-agent).

If you add an agent client after the macOS install, run `bash ~/.local/share/codeworthy/current/scripts/connect-clients.sh` and start a new chat. To upgrade an existing installation, update the clone and run the machine installer again.
