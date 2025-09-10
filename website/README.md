# MongApp Website

A simple, modern landing page built with **Vite**, **TypeScript**, and **Tailwind CSS**.

## Features

- ⚡ **Vite** - Lightning fast build tool
- 🎨 **Tailwind CSS** - Utility-first CSS framework
- 📘 **TypeScript** - Type-safe JavaScript
- 🎯 **Alpine.js** - Lightweight reactive framework
- 📱 **Responsive** - Mobile-first design
- 🚀 **Fast** - Optimized for performance

## Quick Start

```bash
# Install dependencies
npm install

# Start development server (opens at http://localhost:3002)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
website/
├── src/
│   ├── main.ts          # Main TypeScript entry
│   ├── style.css        # Tailwind styles
│   ├── components/      # TypeScript components
│   ├── types/          # Type definitions
│   └── utils/          # Utility functions
├── index.html          # Main HTML page
├── tailwind.config.js  # Tailwind configuration
├── tsconfig.json       # TypeScript configuration
├── vite.config.js      # Vite configuration
└── AI_DESIGN_GUIDE.md  # Guide for AI-assisted design
```

## Customization

### Colors
Edit `tailwind.config.js` to change the color scheme:
```javascript
colors: {
  primary: {
    // Your custom colors
  }
}
```

### Content
- Edit `index.html` for structure
- Modify `src/main.ts` for functionality
- Update `src/style.css` for custom styles

### Components
Create new TypeScript components in `src/components/`:
```typescript
export class MyComponent {
  // Your component logic
}
```

## AI-Assisted Design

This project is optimized for design with Claude AI. See `AI_DESIGN_GUIDE.md` for:
- Common Tailwind classes
- Design patterns
- Example prompts
- Best practices

## Development Tips

1. **Hot Reload**: Changes auto-refresh in browser
2. **TypeScript**: All `.ts` files are type-checked
3. **Tailwind IntelliSense**: Install VS Code extension for autocomplete
4. **Build Size**: Production build is optimized and minified

## Deployment

Build the project:
```bash
npm run build
```

The `dist/` folder contains static files ready for deployment to:
- Netlify
- Vercel
- GitHub Pages
- Any static hosting service

## License

MIT