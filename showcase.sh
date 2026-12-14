#!/bin/bash
set -e
test ! -e api-held
mv src/app/api api-held
trap 'mv api-held src/app/api' EXIT
NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_SHOWCASE=1 npm run build
