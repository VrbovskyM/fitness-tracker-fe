# Working on Track Gainz

Track Gainz is a local-first workout PWA built with Vue 3, TypeScript and Vite.
When the entry point is unclear, start with the [feature map](AI_general_app_context.md#feature-map).
Read only the code and documentation relevant to the task. Follow existing patterns before introducing new ones.

## Keep changes focused

- Preserve offline use and existing IndexedDB data. Use a versioned Dexie migration for schema changes.
- Keep UI behavior in views and components, reusable interactions in composables, business rules in services and database operations in repositories.
- Use the existing ServiceContainer for repositories. Keep related writes in one transaction.
- Before changing copies, deletes or imports, check what happens to historical sets and shared templates.
- Keep unrelated refactors, dependency changes and generated files out of the diff.

## TypeScript and Vue

- Follow Prettier defaults for this repo. Use two spaces, single quotes, no semicolons and a 100-character print width.
- Order imports by Node, external packages, then project modules. Use `@/` for src and `import type` for types.
- Use explicit function return types, I-prefixed interfaces and PascalCase model classes.
- Use `<script setup lang="ts">`, typed props and tuple-style emits. Use `withDefaults` for prop defaults.
- Vue APIs, router helpers, useI18n, composables and components are auto-imported by Vite.
- Keep the existing three-line section headers with `// ======================` above and below each heading.
  Follow this order for applicable sections, omitting unused sections in simple components.

  1. IMPORTS, COMPONENT OPTIONS, TYPES & INTERFACES, PROPS, EMITS
  2. COMPOSABLES & SERVICES, PROVIDE / INJECT, REACTIVE STATE, COMPUTED
  3. METHODS, WATCHERS, LIFECYCLE HOOKS

- Beyond required section headings, add comments only when requested.

## UI conventions

- Reuse controls in [src/components/ui](src/components/ui) and follow the surrounding feature's translation pattern.
- Use Tailwind for layout and typography. Use [semantic utilities](src/assets/themes/utilities.css) for colors, including hover states. Never hardcode Tailwind colors in templates.
- Use `useTheme` for component variants. See the [theme guide](src/assets/themes/README.md) for theme work.
- Use named icons from [src/components/icons](src/components/icons). New icons take a `className` prop and are exported from the index. Keep SVG markup inside icon components.
- Use `Modal` with `useModalStore`, `handleAsync` for async UI operations, `useFlashStore` for feedback and the project logger for diagnostics.

## Commands and verification

- Start development with `npm run dev`. Both dev and `npm run build` inject the app version.
- Add or update tests for behavior changes. Use `npx vitest run <path>` for focused tests or `npm run test:run` for the full suite.
- Run `npm run lint` and `npm run type-check` after changes. Run both even if one fails.
- Lint applies fixes across the repo. Review the diff and exclude unrelated fixes while preserving the user's edits.
- Report failed checks and distinguish existing issues from regressions where verified.

Update this file when project conventions or commands change. Update the app overview when workflows, data relationships or architecture change materially. Keep both short.
