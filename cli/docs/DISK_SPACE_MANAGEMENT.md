# Managing Disk Space

The Meow Code CLI stores task history in `~/.meowcode/cli/` (or `%USERPROFILE%\.meowcode\cli\` on Windows). With heavy usage, this directory can grow significantly.

## Manual Cleanup

Delete the CLI data directory to free disk space:

**macOS/Linux:**

```bash
rm -rf ~/.meowcode/cli
```

**Windows (PowerShell):**

```powershell
Remove-Item -Recurse -Force "$env:USERPROFILE\.meowcode\cli"
```

**Windows (Command Prompt):**

```cmd
rmdir /s /q "%USERPROFILE%\.meowcode\cli"
```

> **Note:** This deletes all task history. The directory will be recreated on next CLI use.

## Using the VS Code Extension

If you also use the Meow Code VS Code extension, you can enable automatic task history cleanup:

1. Open VS Code Settings (`Cmd+,` / `Ctrl+,`)
2. Search for "Meow Code auto purge"
3. Enable **Auto Purge** and configure retention periods

The extension's auto-purge feature runs daily and removes old tasks based on configurable retention periods for different task types (favorited, completed, incomplete).
