# 🚀 Nodel

A lightweight and beautiful **nodemon alternative** built with **Node.js**, **Chokidar**, and **Chalk**.

Nodel watches your project files and automatically restarts your application whenever changes are detected.

---

## ✨ Features

* 🔄 Automatic application restart on file changes
* 🎨 Beautiful colorful terminal output with Chalk
* ⚡ Fast file watching powered by Chokidar
* 📁 Custom watch directories
* 📄 Custom file extensions support
* 🚫 Smart ignore rules
* 🐛 Debug mode
* 💀 Graceful process shutdown
* 🔧 Works with Node.js, Python, Go, and any executable command

---

## 📦 Installation

### Global Installation

```bash
npm install -g @amirhesam/nodel-cli
```

### Local Installation

```bash
npm install @amirhesam/nodel-cli
```

---

## 🚀 Usage

### Run a Node.js Application

```bash
nodel "node server.js"
```

### Run with Arguments

```bash
nodel "node server.js --port=3000"
```

### Run an NPM Script

```bash
nodel "npm run dev"
```

### Run a Python Application

```bash
nodel "python app.py"
```

### Run a Go Application

```bash
nodel "go run main.go"
```

---

## ⚙️ Options

| Option               | Description                |
| -------------------- | -------------------------- |
| `--help`             | Show help menu             |
| `--version`          | Show version               |
| `--watch <path>`     | Watch a specific directory |
| `--ext <extensions>` | Watch specific extensions  |
| `DEBUG=true`         | Enable debug logs          |

### Example

Watch only JavaScript and JSON files:

```bash
nodel node server.js --ext js,json
```

Watch a specific folder:

```bash
nodel node server.js --watch src
```

Enable debug mode:

```bash
DEBUG=true nodel node server.js
```

---

## 📂 Default Watched Extensions

```text
.js
.json
.mjs
.cjs
.ts
.jsx
.tsx
.html
.css
.scss
.less
.vue
.svelte
```

---

## 🚫 Ignored Files & Directories

```text
node_modules/
.git/
dist/
build/
coverage/
.vscode/
.idea/
*.log
*.tmp
*.swp
*.swo
.env
```

---

## 📸 Example Output

```bash
════════════════════════════════════════════════════════════
🚀 nodel v1.0.4
A beautiful nodemon-like tool with Chalk styling
════════════════════════════════════════════════════════════

📁 Directory: /home/user/project
⚡ Command: node server.js
👀 Watching: .

[12:00:01 PM] ✓ Watcher is ready!
[12:00:01 PM] ✓ Process started successfully!

[12:00:10 PM] 📝 src/index.js
[12:00:10 PM] ℹ Restarting due to file changes...
```

---

## 🛠 Dependencies

* Chokidar
* Chalk

---

## 📄 package.json

```json
{
  "bin": {
    "nodel": "index.js"
  }
}
```

This allows the command:

```bash
nodel
```

to be executed globally after installation.

---

## 👨‍💻 Author

**Amirhesam Bandegan**

GitHub: https://github.com/ahbandegan
---

## 📜 License

ISC License

---

## ⭐ Support

If you like this project:

* ⭐ Star the repository
* 🐛 Report bugs
* 💡 Suggest new features
* 🔀 Submit pull requests

Happy Coding! 🚀
