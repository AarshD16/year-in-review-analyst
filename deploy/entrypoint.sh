#!/usr/bin/env sh
set -eu

if [ "${RUN_MIGRATIONS_ON_START:-false}" = "true" ]; then
  echo "Applying reviewed Django PostgreSQL migrations..."
  python manage.py migrate --noinput
  echo "Seeding Year-in-Review Analyst showcase & fixture workspaces..."
  python manage.py seed_showcase
fi

exec "$@"
