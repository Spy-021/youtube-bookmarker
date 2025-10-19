# 📺 YouTube Bookmarker

A Chrome extension that lets you bookmark timestamps in YouTube videos, making it easy to save and jump back to your favorite moments.

## ✨ Features

- **⏱️ Timestamp Bookmarking** - Save any moment in a YouTube video with a single click
- **📝 Auto-Generated Descriptions** - Each bookmark includes the video title and timestamp
- **🎯 Quick Navigation** - Jump to any saved timestamp instantly
- **🗂️ Per-Video Storage** - Bookmarks are organized by video ID
- **🔄 Persistent Storage** - All bookmarks are synced across your Chrome browsers
- **🎨 Integrated UI** - Bookmark button appears directly in YouTube's player controls

## 🚀 Installation

### From Source

1. **Clone the repository**
   ```bash
   git clone https://github.com/Spy-021/youtube-bookmarker.git
   cd youtube-bookmarker
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Build the extension**
   ```bash
   npm run build
   ```

4. **Load in Chrome**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right)
   - Click "Load unpacked"
   - Select the `dist/` folder from the project directory

## 🎮 Usage

### Creating Bookmarks

1. Navigate to any YouTube video
2. Look for the bookmark icon (📌) in the video player's control bar
3. Click the icon to bookmark the current timestamp
4. The bookmark is automatically saved with the video title and timestamp

### Viewing Bookmarks

1. Click the extension icon in your browser toolbar
2. A popup will display all bookmarks for the current video
3. Click the **Play** button (▶️) to jump to that timestamp
4. Click the **Delete** button (🗑️) to remove a bookmark

### Managing Bookmarks

- **Jump to Timestamp**: Click the play icon next to any bookmark
- **Delete Bookmark**: Click the delete icon to remove it
- **Auto-Sort**: Bookmarks are automatically sorted by timestamp

## 🛠️ Development

### Prerequisites

- Node.js 18+
- npm or yarn
- Chrome browser

### Project Structure

```
youtube-bookmarker/
├── assets/              # Extension icons and images
├── background.js        # Background service worker
├── contentScript.js     # Content script (runs on YouTube pages)
├── popup.html          # Extension popup UI
├── popup.js            # Popup logic
├── popup.css           # Popup styles
├── utils.js            # Shared utility functions
├── manifest.json       # Extension manifest
├── vite.config.js      # Vite build configuration
└── package.json        # Project dependencies
```

### Available Scripts

```bash
npm run dev      # Development mode with hot reload
npm run build    # Production build (outputs to dist/)
```

### Tech Stack

- **Vanilla JavaScript** - No framework dependencies
- **Chrome Extension APIs** - Storage, Tabs, Runtime
- **Vite** - Fast build tool and bundler
- **ES6 Modules** - Modern JavaScript module system
- **JSDoc** - Type annotations for better IDE support

### Code Quality

- **ESLint** - Code linting with Neostandard
- **TypeScript Definitions** - Full Chrome API type support via `@types/chrome`
- **JSDoc Comments** - Comprehensive documentation

## 🔧 Configuration

### ESLint

The project uses [Neostandard](https://github.com/neostandard/neostandard) for linting:

```javascript
// eslint.config.js
import neostandard from 'neostandard'
import globals from 'globals'

export default neostandard({
  globals: {
    ...globals.browser,
    chrome: 'readonly'
  }
})
```

### TypeScript Support in JavaScript

The project uses JSDoc for type annotations and `jsconfig.json` for IDE support:

```json
{
  "compilerOptions": {
    "allowJs": true,
    "checkJs": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "types": ["chrome"]
  }
}
```

## 📦 Building for Production

1. **Run the build command**
   ```bash
   npm run build
   ```

2. **The `dist/` folder** will contain the production-ready extension:
   ```
   dist/
   ├── assets/
   ├── background.js
   ├── contentScript.js
   ├── popup.html
   ├── popup.js
   ├── popup.css
   └── manifest.json
   ```

3. **Test the build** by loading the `dist/` folder in Chrome

## 🐛 Troubleshooting

### Extension not appearing on YouTube
- Make sure you've reloaded the extension in `chrome://extensions/`
- Hard refresh the YouTube page (Ctrl+Shift+R)
- Check the console for any error messages

### Bookmarks not saving
- Check that the extension has the `storage` permission
- Verify you're on a YouTube video page (`youtube.com/watch?v=...`)
- Open DevTools and check for JavaScript errors

### Service Worker issues
- Go to `chrome://extensions/`
- Find your extension
- Click "Inspect views: service worker" to see background script logs

## 🔑 Permissions

The extension requires the following permissions:

- **`storage`** - To save and retrieve bookmarks
- **`tabs`** - To detect YouTube video pages and send messages
- **`host_permissions`** - To run on `https://*.youtube.com/*`

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- Built with [Vite](https://vitejs.dev/)
- Uses [vite-plugin-web-extension](https://github.com/aklinker1/vite-plugin-web-extension)
- Icons from various sources (ensure you have appropriate licenses)

## 📧 Support

If you have any questions or run into issues, please open an issue on GitHub.

---

Made with ❤️ for YouTube enthusiasts
