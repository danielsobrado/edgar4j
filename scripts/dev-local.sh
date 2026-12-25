#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
MODE="${1:-all}"

if [[ -f "${REPO_ROOT}/.env" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "${REPO_ROOT}/.env"
  set +a
fi

export SPRING_PROFILES_ACTIVE="${SPRING_PROFILES_ACTIVE:-low}"
export EDGAR4J_RESOURCE_MODE="${EDGAR4J_RESOURCE_MODE:-low}"
export SERVER_PORT="${SERVER_PORT:-8080}"
export EDGAR4J_DATA_PATH="${EDGAR4J_DATA_PATH:-./data}"

case "${MODE}" in
  test)
    echo "[edgar4j] Running quick local tests (no Docker)..."
    if [[ -n "${2:-}" ]]; then
      (cd "${REPO_ROOT}/frontend" && npm run typecheck && npx vitest run "$2")
    else
      (cd "${REPO_ROOT}/frontend" && npm run typecheck && npm run test:run)
    fi
    (cd "${REPO_ROOT}" && ./mvnw -q -DskipTests compile)
    echo "[edgar4j] Quick local checks passed."
    ;;
  backend)
    echo "[edgar4j] Starting local backend (profile=${SPRING_PROFILES_ACTIVE}, port=${SERVER_PORT})..."
    cd "${REPO_ROOT}"
    exec ./mvnw -Dmaven.test.skip=true spring-boot:run -Dspring-boot.run.profiles="${SPRING_PROFILES_ACTIVE}"
    ;;
  frontend)
    echo "[edgar4j] Starting Vite frontend dev server (HMR) at http://localhost:5173 ..."
    cd "${REPO_ROOT}/frontend"
    exec npm run dev
    ;;
  all)
    echo "[edgar4j] Starting local backend (:8080) + Vite HMR frontend (:5173) without Docker..."
    (cd "${REPO_ROOT}" && ./mvnw -Dmaven.test.skip=true spring-boot:run -Dspring-boot.run.profiles="${SPRING_PROFILES_ACTIVE}") &
    BACKEND_PID=$!
    trap 'kill "${BACKEND_PID}" 2>/dev/null || true' EXIT INT TERM
    cd "${REPO_ROOT}/frontend"
    npm run dev
    ;;
  *)
    echo "Usage: scripts/dev-local.sh [all|frontend|backend|test]"
    exit 1
    ;;
esac
