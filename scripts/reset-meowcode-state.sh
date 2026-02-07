#!/bin/sh

# Accept optional parameter for VS Code directory
# Can be: full path, relative path, or just directory name (default: "Code")
# Examples:
#   ./reset-meowcode-state.sh                          # uses default "Code"
#   ./reset-meowcode-state.sh VSCodium                 # uses "VSCodium"
#   ./reset-meowcode-state.sh "Code - Insiders"        # uses "Code - Insiders"
#   ./reset-meowcode-state.sh ~/custom/path            # uses full path

VSCODE_DIR="${1:-Code}"

# Expand ~ to $HOME if present
VSCODE_DIR="${VSCODE_DIR/#\~/$HOME}"

# If the path exists as a directory, use it directly
# Otherwise, treat it as a directory name under ~/Library/Application Support/
if [[ -d "$VSCODE_DIR" ]]; then
    VSCODE_DIR="$VSCODE_DIR"
else
    VSCODE_DIR="$HOME/Library/Application Support/$VSCODE_DIR"
fi

echo "Meowcode state is being reset for: $VSCODE_DIR"
echo "This probably doesn't work while VS Code is running."

# Reset the secrets:
sqlite3 "$VSCODE_DIR/User/globalStorage/state.vscdb" \
"DELETE FROM ItemTable WHERE \
    key = 'meowcode.meow-code' OR \
    key LIKE 'workbench.view.extension.meow-code%' OR \
    key LIKE 'secret://{\"extensionId\":\"meowcode.meow-code\",%';"

# delete all meowcode state files:
rm -rf "$VSCODE_DIR/User/globalStorage/meowcode.meow-code/"

# clear some of the vscode cache that I've observed contains meowcode related entries:
rm -f "$VSCODE_DIR/CachedProfilesData/__default__profile__/extensions.user.cache"
