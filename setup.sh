#!/usr/bin/env bash
# One-off project setup. Safe to run again.
set -euo pipefail
cd "$(dirname "$0")"

JSBEEB_COMMIT=8444206c5a716baa65f8908a3c6d11b8f8b98e09

[ -d .git ] || git init

if [ ! -e tools/jsbeeb/package.json ]; then
    git submodule add https://github.com/mattgodbolt/jsbeeb tools/jsbeeb
fi
git -C tools/jsbeeb checkout --quiet "$JSBEEB_COMMIT"
(cd tools/jsbeeb && npm install --no-audit --no-fund)

# Give Claude Code the headless emulator skill, pointed at the submodule.
mkdir -p .claude/skills
cp -r tools/jsbeeb/.claude/skills/emulator .claude/skills/
sed -i \
    -e 's#"./src/machine-session.js"#"./tools/jsbeeb/src/machine-session.js"#' \
    -e 's#from the jsbeeb project root#from the manager84 project root#' \
    .claude/skills/emulator/SKILL.md

node harness/boot-check.mjs
