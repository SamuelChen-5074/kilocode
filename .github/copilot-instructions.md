# Meowcode Change Marking Guidelines

We are a fork of Roo. We regularly merge in the Roo codebase. To enable us to merge more easily, we mark all
our own changes with `meowcode_change` comments.

## Basic Usage

### Single Line Changes

For single line changes, add the comment at the end of the line:

```typescript
let i = 2 // meowcode_change
```

### Multi-line Changes

For multiple consecutive lines, wrap them with start/end comments:

```typescript
// meowcode_change start
let i = 2
let j = 3
// meowcode_change end
```

## Language-Specific Examples

### HTML/JSX/TSX

```html
{/* meowcode_change start */}
<CustomKiloComponent />
{/* meowcode_change end */}
```

### CSS/SCSS

```css
/* meowcode_change */
.meowcode-specific-class {
	color: blue;
}

/* meowcode_change start */
.another-class {
	background: red;
}
/* meowcode_change end */
```

## Special Cases

### New Files

If you're creating a completely new file that doesn't exist in Roo, add this comment at the top:

```
// meowcode_change - new file
```

### Meowcode specific file - these rules take precedence over all other rules above

- if the filename or directory name contains meowcode no marking with comments is required
- all the following folders are meowcode-specific and need no marking with comments:
    - jetbrains/
    - cli/
    - src/services/ghost/
    - src/services/continuedev/
