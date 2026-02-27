# Track Gainz Theme System

A semantic, multi-theme color system using OKLCH color format and CSS custom properties.

## File Structure

```
src/assets/themes/
├── index.css                    # Main entry point - imports everything
├── colors.css                   # Base OKLCH color definitions (shared)
├── theme-dark.css              # Dark theme (default)
├── utilities.css               # Semantic utility classes
├── migration-guide.css         # Migration reference
└── README.md                   # This file
```

## Architecture

### 1. Base Colors (`colors.css`)

- Defines raw OKLCH color values from Tailwind CSS v4 palette
- Shared across ALL themes
- Never reference these directly in components

### 2. Theme Files (`theme-*.css`)

Each theme maps base colors to semantic tokens:

- `--surface-*`: Background colors (main, surface, elevated, hover, etc.)
- `--accent-*`: Primary and secondary accent colors
- `--status-*`: Success, warning, danger, info colors
- `--text-*`: Text colors (primary, secondary, muted, etc.)
- `--border-*`: Border colors
- `--shadow-*`: Shadow colors
- `--gradient-*`: Predefined gradients

### 3. Utility Classes (`utilities.css`)

Tailwind-compatible classes that use semantic tokens:

- `.bg-surface`, `.bg-accent`, `.bg-success`
- `.text-primary`, `.text-muted`, `.text-danger`
- `.border-default`, `.border-subtle`
- `.gradient-primary`, `.gradient-surface`

## Usage

### Switching Themes

Add `data-theme` attribute to `<html>` or `<body>`:

```html
<!-- Dark theme (default, no attribute needed) -->
<html>
  <!-- Light theme -->
  <html data-theme="light">
    <!-- High contrast theme -->
    <html data-theme="high-contrast"></html>
  </html>
</html>
```

### In Vue Components

**Before (Tailwind default):**

```vue
<div class="bg-gray-800 border border-gray-700">
  <h2 class="text-white">Title</h2>
  <p class="text-gray-400">Description</p>
</div>
```

**After (Semantic):**

```vue
<div class="bg-surface border border-default">
  <h2 class="text-primary">Title</h2>
  <p class="text-muted">Description</p>
</div>
```

### Available Semantic Classes

#### Backgrounds

- `.bg-main` - App background
- `.bg-surface` - Cards, panels
- `.bg-elevated` - Inputs, buttons
- `.bg-hover` - Hover states
- `.bg-active` - Active/selected states
- `.bg-subtle` - Secondary containers
- `.bg-accent` - Primary accent
- `.bg-accent-secondary` - Secondary accent
- `.bg-success`, `.bg-warning`, `.bg-danger`, `.bg-info`

#### Text

- `.text-primary` - Main text (white in dark, black in light)
- `.text-secondary` - Secondary text
- `.text-muted` - Muted text
- `.text-subtle` - Very subtle text
- `.text-accent` - Accent colored text
- `.text-success`, `.text-warning`, `.text-danger`

#### Borders

- `.border-default` - Standard borders
- `.border-subtle` - Subtle borders
- `.border-muted` - Very light borders
- `.border-accent` - Accent colored borders

#### Gradients

- `.gradient-surface` - Surface gradient
- `.gradient-primary` - Primary accent gradient
- `.gradient-secondary` - Secondary accent gradient
- `.gradient-danger` - Danger gradient

## Creating a New Theme

1. Create `theme-mytheme.css`
2. Import `colors.css` at the top
3. Override semantic tokens in `[data-theme="mytheme"]` selector
4. Import in `index.css`

Example:

```css
@import './colors.css';

[data-theme='mytheme'] {
  --surface-main: var(--color-blue-950);
  --surface-primary: var(--color-blue-900);
  --text-primary: var(--color-white);
  /* ... etc */
}
```

## Migration from Tailwind Defaults

See `migration-guide.css` for detailed mapping of:

- `bg-gray-*` → semantic classes
- `text-gray-*` → semantic classes
- `border-gray-*` → semantic classes
- Gradients → semantic gradients

## Benefits

1. **Consistency**: Unified color vocabulary across the app
2. **Theming**: Easy theme switching with CSS variables
3. **Accessibility**: High contrast theme included
4. **Maintainability**: Change colors in one place
5. **Future-proof**: OKLCH format for better color perception
6. **Developer Experience**: Semantic names are self-documenting

## Browser Support

- OKLCH: Chrome 111+, Firefox 128+, Safari 15.4+
- CSS Custom Properties: All modern browsers
- For older browsers, consider a fallback build step
