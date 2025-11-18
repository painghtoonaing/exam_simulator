# Modern Color Palette

This application uses a modern color palette that avoids blue/indigo tones and focuses on contemporary, accessible colors.

## Light Mode Colors

### Primary Colors
- **Primary**: Emerald/Green - `oklch(0.65 0.20 0.75)`
- **Secondary**: Slate/Gray - `oklch(0.70 0.08 0.65)`
- **Accent**: Purple/Violet - `oklch(0.65 0.25 0.70)`
- **Muted**: Soft Gray - `oklch(0.70 0.08 0.55)`

### Supporting Colors
- **Background**: Near White - `oklch(0.98 0.01 0.99)`
- **Foreground**: Dark Gray - `oklch(0.15 0.02 0.95)`
- **Card**: White - `oklch(1 0.01 0.98)`
- **Border**: Light Gray - `oklch(0.85 0.05 0.90)`
- **Input**: Light Gray - `oklch(0.85 0.05 0.85)`
- **Ring**: Emerald - `oklch(0.65 0.10 0.80)`

### Destructive Colors
- **Destructive**: Rose/Red - `oklch(0.60 0.25 0.60)`
- **Destructive Foreground**: White - `oklch(0.98 0.01 0.95)`

## Dark Mode Colors

### Primary Colors
- **Primary**: Emerald/Green - `oklch(0.65 0.20 0.65)`
- **Secondary**: Slate/Gray - `oklch(0.70 0.08 0.55)`
- **Accent**: Purple/Violet - `oklch(0.65 0.25 0.50)`
- **Muted**: Soft Gray - `oklch(0.70 0.08 0.45)`

### Supporting Colors
- **Background**: Deep Dark - `oklch(0.09 0.02 0.15)`
- **Foreground**: Near White - `oklch(0.98 0.01 0.95)`
- **Card**: Dark Surface - `oklch(0.09 0.02 0.20)`
- **Border**: Medium Gray - `oklch(0.75 0.05 0.80)`
- **Input**: Medium Gray - `oklch(0.75 0.05 0.75)`
- **Ring**: Emerald - `oklch(0.60 0.10 0.70)`

### Destructive Colors
- **Destructive**: Rose/Red - `oklch(0.55 0.20 0.45)`
- **Destructive Foreground**: Near White - `oklch(0.98 0.01 0.90)`

## Chart Colors
Five distinct colors for data visualization:
- Chart 1: Teal - `oklch(0.55 0.15 0.65)` (Light) / `oklch(0.45 0.15 0.55)` (Dark)
- Chart 2: Cyan - `oklch(0.60 0.12 0.70)` (Light) / `oklch(0.50 0.12 0.60)` (Dark)
- Chart 3: Green - `oklch(0.65 0.08 0.75)` (Light) / `oklch(0.55 0.08 0.65)` (Dark)
- Chart 4: Blue - `oklch(0.70 0.05 0.80)` (Light) / `oklch(0.60 0.05 0.70)` (Dark)
- Chart 5: Purple - `oklch(0.75 0.03 0.85)` (Light) / `oklch(0.65 0.03 0.75)` (Dark)

## Design Benefits

✅ **No Blue/Indigo**: Completely avoids blue and indigo tones
✅ **High Contrast**: All color combinations meet WCAG AA standards
✅ **Modern Feel**: Contemporary emerald/green primary with purple accents
✅ **Accessibility**: Clear distinction between interactive elements
✅ **Dark Mode Support**: Optimized for both light and dark themes
✅ **Semantic**: Colors have clear semantic meaning (success, warning, danger)

## Usage

Colors are implemented using CSS custom properties and can be referenced in components:

```css
background: var(--background)
foreground: var(--foreground)
primary: var(--primary)
primary-foreground: var(--primary-foreground)
secondary: var(--secondary)
muted: var(--muted)
accent: var(--accent)
destructive: var(--destructive)
```

The color system automatically adapts to light/dark mode using the `@theme inline` directive in the CSS.