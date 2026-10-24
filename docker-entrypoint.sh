#!/bin/sh
set -eu
pnpm exec prisma db push --skip-generate
exec "$@"
