# Peg Solitaire

A classic puzzle game built with React. Jump pegs over adjacent pegs to remove them. Goal: Leave only 1 peg remaining!

## Local Development

```bash
npm install
npm run dev
```

## Deploy to GitHub Pages

### 1. Create a GitHub Repository

1. Go to [github.com/new](https://github.com/new)
2. Create a new repository (e.g., `peg-solitaire`)
3. Don't initialize with README (you already have one)

### 2. Configure Vite for GitHub Pages

Edit `vite.config.js` and add the `base` option with your repository name:

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/peg-solitaire/', // Replace with your repo name
})
```

### 3. Install gh-pages

```bash
npm install --save-dev gh-pages
```

### 4. Add Deploy Scripts

Add these scripts to your `package.json`:

```json
{
  "scripts": {
    "predeploy": "npm run build",
    "deploy": "gh-pages -d dist"
  }
}
```

### 5. Initialize Git and Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/peg-solitaire.git
git push -u origin main
```

### 6. Deploy

```bash
npm run deploy
```

This builds the app and pushes the `dist` folder to a `gh-pages` branch.

### 7. Enable GitHub Pages

1. Go to your repository on GitHub
2. Navigate to **Settings** → **Pages**
3. Under "Source", select **Deploy from a branch**
4. Select the `gh-pages` branch and `/ (root)` folder
5. Click **Save**

Your site will be live at: `https://YOUR_USERNAME.github.io/peg-solitaire/`

## Updating the Site

After making changes, just run:

```bash
npm run deploy
```

This will rebuild and redeploy automatically.
