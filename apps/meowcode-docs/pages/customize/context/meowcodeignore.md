---
title: ".meowcodeignore"
description: "Control which files Meow Code can access"
---

# .meowcodeignore

## Overview

`.meowcodeignore` is a root-level file that tells Meow Code which files and folders it should not access. It uses standard `.gitignore` pattern syntax, but it only affects Meow Code's file access, not Git.

If no `.meowcodeignore` file exists, Meow Code can access all files in the workspace.

## Quick Start

1. Create a `.meowcodeignore` file at the root of your project.
2. Add patterns for files or folders you want Meow Code to avoid.
3. Save the file. Meow Code will pick up the changes automatically.

Example:

```txt
# Secrets
.env
secrets/
**/*.pem
**/*.key

# Build output
dist/
coverage/

# Allow a specific file inside a blocked folder
!secrets/README.md
```

## Pattern Rules

`.meowcodeignore` follows the same rules as `.gitignore`:

- `#` starts a comment
- `*` and `**` match wildcards
- Trailing `/` matches directories only
- `!` negates a previous rule

Patterns are evaluated relative to the workspace root.

## What It Affects

Meow Code checks `.meowcodeignore` before accessing files in tools like:

- [`read_file`](/docs/automate/tools/read-file)
- [`write_to_file`](/docs/automate/tools/write-to-file)
- [`apply_diff`](/docs/automate/tools/apply-diff)
- [`delete_file`](/docs/automate/tools/delete-file)
- [`execute_command`](/docs/automate/tools/execute-command)
- [`list_files`](/docs/automate/tools/list-files)

If a file is blocked, Meow Code will return an "access denied" message and suggest updating your `.meowcodeignore` rules.

## Visibility in Lists

By default, ignored files are hidden from file lists. You can show them with a lock icon by enabling:

Settings -> Context -> **Show .meowcodeignore'd files in lists and searches**

## Checkpoints vs .meowcodeignore

Checkpoint tracking is separate from file access rules. Files blocked by `.meowcodeignore` can still be checkpointed if they are not excluded by `.gitignore`. See the [Checkpoints](/docs/code-with-ai/features/checkpoints) documentation for details.

## Troubleshooting

- **Kilo can't access a file you want:** Remove or narrow the matching rule in `.meowcodeignore`.
- **A file still appears in lists:** Check the setting that shows ignored files in lists and searches.
