#!/bin/bash

# Update Apps from Source Repositories
# Copies latest IPKs and assets from source repos to homebrew

set -e

echo "🔄 Updating Homebrew Apps from Source Repositories"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Get script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
PROJECT_ROOT="$( cd "$SCRIPT_DIR/.." && pwd )"

# Source repository paths (customize these)
KPTW_REPO="${KPTW_REPO:-$HOME/Git/kptw-webos}"
KPAPP_REPO="${KPAPP_REPO:-$HOME/Git/kpapp-webos}"

echo "📁 Source repositories:"
echo "   kptw-webos:  $KPTW_REPO"
echo "   kpapp-webos: $KPAPP_REPO"
echo ""

# Function to update an app
update_app() {
    local app_id=$1
    local source_repo=$2
    local source_path=$3

    echo "📦 Updating $app_id..."

    if [ ! -d "$source_repo" ]; then
        echo "   ⚠️  Source repo not found: $source_repo"
        echo "   Skipping..."
        echo ""
        return
    fi

    local dest_dir="$PROJECT_ROOT/apps/$app_id"

    # Copy IPK
    if [ -f "$source_path" ]; then
        cp "$source_path" "$dest_dir/"
        echo "   ✅ Copied IPK"
    else
        echo "   ⚠️  IPK not found: $source_path"
    fi

    # Copy icons if they exist in repo root
    if [ -f "$source_repo/icon.png" ]; then
        cp "$source_repo/icon.png" "$dest_dir/"
        echo "   ✅ Copied icon.png"
    fi

    if [ -f "$source_repo/largeIcon.png" ]; then
        cp "$source_repo/largeIcon.png" "$dest_dir/"
        echo "   ✅ Copied largeIcon.png"
    fi

    echo ""
}

# Update KPTW app
update_app "com.kptw.app" "$KPTW_REPO" "$KPTW_REPO/apps/com.kptw.app/com.kptw.app_0.1.0_all.ipk"

# Update KPAPP app
update_app "com.kpapp.wrapper" "$KPAPP_REPO" "$KPAPP_REPO/dist/com.kpapp.wrapper_1.0.0_all.ipk"

# Regenerate manifest
echo "🔧 Regenerating manifest..."
cd "$PROJECT_ROOT"
node scripts/generate-manifest.js
echo ""

echo "✅ Apps updated successfully!"
echo ""
echo "💡 Next steps:"
echo "   1. Review changes: git status"
echo "   2. Commit: git add . && git commit -m 'Update apps'"
echo "   3. Push: git push origin main"
echo ""
