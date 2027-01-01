#!/usr/bin/env bash
set -euo pipefail

if [[ $# -gt 2 ]]; then
    echo "Usage: $(basename "$0") [from-dir] [to-dir]"
    echo "  e.g. $(basename "$0") src out"
    echo "       Copies src/*/dist/* into out/*/"
    echo "  Defaults: from-dir=s, to-dir=t"
    exit 1
fi

FROM="${1:-libs}"
TO="${2:-dist/apps/node/lit-demo-node-server/libs}"

for dir in "$FROM"/*/dist/; do
    # Skip if no matches (in case glob doesn't expand)
    [[ -d "$dir" ]] || continue

    parent="${dir#"$FROM"/}"  # extracts 'A/dist/' from 'src/A/dist/'
    parent="${parent%%/*}"    # extracts 'A'
    mkdir -p "$TO/$parent"
    cp -r "$dir"* "$TO/$parent/"
    echo "Copied $dir -> $TO/$parent/"
done
