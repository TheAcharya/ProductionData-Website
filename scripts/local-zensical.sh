#!/usr/bin/env bash
#
# Ephemeral Zensical toolchain for macOS.
# Downloads standalone CPython into .build/ — no system Python required.
# Host tools only: curl, tar.
#
# Usage (from repo root):
#   ./scripts/local-zensical.sh              # build
#   ./scripts/local-zensical.sh --serve      # preview (default :8000)
#   ./scripts/local-zensical.sh --convert    # ReType → Zensical Markdown
#   ./scripts/local-zensical.sh --clean    # remove .build/, site/, .cache/
#

set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

BUILD_DIR=".build"
SITE_DIR="site"
CACHE_DIR=".cache"
PYTHON_STANDALONE_RELEASE_TAG="20260510"
PYTHON_STANDALONE_VERSION="3.14.5"
PIP_VERSION="26.3"
ZENSICAL_REQUIREMENTS="requirements-zensical.txt"
STANDALONE_MARKER_FILE=".standalone-installed"
VENV_MARKER_FILE=".venv-ready"

print_status()  { echo -e "${BLUE}[INFO]${NC} $1"; }
print_success() { echo -e "${GREEN}[SUCCESS]${NC} $1"; }
print_warning() { echo -e "${YELLOW}[WARNING]${NC} $1"; }
print_error()   { echo -e "${RED}[ERROR]${NC} $1"; }

command_exists() { command -v "$1" >/dev/null 2>&1; }

get_project_root() {
  local script_dir
  script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
  cd "$script_dir/.." && pwd
}

detect_standalone_triplet() {
  local arch
  arch="$(uname -m)"
  case "$arch" in
    arm64|aarch64) echo "aarch64-apple-darwin" ;;
    x86_64)        echo "x86_64-apple-darwin" ;;
    *)
      print_error "Unsupported macOS architecture: $arch"
      exit 1
      ;;
  esac
}

get_standalone_download_url() {
  local triplet="$1"
  local asset="cpython-${PYTHON_STANDALONE_VERSION}+${PYTHON_STANDALONE_RELEASE_TAG}-${triplet}-install_only.tar.gz"
  printf '%s\n' \
    "https://github.com/astral-sh/python-build-standalone/releases/download/${PYTHON_STANDALONE_RELEASE_TAG}/${asset//+/%2B}"
}

get_build_python_bin() {
  local python_dir="$1/python"
  local candidate
  for candidate in python3 "python${PYTHON_STANDALONE_VERSION}" python3.14 python3.13 python3.12; do
    if [ -x "$python_dir/bin/$candidate" ]; then
      echo "$python_dir/bin/$candidate"
      return 0
    fi
  done
  return 1
}

check_requirements() {
  print_status "Checking host tools (curl, tar)..."
  local missing=()
  command_exists curl || missing+=("curl")
  command_exists tar  || missing+=("tar")
  if [ "${#missing[@]}" -ne 0 ]; then
    print_error "Missing required host tools: ${missing[*]}"
    exit 1
  fi
  print_success "Host tools OK"
}

ensure_repo_root() {
  local root="$1"
  if [ ! -f "$root/zensical.toml" ]; then
    print_error "zensical.toml not found. Run this script from the repo (or via scripts/)."
    exit 1
  fi
  if [ ! -f "$root/$ZENSICAL_REQUIREMENTS" ]; then
    print_error "Missing $ZENSICAL_REQUIREMENTS"
    exit 1
  fi
}

bootstrap_python() {
  local root="$1"
  local build="$root/$BUILD_DIR"
  local marker="$build/$STANDALONE_MARKER_FILE"

  mkdir -p "$build/downloads" "$build/pip-cache"

  if [ -f "$marker" ] && get_build_python_bin "$build" >/dev/null; then
    print_status "Standalone Python already present"
    return 0
  fi

  local triplet url tarball
  triplet="$(detect_standalone_triplet)"
  url="$(get_standalone_download_url "$triplet")"
  tarball="$build/downloads/cpython-${PYTHON_STANDALONE_VERSION}-${PYTHON_STANDALONE_RELEASE_TAG}-${triplet}.tar.gz"

  print_status "Downloading standalone CPython ${PYTHON_STANDALONE_VERSION} (${triplet})..."
  curl -fsSL --retry 3 -o "$tarball" "$url"

  print_status "Extracting into $BUILD_DIR/python/..."
  rm -rf "$build/python"
  mkdir -p "$build/python"
  tar -xzf "$tarball" -C "$build/python" --strip-components=1

  local py
  py="$(get_build_python_bin "$build")"
  print_status "Bootstrapping pip ${PIP_VERSION}..."
  "$py" -m ensurepip --upgrade >/dev/null
  "$py" -m pip install --upgrade "pip==${PIP_VERSION}" \
    --cache-dir "$build/pip-cache" >/dev/null

  echo "${PYTHON_STANDALONE_VERSION}+${PYTHON_STANDALONE_RELEASE_TAG}" >"$marker"
  print_success "Standalone Python ready: $("$py" --version)"
}

ensure_venv() {
  local root="$1"
  local build="$root/$BUILD_DIR"
  local venv="$build/venv"
  local marker="$build/$VENV_MARKER_FILE"
  local py req_hash

  py="$(get_build_python_bin "$build")"
  req_hash="$(/usr/bin/shasum -a 256 "$root/$ZENSICAL_REQUIREMENTS" | awk '{print $1}')"

  if [ ! -x "$venv/bin/zensical" ] || [ ! -f "$marker" ] || [ "$(cat "$marker")" != "$req_hash" ]; then
    print_status "Creating venv and installing Zensical..."
    rm -rf "$venv"
    "$py" -m venv "$venv"
    "$venv/bin/pip" install --upgrade "pip==${PIP_VERSION}" --cache-dir "$build/pip-cache" >/dev/null
  else
    print_status "Upgrading Zensical to the latest release..."
  fi

  "$venv/bin/pip" install -U -r "$root/$ZENSICAL_REQUIREMENTS" --cache-dir "$build/pip-cache"
  echo "$req_hash" >"$marker"
  print_success "Installed: $("$venv/bin/zensical" --version 2>/dev/null || echo zensical)"
}

run_convert() {
  local root="$1"
  local py="$root/$BUILD_DIR/venv/bin/python"
  print_status "Converting ReType Markdown syntax..."
  "$py" "$root/scripts/convert-retype-syntax.py"
}

run_build() {
  local root="$1"
  print_status "Building site with Zensical..."
  (cd "$root" && "$root/$BUILD_DIR/venv/bin/zensical" build)
  print_success "Build complete → $SITE_DIR/"
}

run_serve() {
  local root="$1"
  print_status "Starting Zensical preview (Ctrl+C to stop)..."
  (cd "$root" && "$root/$BUILD_DIR/venv/bin/zensical" serve)
}

run_clean() {
  local root="$1"
  print_status "Removing $BUILD_DIR/, $SITE_DIR/, and $CACHE_DIR/..."
  chmod -R u+w "$root/$BUILD_DIR" "$root/$CACHE_DIR" 2>/dev/null || true
  rm -rf "$root/$BUILD_DIR" "$root/$SITE_DIR" "$root/$CACHE_DIR"
  print_success "Clean complete"
}

usage() {
  cat <<'EOF'
Ephemeral Zensical local toolchain (no system Python).

Usage:
  ./scripts/local-zensical.sh            Build static site into site/
  ./scripts/local-zensical.sh --serve    Live preview
  ./scripts/local-zensical.sh --convert  Port ReType syntax → Zensical Markdown
  ./scripts/local-zensical.sh --clean    Remove .build/, site/, and .cache/
  ./scripts/local-zensical.sh --help

EOF
}

main() {
  local root mode="build"
  root="$(get_project_root)"
  cd "$root"

  case "${1:-}" in
    ""|--build) mode="build" ;;
    --serve|-s) mode="serve" ;;
    --convert)  mode="convert" ;;
    --clean|-c) mode="clean" ;;
    --help|-h)  usage; exit 0 ;;
    *)
      print_error "Unknown option: $1"
      usage
      exit 1
      ;;
  esac

  if [ "$mode" = "clean" ]; then
    run_clean "$root"
    exit 0
  fi

  ensure_repo_root "$root"
  check_requirements
  bootstrap_python "$root"
  ensure_venv "$root"

  case "$mode" in
    convert) run_convert "$root" ;;
    build)   run_build "$root" ;;
    serve)   run_serve "$root" ;;
  esac
}

main "$@"
