#!/usr/bin/env bash
set -euo pipefail

main_repo=${1:?main checkout required}
preview_repo=${2:?preview checkout required}
output=${3:?new output directory required}

if git -C "$main_repo" cat-file -e HEAD:dwi 2>/dev/null; then
  echo 'The /dwi path is reserved for the dev-claude preview.' >&2
  exit 1
fi

archive_site() {
  git -C "$1" archive HEAD | tar -xf - -C "$2" \
    --exclude=.github --exclude=.agents --exclude=.vscode --exclude=.gitignore
}

mkdir "$output"
archive_site "$main_repo" "$output"
mkdir "$output/dwi"
archive_site "$preview_repo" "$output/dwi"

# Relative resources already stay in /dwi; rebase hard-coded Pages links too.
python3 - "$output/dwi" <<'PY'
import re
import sys
from pathlib import Path

base = b'https://youapp-dev.github.io/mock-design/'
pattern = re.compile(re.escape(base) + rb'(?!dwi/)')
for file in Path(sys.argv[1]).rglob('*'):
    if file.is_file() and file.suffix in {'.html', '.js', '.css', '.json'}:
        original = file.read_bytes()
        updated = pattern.sub(base + b'dwi/', original)
        if updated != original:
            file.write_bytes(updated)
PY
