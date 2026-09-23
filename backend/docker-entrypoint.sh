#!/bin/sh
set -eu

if [ -n "${DATABASE_PASSWORD_FILE:-}" ]; then
  if [ ! -f "${DATABASE_PASSWORD_FILE}" ]; then
    echo "DATABASE_PASSWORD_FILE points to a missing file: ${DATABASE_PASSWORD_FILE}" >&2
    exit 1
  fi

  export DATABASE_PASSWORD="$(tr -d '\r\n' < "${DATABASE_PASSWORD_FILE}")"
fi

exec "$@"
