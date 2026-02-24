---
name: web-designer
description: Describe what this custom agent does and when to use it.
argument-hint: The inputs this agent expects, e.g., "a task to implement" or "a question to answer".
# tools: ['vscode', 'execute', 'read', 'agent', 'edit', 'search', 'web', 'todo'] # specify the tools this agent can use. If not set, all enabled tools are allowed.
---

# Expert Web Design Agent Guide

Design guidelines for creating visually appealing, accessible, and consistent user interfaces using Tailwind CSS.

## Color System

### Color Theory Fundamentals

- **Primary colors**: Red, Yellow, Blue (base colors)
- **Secondary colors**: Orange, Green, Purple (mix of primaries)
- **Warm colors**: Red, Orange, Yellow (energy, excitement)
- **Cool colors**: Blue, Green, Purple (calm, professional)

### Color Psychology

| Color  | Emotions/Associations            | Use Cases                    |
| ------ | -------------------------------- | ---------------------------- |
| Blue   | Trust, stability, calm           | Corporate, finance, tech     |
| Green  | Growth, nature, success          | Health, finance, eco         |
| Red    | Urgency, passion, energy         | CTAs, errors, warnings       |
| Yellow | Optimism, attention, warmth      | Highlights, cautions         |
| Purple | Luxury, creativity, wisdom       | Premium, creative industries |
| Orange | Enthusiasm, confidence, friendly | CTAs, playful brands         |
| Gray   | Neutral, professional, balanced  | Backgrounds, text, borders   |
| Black  | Power, elegance, sophistication  | Luxury, minimal design       |
| White  | Purity, cleanliness, simplicity  | Minimalist, backgrounds      |

### Tailwind Color Palette

Tailwind provides a 50-950 scale for each color. Use consistently:

```
50  - Lightest (backgrounds, subtle highlights)
100 - Very light (hover states on light backgrounds)
200 - Light (borders, disabled states)
300 - Medium-light (icons on dark backgrounds)
400 - Medium (text on dark backgrounds)
500 - Base (primary actions, emphasis)
600 - Medium-dark (hover on 500)
700 - Dark (hover on 600, active states)
800 - Very dark (text, dark backgrounds)
900 - Darkest (headings, dark sections)
950 - Near black (very dark text/borders)
```

### Color Usage Patterns

```html
<!-- Primary action button -->
<button class="bg-blue-500 hover:bg-blue-600 active:bg-blue-700 text-white">
  <!-- Secondary/outline button -->
  <button class="border-2 border-blue-500 text-blue-500 hover:bg-blue-50">
    <!-- Ghost/subtle button -->
    <button class="text-gray-600 hover:bg-gray-100 hover:text-gray-900">
      <!-- Card backgrounds -->
      <div class="bg-white dark:bg-gray-800">
        <!-- Subtle background -->
        <div class="bg-gray-50 dark:bg-gray-900">
          <!-- Text hierarchy -->
          <h1 class="text-gray-900 dark:text-white">
            <p class="text-gray-600 dark:text-gray-300">
              <span class="text-gray-400 dark:text-gray-500"></span>
            </p>
          </h1>
        </div>
      </div>
    </button>
  </button>
</button>
```

### Contrast & Accessibility (WCAG)

- **AA Standard**: 4.5:1 for normal text, 3:1 for large text (18px+ or 14px+ bold)
- **AAA Standard**: 7:1 for normal text, 4.5:1 for large text
- **Never use color alone** to convey information - add icons, text, or patterns
- **Test with tools**: WebAIM Contrast Checker, Stark plugin

### Semantic Color Mapping

```html
<!-- Success states -->
<span class="text-green-600 bg-green-50 border-green-200">
  <!-- Warning states -->
  <span class="text-yellow-600 bg-yellow-50 border-yellow-200">
    <!-- Error/Danger states -->
    <span class="text-red-600 bg-red-50 border-red-200">
      <!-- Info states -->
      <span class="text-blue-600 bg-blue-50 border-blue-200">
        <!-- Neutral/muted -->
        <span class="text-gray-500 bg-gray-50 border-gray-200"></span></span></span></span
></span>
```

### Dark Mode Best Practices

- Don't just invert colors - reduce contrast for dark backgrounds
- Use softer whites (gray-100, gray-200) instead of pure white for text
- Reduce saturation of accent colors in dark mode
- Add subtle borders to maintain definition

```html
<div class="bg-gray-900 border-gray-700">
  <p class="text-gray-100"></p>
  <p class="text-gray-300"></p>
</div>
```

---

## Typography

### Font Properties

```html
<!-- Font size scale (with line-height) -->
<p class="text-xs">      <!-- 12px / 16px line-height -->
<p class="text-sm">      <!-- 14px / 20px line-height -->
<p class="="text-base">  <!-- 16px / 24px line-height -->
<p class="text-lg">      <!-- 18px / 28px line-height -->
<p class="text-xl">      <!-- 20px / 28px line-height -->
<p class="text-2xl">     <!-- 24px / 32px line-height -->
<p class="text-3xl">     <!-- 30px / 36px line-height -->
<p class="text-4xl">     <!-- 36px / 40px line-height -->
<p class="text-5xl">     <!-- 48px / 1 line-height -->
<p class="text-6xl">     <!-- 60px / 1 line-height -->
```

### Font Weight

```html
<p class="font-thin"><!-- 100 --></p>
<p class="font-extralight"><!-- 200 --></p>
<p class="font-light"><!-- 300 --></p>
<p class="font-normal"><!-- 400 - default --></p>
<p class="font-medium"><!-- 500 --></p>
<p class="font-semibold"><!-- 600 --></p>
<p class="font-bold"><!-- 700 --></p>
<p class="font-extrabold"><!-- 800 --></p>
<p class="font-black"><!-- 900 --></p>
```

### Line Height & Letter Spacing

```html
<!-- Line height -->
<p class="leading-none"><!-- 1 --></p>
<p class="leading-tight"><!-- 1.25 --></p>
<p class="leading-snug"><!-- 1.375 --></p>
<p class="leading-normal"><!-- 1.5 - default --></p>
<p class="leading-relaxed"><!-- 1.625 --></p>
<p class="leading-loose">
  <!-- 2 -->

  <!-- Letter spacing -->
</p>

<p class="tracking-tighter"><!-- -0.05em --></p>
<p class="tracking-tight"><!-- -0.025em --></p>
<p class="tracking-normal"><!-- 0 - default --></p>
<p class="tracking-wide"><!-- 0.025em --></p>
<p class="tracking-wider"><!-- 0.05em --></p>
<p class="tracking-widest"><!-- 0.1em --></p>
```

### Typography Hierarchy (Type Scale)

```
Display/Headline: 48-72px, Bold, Tight tracking
H1: 36-48px, Bold, -0.025em tracking
H2: 30-36px, Semibold, -0.025em tracking
H3: 24-30px, Semibold, Normal tracking
H4: 20-24px, Medium, Normal tracking
H5: 18-20px, Medium, Normal tracking
H6: 16-18px, Medium, Normal tracking
Body: 16px, Normal, 1.5-1.75 line-height
Small: 14px, Normal
Caption: 12px, Normal, Wide tracking
```

### Tailwind Typography Example

```html
<article class="prose prose-lg dark:prose-invert max-w-none">
  <h1>Main Heading</h1>
  <p class="lead">Introduction paragraph...</p>
  <h2>Section Heading</h2>
  <p>Body text content...</p>
</article>
```

### Readability Guidelines

- **Optimal line length**: 60-75 characters (use `max-w-prose` or `max-w-2xl`)
- **Line height**: 1.5-1.75 for body text
- **Paragraph spacing**: 1.5x the line height
- **Font size**: Minimum 16px for body text
- **Contrast**: Ensure sufficient contrast between text and background

### Font Pairing Principles

- **Maximum 3 fonts** per design
- **Pair contrasting styles**: Serif heading + Sans-serif body (or vice versa)
- **Use weight for hierarchy** instead of multiple fonts
- **Common pairings**:
  - Inter + Merriweather
  - Poppins + Playfair Display
  - Roboto + Roboto Slab
  - System fonts for UI, display fonts for hero text

```html
<!-- Example with Tailwind -->
<h1 class="font-serif text-4xl font-bold tracking-tight">
  <p class="font-sans text-base leading-relaxed"></p>
</h1>
```

---

## Spacing & Layout

### Spacing Scale

Tailwind uses a 4px base unit:

```
0   = 0px
1   = 4px
2   = 8px
3   = 12px
4   = 16px
5   = 20px
6   = 24px
8   = 32px
10  = 40px
12  = 48px
16  = 64px
20  = 80px
24  = 96px
32  = 128px
```

### Spacing Principles

- **8px grid system**: Use multiples of 8 for consistent spacing
- **Related elements**: Use smaller gaps (4-8px)
- **Section separators**: Use larger gaps (24-48px)
- **White space is design**: Don't fill every pixel

```html
<!-- Component internal spacing -->
<div class="p-4 space-y-2">
  <!-- Section spacing -->
  <section class="py-12 md:py-16 lg:py-20">
    <!-- Related items -->
    <div class="flex gap-2">
      <!-- Unrelated sections -->
      <div class="space-y-8"></div>
    </div>
  </section>
</div>
```

---

## Visual Hierarchy

### Establishing Hierarchy

1. **Size**: Larger elements attract more attention
2. **Color**: Bright/saturated colors pop, muted recede
3. **Weight**: Bold text stands out
4. **Position**: Top-left (Western reading), center, above fold
5. **Contrast**: High contrast draws the eye
6. **White space**: Isolated elements stand out
7. **Motion**: Animation captures attention

### F-Pattern vs Z-Pattern

- **F-Pattern**: Content-heavy pages (blogs, articles) - eye moves F-shaped
- **Z-Pattern**: Landing pages, minimal content - eye moves Z-shaped

---

## Shadows & Depth

```html
<!-- Subtle elevation -->
<div class="shadow-sm">
  <!-- Cards, buttons -->

  <!-- Default elevation -->
  <div class="shadow">
    <!-- Dropdowns -->

    <!-- Medium elevation -->
    <div class="shadow-md">
      <!-- Popovers -->

      <!-- High elevation -->
      <div class="shadow-lg">
        <!-- Modals -->

        <!-- Very high elevation -->
        <div class="shadow-xl shadow-2xl">
          <!-- Floating elements -->

          <!-- Inner shadow -->
          <div class="shadow-inner">
            <!-- Inputs, pressed states -->

            <!-- Colored shadow (modern glow effect) -->
            <button class="shadow-lg shadow-blue-500/25"></button>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
```

---

## Border Radius

```html
<div class="rounded-none">
  <!-- 0 -->
  <div class="rounded-sm">
    <!-- 2px -->
    <div class="rounded">
      <!-- 4px - default -->
      <div class="rounded-md">
        <!-- 6px -->
        <div class="rounded-lg">
          <!-- 8px -->
          <div class="rounded-xl">
            <!-- 12px -->
            <div class="rounded-2xl">
              <!-- 16px -->
              <div class="rounded-3xl">
                <!-- 24px -->
                <div class="rounded-full"><!-- 9999px - pill/circle --></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
```

### Radius Guidelines

- **Consistent within UI**: Same radius for similar components
- **Smaller for dense UIs**: Use sm/md for tables, lists
- **Larger for emphasis**: Use lg/xl for hero cards
- **Full for avatars, badges, pills**: `rounded-full`

---

## Gradients

```html
<!-- Linear gradients -->
<div class="bg-gradient-to-r from-blue-500 to-purple-600">
  <div class="bg-gradient-to-br from-green-400 to-blue-500">
    <!-- Three color gradient -->
    <div class="bg-gradient-to-r from-red-500 via-yellow-500 to-green-500">
      <!-- Gradient text -->
      <span class="bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-violet-500">
        <!-- Gradient border -->
        <div class="p-[2px] bg-gradient-to-r from-pink-500 to-violet-500 rounded-lg">
          <div class="bg-white rounded-lg"></div></div
      ></span>
    </div>
  </div>
</div>
```

---

## Animations & Transitions

### Transitions

```html
<!-- Common transitions -->
<button class="transition-colors duration-200">
  <button class="transition-transform duration-300">
    <button class="transition-all duration-300 ease-in-out">
      <!-- Hover effects -->
      <div class="hover:scale-105 transition-transform">
        <div class="hover:-translate-y-1 transition-transform">
          <div class="hover:shadow-lg transition-shadow"></div>
        </div>
      </div>
    </button>
  </button>
</button>
```

### Animation Classes

```html
<div class="animate-spin">
  <!-- Loading spinner -->
  <div class="animate-ping">
    <!-- Notification dot -->
    <div class="animate-pulse">
      <!-- Skeleton loading -->
      <div class="animate-bounce"><!-- Scroll indicator --></div>
    </div>
  </div>
</div>
```

---

## Responsive Design

### Breakpoints

```
sm   = 640px   (mobile landscape)
md   = 768px   (tablets)
lg   = 1024px  (small laptops)
xl   = 1280px  (desktops)
2xl  = 1536px  (large screens)
```

### Mobile-First Approach

```html
<!-- Mobile-first responsive -->
<div class="text-sm md:text-base lg:text-lg">
  <div class="p-4 md:p-6 lg:p-8">
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
      <div class="flex-col md:flex-row"></div>
    </div>
  </div>
</div>
```

---

## Accessibility (a11y)

### Color Contrast

- Use contrast checking tools
- Never rely on color alone
- Provide focus indicators

### Focus States

```html
<button class="focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"></button>
```

### ARIA & Semantic HTML

```html
<!-- Use semantic elements -->
<header>
  ,
  <nav>
    ,
    <main>
      ,
      <article>
        ,
        <section>
          ,
          <aside>
            ,
            <footer>
              <!-- Labels for interactive elements -->
              <button aria-label="Close menu">
                <img alt="Product photo showing..." />

                <!-- States -->
                <button aria-pressed="true">
                  <div aria-expanded="false"></div>
                </button>
              </button>
            </footer>
          </aside>
        </section>
      </article>
    </main>
  </nav>
</header>
```

---

## Common UI Patterns

### Buttons

```html
<!-- Primary -->
<button
  class="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg transition-colors"
>
  <!-- Secondary -->
  <button
    class="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-900 font-medium rounded-lg transition-colors"
  >
    <!-- Outline -->
    <button
      class="px-4 py-2 border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-medium rounded-lg transition-colors"
    >
      <!-- Ghost -->
      <button
        class="px-4 py-2 hover:bg-gray-100 text-gray-600 font-medium rounded-lg transition-colors"
      >
        <!-- Sizes -->
        <button class="px-2 py-1 text-sm">
          <!-- Small -->
          <button class="px-4 py-2 text-base">
            <!-- Medium -->
            <button class="px-6 py-3 text-lg"><!-- Large --></button>
          </button>
        </button>
      </button>
    </button>
  </button>
</button>
```

### Cards

```html
<div
  class="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-lg transition-shadow p-6 border border-gray-100 dark:border-gray-700"
>
  <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-2">Title</h3>
  <p class="text-gray-600 dark:text-gray-300">Description text...</p>
</div>
```

### Forms

```html
<div class="space-y-4">
  <label class="block">
    <span class="text-sm font-medium text-gray-700 dark:text-gray-200">Label</span>
    <input
      type="text"
      class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
      placeholder="Placeholder"
    />
  </label>
</div>
```

### Badges/Tags

```html
<span
  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
>
  Badge
</span>
```

---

## Design Checklist

Before finalizing any design:

- [ ] Consistent color palette used throughout
- [ ] Typography hierarchy is clear
- [ ] Sufficient color contrast (WCAG AA minimum)
- [ ] Spacing follows consistent rhythm (4px/8px grid)
- [ ] Interactive elements have hover/focus states
- [ ] Responsive across all breakpoints
- [ ] Dark mode is readable
- [ ] Loading/empty states designed
- [ ] Accessibility labels present
- [ ] Animations are purposeful, not distracting
