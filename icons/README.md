# Icon Generation Instructions

Since we need PNG files for the Chrome extension, you have a few options:

## Option 1: Use an online SVG to PNG converter
1. Go to https://cloudconvert.com/svg-to-png or similar
2. Upload the `icon.svg` file from the icons folder
3. Convert to PNG at these sizes:
   - 16x16 pixels → save as `icon16.png`
   - 32x32 pixels → save as `icon32.png`
   - 48x48 pixels → save as `icon48.png`
   - 128x128 pixels → save as `icon128.png`

## Option 2: Use a graphics program
- Open `icon.svg` in GIMP, Photoshop, or Inkscape
- Export as PNG at the required sizes
- Make sure to maintain aspect ratio

## Option 3: Use Node.js (if you have it)
Run these commands in the extension directory:

```bash
npm install sharp
node -e "
const sharp = require('sharp');
const fs = require('fs');
const svg = fs.readFileSync('icons/icon.svg');
[16, 32, 48, 128].forEach(size => {
  sharp(svg).resize(size, size).png().toFile(\`icons/icon\${size}.png\`);
});
"
```

## Option 4: Use placeholder PNGs (for testing)
I'll create simple colored square PNGs for testing purposes below.

The SVG icon I created features:
- A gradient background (purple to blue)
- Split design with sun (left) and moon (right)
- Clean, modern look that works at small sizes
- White border for visibility on dark backgrounds