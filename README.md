# Theme Override Chrome Extension

A beautiful Chrome extension that allows you to override website color scheme preferences with an animated toggle, solving the problem where websites automatically use your browser's dark mode setting when you prefer light mode for specific sites.

## Features

✨ **Beautiful UI**: Clean, animated toggle with gradient background
🎯 **Per-Site Control**: Set different themes for each website
🔄 **Smooth Animations**: Polished transitions and hover effects
💾 **Persistent Settings**: Remembers your preferences for each site
🌓 **Three Modes**: System default, Force Light, Force Dark
🧼 **Clean Reset**: Reset all sites to system default with one click

## Installation Instructions

### Method 1: Load as Developer Extension (Recommended for testing)

1. **Open Chrome Extensions Page**:
   - Go to `chrome://extensions/`
   - Or click menu (⋮) → More tools → Extensions

2. **Enable Developer Mode**:
   - Toggle the "Developer mode" switch in the top right

3. **Load the Extension**:
   - Click "Load unpacked"
   - Navigate to and select the `theme-override-extension` folder
   - The extension should now appear in your extensions list

4. **Pin the Extension** (Optional):
   - Click the puzzle piece icon in the toolbar
   - Pin "Theme Override" for easy access

### Method 2: Package as .crx (For distribution)

If you want to create a packaged extension:

1. Go to `chrome://extensions/`
2. Enable Developer mode
3. Click "Pack extension"
4. Select the extension folder
5. Chrome will create a `.crx` file you can distribute

## How to Use

1. **Navigate to any website** where you want to override the theme
2. **Click the extension icon** in the toolbar
3. **Choose your preferred mode**:
   - **System**: Use browser's default (respects your OS setting)
   - **Light**: Force light mode regardless of browser setting
   - **Dark**: Force dark mode regardless of browser setting
4. The setting is **automatically saved** for that specific website
5. Use **"Reset All Sites"** to clear all overrides

## How It Works

The extension works by:

1. **Injecting CSS** that overrides the `color-scheme` property
2. **Blocking media queries** for `prefers-color-scheme`
3. **Storing preferences** per domain using Chrome's storage API
4. **Applying settings** automatically when you revisit sites

## Files Structure

```
theme-override-extension/
├── manifest.json          # Extension configuration
├── popup.html            # Extension popup interface
├── popup.css             # Beautiful styling and animations
├── popup.js              # Popup logic and communication
├── content.js            # Content script for theme override
├── background.js         # Background service worker
├── icons/                # Extension icons
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   ├── icon128.png
│   ├── icon.svg          # Source SVG icon
│   └── icon-generator.html # Tool to create better icons
└── README.md            # This file
```

## Troubleshooting

### Extension not working on a site?
- Refresh the page after changing the setting
- Some sites with strict CSP might resist override
- Check the console for any errors

### Settings not persisting?
- Make sure Chrome's storage permissions are enabled
- Check if you're in incognito mode (different storage)

### Icon not showing up?
- Try refreshing the extensions page
- Reload the extension (toggle off/on)

## Customization

### Improve the Icons
The current icons are basic placeholders. For better icons:
1. Use the provided `icon.svg` as a base
2. Convert to PNG at required sizes using online tools
3. Or use the `icon-generator.html` file to create custom icons

### Modify the Theme
Edit `popup.css` to change:
- Colors and gradients
- Animation timing and effects
- Layout and sizing

### Add More Features
The extension is designed to be easily extensible:
- Add keyboard shortcuts in `manifest.json`
- Implement import/export of settings
- Add more granular controls (per-page vs per-domain)

## Browser Compatibility

- **Chrome**: Fully supported ✅
- **Edge**: Should work (uses Chrome extension format) ✅
- **Firefox**: Would need manifest v2 adaptation ❌
- **Safari**: Not compatible ❌

## Privacy

This extension:
- ✅ Only stores theme preferences locally
- ✅ Does not collect or transmit any data
- ✅ Only requests necessary permissions
- ✅ Works entirely offline after installation

## Contributing

Feel free to improve this extension! Some ideas:
- Better icon designs
- More animation options
- Keyboard shortcuts
- Options page for advanced settings
- Firefox compatibility

## License

This project is open source. Feel free to use, modify, and distribute as needed.