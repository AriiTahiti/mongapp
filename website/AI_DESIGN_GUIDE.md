# AI Design Guide for MongApp Website

This guide helps you use Claude AI to design and modify this website effectively.

## Quick Start

This is a **Vite + TypeScript + Tailwind CSS** website. It's simple, fast, and perfect for AI-assisted design.

## Project Structure

```
website/
├── src/
│   ├── main.ts           # Main TypeScript entry point
│   ├── style.css         # Tailwind CSS styles
│   ├── components/       # TypeScript components
│   ├── types/           # TypeScript type definitions
│   └── utils/           # Utility functions
├── index.html           # Main HTML file
├── tailwind.config.js   # Tailwind configuration
└── tsconfig.json        # TypeScript configuration
```

## How to Run

```bash
npm install
npm run dev
```

Website opens at `http://localhost:3002`

## Tailwind CSS Classes You Can Use

### Layout
- `container`, `max-w-{size}`, `mx-auto`
- `flex`, `grid`, `grid-cols-{n}`
- `hidden`, `block`, `inline-block`

### Spacing
- `p-{n}`, `m-{n}`, `px-{n}`, `py-{n}`
- `space-x-{n}`, `space-y-{n}`
- `gap-{n}`

### Typography
- `text-{size}`: `text-xs`, `text-sm`, `text-base`, `text-lg`, `text-xl`, `text-2xl`, `text-3xl`, `text-4xl`, `text-5xl`, `text-6xl`
- `font-{weight}`: `font-light`, `font-normal`, `font-medium`, `font-semibold`, `font-bold`
- `text-{color}-{shade}`: `text-gray-900`, `text-primary-600`, etc.

### Colors (Configured)
- Primary: `primary-50` to `primary-900`
- Gray: `gray-50` to `gray-900`
- Semantic: `red`, `green`, `blue`, `yellow`

### Effects
- `shadow-{size}`: `shadow-sm`, `shadow`, `shadow-md`, `shadow-lg`, `shadow-xl`, `shadow-2xl`
- `rounded-{size}`: `rounded`, `rounded-md`, `rounded-lg`, `rounded-xl`, `rounded-2xl`, `rounded-full`
- `hover:`, `focus:`, `active:` prefixes for states

### Animation Classes (Custom)
- `animate-fade-in`
- `animate-slide-up`
- `animate-bounce-slow`

## Common Design Patterns

### Hero Section
```html
<section class="pt-32 pb-20 px-4 bg-gradient-to-b from-white to-gray-50">
  <div class="max-w-7xl mx-auto text-center">
    <h1 class="text-5xl md:text-6xl font-bold mb-6">
      Your Title Here
    </h1>
    <p class="text-xl text-gray-600 mb-8">
      Description
    </p>
    <button class="btn-primary">CTA Button</button>
  </div>
</section>
```

### Feature Card
```html
<div class="feature-card">
  <div class="w-12 h-12 bg-primary-100 rounded-lg mb-4">
    <!-- Icon -->
  </div>
  <h3 class="text-xl font-semibold mb-2">Feature Title</h3>
  <p class="text-gray-600">Feature description</p>
</div>
```

### Section Container
```html
<section class="py-20 px-4">
  <div class="max-w-7xl mx-auto">
    <!-- Content -->
  </div>
</section>
```

## TypeScript Components

### Adding New Features
1. Define types in `src/types/index.ts`
2. Create component in `src/components/`
3. Import and use in `src/main.ts`

### Example Component
```typescript
// src/components/feature.ts
import { Feature } from '../types';

export class FeatureSection {
  private features: Feature[] = [];
  
  constructor(features: Feature[]) {
    this.features = features;
  }
  
  render(): string {
    return this.features.map(f => `
      <div class="feature-card">
        <h3>${f.title}</h3>
        <p>${f.description}</p>
      </div>
    `).join('');
  }
}
```

## Common AI Prompts for Design

### Change Color Scheme
"Change the primary color from blue to [color] throughout the website"

### Add New Section
"Add a testimonials section with 3 customer reviews after the features section"

### Modify Layout
"Make the hero section more dramatic with a larger headline and animated background"

### Add Animations
"Add subtle hover animations to all cards and buttons"

### Responsive Design
"Ensure the navigation menu works well on mobile devices"

### Content Updates
"Update the features section to highlight [specific features]"

## Best Practices

1. **Use Tailwind Classes**: Prefer Tailwind utility classes over custom CSS
2. **TypeScript First**: All JavaScript should be TypeScript
3. **Semantic HTML**: Use proper HTML5 elements
4. **Accessibility**: Include alt text, ARIA labels where needed
5. **Performance**: Keep images optimized, use lazy loading

## File Locations

- **HTML Structure**: `index.html`
- **Styles**: `src/style.css`
- **TypeScript Logic**: `src/main.ts`
- **Components**: `src/components/`
- **Types**: `src/types/`
- **Tailwind Config**: `tailwind.config.js`

## Testing Changes

After making changes:
1. Save files
2. Vite auto-reloads at `http://localhost:3002`
3. Check responsive design
4. Test interactions

## Common Issues & Solutions

### Styles Not Applying
- Check if Tailwind class exists
- Ensure class is in `content` paths in `tailwind.config.js`
- Run `npm run dev` to rebuild

### TypeScript Errors
- Check types in `src/types/index.ts`
- Ensure imports are correct
- Run TypeScript compiler: `npx tsc --noEmit`

### Build Issues
- Clear cache: `rm -rf node_modules/.vite`
- Reinstall: `npm install`
- Check for syntax errors in HTML/TS files