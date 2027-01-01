#!/usr/bin/env bash
set -euo pipefail

#
# Build everything we depend on.
#
nx build lit-dataset-n3

#
# Copy dist files.
#
"$(dirname "$0")/copyDist.sh"
"$(dirname "$0")/copyDist.sh" libs dist/libs

#
# Run the Node.js Demo server.
#
LANG="en, es, fr" DEMO_NODE_SERVER_ENV="Dev" QUADSTORE_REPO="http://localhost:7200/repositories/LIT_Demo" QUADSTORE_UPDATE="/statements" QUADSTORE_CLEAR_ALL="true" SKOLEM_RESOLVABLE="false" SKOLEM_UUID="false" nx run @pmcb55/lit-demo-node-server:serve
