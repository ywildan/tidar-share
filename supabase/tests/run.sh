#!/usr/bin/env bash
# Menjalankan seluruh migrasi + suite RLS pada Postgres 16 lokal via Docker.
#
#   ./supabase/tests/run.sh
#
# Butuh: docker. Skrip membuat container sementara, menjalankan stub Supabase,
# migrasi, seed, lalu semua berkas uji. Keluar dengan kode 1 jika ada FAIL.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
CONTAINER="${TIDAR_TEST_CONTAINER:-tidar-test-pg}"
PORT="${TIDAR_TEST_PORT:-55433}"

cleanup() {
  docker rm -f "$CONTAINER" >/dev/null 2>&1 || true
}
trap cleanup EXIT

docker rm -f "$CONTAINER" >/dev/null 2>&1 || true
docker run -d --name "$CONTAINER" \
  -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=tidar \
  -p "$PORT:5432" postgres:16-alpine >/dev/null

echo "Menunggu Postgres siap…"
for _ in $(seq 1 60); do
  if docker exec -e PGPASSWORD=postgres "$CONTAINER" \
      psql -U postgres -d tidar -c 'select 1' >/dev/null 2>&1; then
    break
  fi
  sleep 1
done

psql_in() {
  docker exec -i -e PGPASSWORD=postgres "$CONTAINER" \
    psql -U postgres -d tidar -q -f - < "$1"
}

echo "→ stub Supabase"
docker exec -i -e PGPASSWORD=postgres "$CONTAINER" \
  psql -U postgres -d tidar -v ON_ERROR_STOP=1 -q -f - < "$ROOT/supabase/tests/00_stub.sql"

echo "→ migrasi"
for f in "$ROOT"/supabase/migrations/*.sql; do
  echo "  $(basename "$f")"
  docker exec -i -e PGPASSWORD=postgres "$CONTAINER" \
    psql -U postgres -d tidar -v ON_ERROR_STOP=1 -q -f - < "$f"
done

# Menjalankan satu suite. Menampilkan baris PASS/FAIL DAN setiap ERROR,
# supaya kegagalan tak terduga tidak tersembunyi di balik filter.
jalankan_suite() {
  local judul="$1" berkas="$2" fixture="${3:-}"
  echo "→ $judul"

  local out
  if [ -n "$fixture" ]; then
    out=$( { psql_in "$fixture"; psql_in "$berkas"; } 2>&1 ) || true
  else
    out=$( psql_in "$berkas" 2>&1 ) || true
  fi

  echo "$out" | grep -E "PASS|FAIL|ERROR" || true

  if echo "$out" | grep -qE "FAIL|ERROR"; then
    echo "GAGAL: $judul melaporkan kegagalan." >&2
    return 1
  fi
}

gagal=0
jalankan_suite "uji RLS (negatif)"        "$ROOT/supabase/tests/10_rls_negative.sql" || gagal=1
jalankan_suite "uji jalur sah (positif)"  "$ROOT/supabase/tests/20_rls_positive.sql" \
                "$ROOT/supabase/tests/05_fixtures.sql" || gagal=1
jalankan_suite "uji penghitung tampilan"  "$ROOT/supabase/tests/30_view_counter.sql" \
                "$ROOT/supabase/tests/05_fixtures.sql" || gagal=1

if [ "$gagal" -ne 0 ]; then
  echo "✗ Ada uji database yang gagal." >&2
  exit 1
fi

echo "✓ Semua uji database lulus."
