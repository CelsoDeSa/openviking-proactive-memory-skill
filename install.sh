#!/bin/bash
# Install OpenViking Proactive Memory Skill for OpenCode

set -e

SKILL_NAME="openviking-proactive-memory"
SOURCE_DIR="$(cd "$(dirname "$0")" && pwd)"
TARGET_DIR="$HOME/.config/opencode/skills/$SKILL_NAME"

echo "🔧 Installing OpenViking Proactive Memory Skill..."
echo "=================================================="
echo ""

# Check if OpenCode config directory exists
if [ ! -d "$HOME/.config/opencode" ]; then
    echo "❌ Error: OpenCode config directory not found!"
    echo "   Expected: ~/.config/opencode"
    echo ""
    echo "Please ensure OpenCode is installed and has been run at least once."
    exit 1
fi

# Create skills directory if needed
mkdir -p "$HOME/.config/opencode/skills"

# Remove old version if exists
if [ -d "$TARGET_DIR" ]; then
    echo "📝 Removing previous installation..."
    rm -rf "$TARGET_DIR"
fi

# Copy skill files
echo "📦 Copying skill files..."
cp -r "$SOURCE_DIR" "$TARGET_DIR"

echo "✅ Skill installed to: $TARGET_DIR"
echo ""

# Check if skill is enabled in OpenCode config
CONFIG_FILE="$HOME/.config/opencode/opencode.json"
if [ -f "$CONFIG_FILE" ]; then
    if grep -q "$SKILL_NAME" "$CONFIG_FILE"; then
        echo "✅ Skill already enabled in OpenCode config"
    else
        echo "⚠️  Skill not yet enabled in OpenCode config"
        echo ""
        echo "To enable, add to your ~/.config/opencode/opencode.json:"
        echo ""
        echo '{'
        echo '  "skills": ["'$SKILL_NAME'"]'
        echo '}'
        echo ""
    fi
else
    echo "⚠️  OpenCode config file not found"
    echo "   Create ~/.config/opencode/opencode.json with:"
    echo ""
    echo '{'
    echo '  "skills": ["'$SKILL_NAME'"]'
    echo '}'
    echo ""
fi

echo "🎉 Installation complete!"
echo ""
echo "Next steps:"
echo "1. Enable the skill in your OpenCode config (if not already done)"
echo "2. Restart OpenCode to load the skill"
echo "3. Start a new session and watch for automatic memory retrieval!"
echo ""
echo "📚 Documentation: $TARGET_DIR/README.md"
echo ""
echo "Happy coding! 🚀"
