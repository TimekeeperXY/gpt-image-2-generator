# GPT-IMAGE-2 PRO

A modern AI image generation web application built with React, Vite, and Framer Motion.

## Features

- **AI Image Generation**: Integrate with the gpt-image-2 API for high-quality image creation.
- **Responsive Design**: Premium dark mode UI with glassmorphism effects.
- **Local History**: Save and manage your generation history using IndexedDB (Dexie.js).
- **Customizable Options**: Select aspect ratios (1:1, 16:9, 9:16) and toggle 2K enhancement.
- **High Performance**: Built with Vite for ultra-fast development and optimized production builds.

## Deployment

This project is configured for automated deployment to **GitHub Pages** via GitHub Actions.

## Getting Started

### Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start development server:
   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```

### GitHub Deployment

1. Create a new repository on GitHub.
2. Add the remote origin:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   ```
3. Push to main:
   ```bash
   git push -u origin main
   ```
4. Go to **Settings > Pages** on GitHub and set the source to **GitHub Actions**.

## License

MIT
