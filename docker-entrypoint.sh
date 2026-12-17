#!/bin/sh
# Shahdaneh container entrypoint.
#
# Database migrations are OFF by default. They only run when the operator sets
# SHAHDANEH_MIGRATIONS_MODE in the hosting environment:
#   check - read-only report of the database state (never changes anything)
#   apply - applies migration files numbered >= SHAHDANEH_MIGRATIONS_FROM
#           (required, e.g. 025) that are not yet in public.shahdaneh_migration_log.
# The database password is never printed.

MIGRATIONS_DIR=/app/migrations
MODE="${SHAHDANEH_MIGRATIONS_MODE:-off}"

setup_connection() {
  conn="${ConnectionStrings__PostgreSQL:-}"
  case "$conn" in
    postgres://*|postgresql://*)
      PSQL_TARGET="$conn"
      ;;
    "")
      echo "[migrations] ConnectionStrings__PostgreSQL is not set."
      return 1
      ;;
    *)
      get() {
        printf '%s' "$conn" | tr ';' '\n' \
          | sed -n "s/^[[:space:]]*$1[[:space:]]*=[[:space:]]*//Ip" | head -n 1
      }
      host="$(get Host)"
      port="$(get Port)"
      db="$(get Database)"
      user="$(get Username)"
      [ -n "$user" ] || user="$(get 'User Id')"
      PGPASSWORD="$(get Password)"
      export PGPASSWORD
      [ -n "$port" ] || port=5432
      if [ -z "$host" ] || [ -z "$db" ] || [ -z "$user" ]; then
        echo "[migrations] Could not read host/database/user from the connection string."
        return 1
      fi
      PSQL_TARGET="host=$host port=$port dbname=$db user=$user"
      ;;
  esac
  return 0
}

MIGRATIONS="
identity/001_identity_schema.sql
identity/002_single_active_session.sql
business/003_business_schema.sql
identity/004_refresh_tokens.sql
identity/005_user_management.sql
identity/006_session_client_type.sql
inventory/007_products_schema.sql
inventory/008_inventory_ledger.sql
currencies/009_currency_schema.sql
currencies/010_currency_exchange_rate_audit.sql
inventory/011_inventory_currency_snapshot.sql
inventory/012_inventory_stocktake.sql
inventory/013_product_sale_price.sql
sales/014_sales_schema.sql
suppliers/015_suppliers_schema.sql
purchasing/016_purchasing_schema.sql
purchasing/017_purchase_delivery_and_payables.sql
purchasing/018_supplier_account_adjustments.sql
purchasing/019_purchase_return_idempotency.sql
purchasing/020_purchase_return_attachments.sql
purchasing/021_purchase_negative_stock_alerts.sql
purchasing/022_purchase_payment_approval.sql
purchasing/023_purchase_ancillary_cost_attachments.sql
inventory/024_inventory_movement_valuation_revisions.sql
finance/025_finance_core.sql
finance/026_finance_adjustments_transfers.sql
finance/027_sales_draft_payment_account.sql
finance/028_purchase_payment_account.sql
purchasing/029_supplier_refund_receipts.sql
shareholders/030_shareholders.sql
production/031_waste_and_mixes.sql
governance/032_idempotency_payload_and_recipe_snapshot.sql
"

run_check() {
  echo "[migrations] ===== CHECK (read-only) ====="
  psql "$PSQL_TARGET" -X -A -t -c \
    "select 'schema: ' || nspname from pg_namespace where nspname not like 'pg\\_%' and nspname <> 'information_schema' order by 1" \
    || return 0
  psql "$PSQL_TARGET" -X -A -t -c \
    "select 'tables in ' || table_schema || ': ' || count(*) from information_schema.tables where table_schema not in ('pg_catalog','information_schema') group by table_schema order by 1" \
    || true
  psql "$PSQL_TARGET" -X -A -t -c \
    "select 'logged: ' || file_name from public.shahdaneh_migration_log order by file_name" 2>/dev/null || echo "[migrations] no migration log table yet"
  echo "[migrations] ===== END CHECK ====="
}

run_apply() {
  from="${SHAHDANEH_MIGRATIONS_FROM:-}"
  case "$from" in
    [0-9][0-9][0-9]) ;;
    *)
      echo "[migrations] apply mode needs SHAHDANEH_MIGRATIONS_FROM with 3 digits (for example 025)."
      return 1
      ;;
  esac
  psql "$PSQL_TARGET" -X -v ON_ERROR_STOP=1 -q -c \
    "create table if not exists public.shahdaneh_migration_log (file_name text primary key, applied_at_utc timestamptz not null default now())" \
    || return 1
  for rel in $MIGRATIONS; do
    num="$(basename "$rel" | cut -c1-3)"
    if [ "$num" -lt "$from" ]; then
      continue
    fi
    done_already="$(psql "$PSQL_TARGET" -X -A -t -c \
      "select count(*) from public.shahdaneh_migration_log where file_name = '$rel'")"
    if [ "$done_already" != "0" ]; then
      echo "[migrations] already applied: $rel"
      continue
    fi
    file="$MIGRATIONS_DIR/$rel"
    if [ ! -f "$file" ]; then
      echo "[migrations] missing file: $rel"
      return 1
    fi
    echo "[migrations] applying: $rel"
    if psql "$PSQL_TARGET" -X -v ON_ERROR_STOP=1 -q -f "$file"; then
      psql "$PSQL_TARGET" -X -v ON_ERROR_STOP=1 -q -c \
        "insert into public.shahdaneh_migration_log (file_name) values ('$rel')" || return 1
      echo "[migrations] applied: $rel"
    else
      echo "[migrations] FAILED: $rel"
      return 1
    fi
  done
  echo "[migrations] all requested migrations finished."
  return 0
}

case "$MODE" in
  check)
    setup_connection && run_check
    ;;
  apply)
    if setup_connection && run_apply; then
      :
    else
      echo "[migrations] apply mode failed; the application will not start."
      exit 1
    fi
    ;;
  *)
    ;;
esac

exec dotnet Shahdaneh.Api.dll --urls "http://0.0.0.0:${PORT:-8080}"
