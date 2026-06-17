#!/usr/bin/env node
const chokidar = require("chokidar");
const { spawn } = require("child_process");
const chalk = new (require("chalk").Chalk)();
const path = require("path");
const fs = require("fs");
const package = require("./package.json");

// ====== Package Info ======
const PKG = {
  name: package.name,
  version: package.version,
  description: package.description,
};

console.log(process.env)

// ====== Parse Arguments ======
const args = process.argv.slice(2);
const cmd = args[0]; // First argument is the command
const appArgs = args.slice(1); // Rest are arguments for the app

// ====== Configuration ======
const CONFIG = {
  ignored: [
    "node_modules/**",
    ".git/**",
    "dist/**",
    "build/**",
    "*.log",
    ".env",
    "coverage/**",
    ".vscode/**",
    ".idea/**",
    "*.tmp",
    "*.swp",
    "*.swo",
  ],
  watchPath: ".",
  debounceDelay: 300,
  stabilityThreshold: 200,
  pollInterval: 100,
  usePolling: false, // Set to true for Windows
  watchExtensions: [
    ".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", // JavaScript/TypeScript
    ".py", ".pyi", ".pyc", ".pyd", // Python
    ".rb", ".erb", // Ruby
    ".php", ".php3", ".php4", ".php5", ".php7", ".phtml", // PHP
    ".java", ".jsp", ".jspx", // Java
    ".go", // Golang
    ".rs", // Rust
    ".swift", // Swift
    ".kt", ".kts", // Kotlin
    ".scala", ".sc", // Scala
    ".clj", ".cljs", ".cljc", ".edn", // Clojure
    ".ex", ".exs", // Elixir
    ".erl", ".hrl", // Erlang
    ".lua", // Lua
    ".r", ".rdata", // R
    ".dart", // Dart
    ".nim", // Nim
    ".cr", // Crystal
    ".zig", // Zig
    ".v", // Vlang
    ".fs", ".fsi", ".fsx", ".fsscript", // F#
    ".cs", ".csx", ".cshtml", // C#
    ".cpp", ".cc", ".cxx", ".c++", ".h", ".hh", ".hpp", ".hxx", // C/C++
    ".c", ".h", // C
    ".m", ".mm", // Objective-C/Objective-C++
    ".pl", ".pm", ".t", ".pod", // Perl
    ".tcl", ".tk", // Tcl/Tk
    ".lisp", ".lsp", ".cl", // Lisp
    ".ml", ".mli", ".mll", ".mly", // OCaml
    ".hs", ".lhs", // Haskell
    ".erl", ".hrl", // Erlang
    ".sql", ".psql", ".pgsql", // SQL
    ".d", // D language
    ".cmake", ".cmake.in", // CMake
    ".makefile", ".mk", // Makefile
    ".groovy", ".gvy", ".gy", ".gsh", // Groovy
    
    ".html", ".htm", ".shtml", ".xhtml", // HTML
    ".css", ".scss", ".sass", ".less", ".styl", // CSS
    ".vue", ".svelte", // Frameworks JS
    ".htm", ".xhtml", // HTML variants
    ".xml", ".xsl", ".xslt", ".xsd", ".dtd", // XML
    ".svg", // SVG
    ".json", ".jsonc", ".json5", // JSON
    ".yaml", ".yml", // YAML
    ".toml", // TOML
    ".ini", ".cfg", ".conf", ".config", // Config files
    ".env", // Environment variables
    ".sh", ".bash", ".zsh", ".fish", // Shell scripts
    ".ps1", ".psm1", ".psd1", // PowerShell
    
    ".twig", // Twig (PHP template)
    ".jinja", ".jinja2", // Jinja (Python template)
    ".ejs", // EJS template
    ".hbs", ".handlebars", // Handlebars
    ".mustache", // Mustache
    ".pug", ".jade", // Pug/Jade
    ".njk", // Nunjucks
    ".liquid", // Liquid
    ".md", ".markdown", ".mdown", ".mdx", // Markdown
    ".asciidoc", ".adoc", // AsciiDoc
    ".rst", // reStructuredText
    ".tex", ".latex", // LaTeX
    ".txt", ".text", // Plain text
    ".log", // Log files
    ".csv", ".tsv", // Data files
    
    ".rkt", // Racket
    ".ss", ".scm", // Scheme
    ".el", // Emacs Lisp
    ".vim", ".vimplugin", // Vim script
    ".coffee", // CoffeeScript
    ".ls", // LiveScript
    ".pegjs", // PEG.js
    ".proto", // Protocol Buffers
    ".thrift", // Thrift
    ".graphql", ".gql", // GraphQL
    ".prisma", // Prisma
    ".tf", ".tfvars", // Terraform
    ".hcl", // HCL
    ".dockerfile", ".containerfile", // Docker
    ".nginx", ".nginx.conf", // Nginx config
    ".apache", ".htaccess", // Apache config
    
    ".babelrc", ".babel.config.js", // Babel
    ".eslintrc", ".eslintrc.js", ".eslintrc.json", // ESLint
    ".prettierrc", ".prettierrc.js", ".prettierrc.json", // Prettier
    ".stylelintrc", // Stylelint
    ".husky", // Husky
    ".lintstagedrc", // lint-staged
    
    ".xcodeproj", // Xcode
    ".xcworkspace", // Xcode workspace
    ".csproj", ".vbproj", ".fsproj", // .NET projects
    ".sln", // Visual Studio solution
    ".vcxproj", ".vcxitems", // Visual C++ projects
    ".cmake", // CMake
    ".gradle", // Gradle
    ".mvn", // Maven
    ".pom.xml", // Maven POM
    
    ".sol", // Solidity
    ".vy", // Vyper
    ".rs", // Rust (also for blockchain)
    
    ".ipynb", // Jupyter Notebook
    ".rmd", // R Markdown
    ".qmd", // Quarto
    ".jl", // Julia
    
    ".bat", ".cmd", // Windows batch
    ".ps1", ".psm1", ".psd1", // PowerShell
    ".reg", // Registry
    ".desktop", // Linux desktop entries
    
    ".gyp", ".gypi", // GYP (Chromium build)
    ".gn", ".gni", // GN (Chromium build)
    ".bzl", // Bazel
    ".bazel", // Bazel
    ".skylark", // Skylark
    ".nix", // Nix
    ".dhall", // Dhall
    ".jsonnet", ".libsonnet", // Jsonnet
    ".cuelang", ".cue", // Cue
    ".stencil", // Stencil
    ".kit", // Kit (Front-end framework)
    
    // فایل‌های چندرسانه‌ای (برای پروژه‌های خاص)
    ".png", ".jpg", ".jpeg", ".gif", ".svg", ".ico", ".webp", // Images
    ".mp3", ".wav", ".ogg", ".flac", // Audio
    ".mp4", ".webm", ".avi", ".mov", // Video
    ".ttf", ".otf", ".woff", ".woff2", // Fonts
    
    // دیتابیس‌ها
    ".db", ".sqlite", ".sqlite3", // SQLite
    ".mdb", // Access
    ".ldf", ".mdf", // SQL Server
]
};

// ====== State ======
let childProcess = null;
let restartTimeout = null;
let isRestarting = false;
let startTime = Date.now();
let restartCount = 0;

// ====== Logger with Chalk ======
function getTimestamp() {
  return chalk.gray(`[${new Date().toLocaleTimeString()}]`);
}

function logInfo(message) {
  console.log(`${getTimestamp()} ${chalk.cyan("ℹ")} ${message}`);
}

function logSuccess(message) {
  console.log(`${getTimestamp()} ${chalk.green("✓")} ${message}`);
}

function logWarning(message) {
  console.log(`${getTimestamp()} ${chalk.yellow("⚠")} ${message}`);
}

function logError(message) {
  console.log(`${getTimestamp()} ${chalk.red("✖")} ${message}`);
}

function logDebug(message) {
  if (process.env.DEBUG) {
    console.log(`${getTimestamp()} ${chalk.magenta("🐛")} ${message}`);
  }
}

function logChange(type, filePath) {
  const icons = {
    add: chalk.green("➕"),
    change: chalk.blue("📝"),
    unlink: chalk.red("➖"),
  };
  const colors = {
    add: chalk.green,
    change: chalk.blue,
    unlink: chalk.red,
  };
  console.log(
    `${getTimestamp()} ${icons[type] || "🔄"} ${colors[type] ? colors[type](filePath) : chalk.cyan(filePath)}`,
  );
}

function logStats() {
  const uptime = Math.floor((Date.now() - startTime) / 1000);
  const minutes = Math.floor(uptime / 60);
  const seconds = uptime % 60;
  const uptimeStr = minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
  logDebug(`Uptime: ${uptimeStr}, Restarts: ${restartCount}`);
}

// ====== Show Help ======
function showHelp() {
  console.log(`
${chalk.green.bold("🚀 nodel")} ${chalk.gray(`v${PKG.version}`)}
${chalk.gray(PKG.description)}

${chalk.yellow("📖 Usage:")}
  ${chalk.white("nodel <command> [args...]")}

${chalk.yellow("📝 Examples:")}
  ${chalk.gray("# Run a Node.js file")}
  ${chalk.cyan('nodel "node server.js"')}
  
  ${chalk.gray("# Run with arguments")}
  ${chalk.cyan('nodel "node server.js" "--port=3000" "--env=production"')}
  
  ${chalk.gray("# Run npm scripts")}
  ${chalk.cyan('nodel "npm run dev"')}
  
  ${chalk.gray("# Run any command")}
  ${chalk.cyan('nodel "python app.py"')}
  ${chalk.cyan('nodel "go run main.go"')}

${chalk.yellow("⚙️  Options:")}
  ${chalk.white("--help, -h")}        Show this help message
  ${chalk.white("--version, -v")}     Show version number
  ${chalk.white("--debug")}           Enable debug logging
  ${chalk.white("--watch <path>")}    Watch specific directory (default: .)
  ${chalk.white("--ext <extensions>")} Watch specific file extensions (comma-separated)

${chalk.yellow("💡 Tips:")}
  • Press ${chalk.white("Ctrl+C")} to stop
  • The tool watches for changes in ${chalk.cyan(".")}
  • Ignores: ${chalk.gray("node_modules, .git, dist, build, *.log")}
  • Set ${chalk.white("DEBUG=true")} for verbose logging
`);
  process.exit(0);
}

// ====== Show Version ======
function showVersion() {
  console.log(`${chalk.green.bold(PKG.name)} ${chalk.gray(`v${PKG.version}`)}`);
  process.exit(0);
}

// ====== Parse Custom Options ======
function parseCustomOptions() {
  // Check for --watch
  const watchIndex = args.indexOf("--watch");
  if (watchIndex !== -1 && args[watchIndex + 1]) {
    CONFIG.watchPath = args[watchIndex + 1];
    args.splice(watchIndex, 2);
  }

  // Check for --ext
  const extIndex = args.indexOf("--ext");
  if (extIndex !== -1 && args[extIndex + 1]) {
    CONFIG.watchExtensions = args[extIndex + 1].split(",").map((e) => e.trim());
    if (!CONFIG.watchExtensions.every((e) => e.startsWith("."))) {
      CONFIG.watchExtensions = CONFIG.watchExtensions.map((e) =>
        e.startsWith(".") ? e : `.${e}`,
      );
    }
    args.splice(extIndex, 2);
  }
}

// ====== Check Arguments ======
parseCustomOptions();

if (args.includes("--help") || args.includes("-h")) {
  showHelp();
}

if (args.includes("--version") || args.includes("-v")) {
  showVersion();
}

// Re-parse cmd and appArgs after removing custom options
const finalCmd = args[0];
const finalAppArgs = args.slice(1);

if (!finalCmd) {
  logError("No command specified!");
  console.log(
    chalk.yellow("\n💡 Run") +
      chalk.white(" nodel --help ") +
      chalk.yellow("for usage information"),
  );
  process.exit(1);
}

// ====== Core Functions ======
function killProcess() {
  return new Promise((resolve) => {
    if (!childProcess) {
      return resolve();
    }

    const proc = childProcess;

    proc.kill("SIGTERM");

    const timeout = setTimeout(() => {
      try {
        proc.kill("SIGKILL");
      } catch {}
      resolve();
    }, 2000);

    proc.once("close", () => {
      clearTimeout(timeout);
      resolve();
    });

    proc.once("error", () => {
      clearTimeout(timeout);
      resolve();
    });
  });
}

function startApp() {
  if (isRestarting) {
    logDebug("Already restarting, skipping...");
    return;
  }

  isRestarting = true;

  // Kill existing process
  if (childProcess) {
    logWarning("Stopping existing process...");
    killProcess().then(() => {
      childProcess = null;
      startNewProcess();
    });
  } else {
    startNewProcess();
  }
}

function startNewProcess() {
  restartCount++;

  logInfo(
    `Starting: ${chalk.white.bold(finalCmd)} ${chalk.gray(finalAppArgs.join(" "))}`,
  );

  childProcess = spawn(`${finalCmd} ${finalAppArgs.join(" ")}`, [], {
    stdio: "inherit",
    shell: true,
    env: process.env,
  });

  childProcess.once("spawn", () => {
    isRestarting = false;
    logSuccess("✓ Process started!");
  });

  childProcess.once("close", (code) => {
    childProcess = null;
    isRestarting = false;

    if (code === 0) {
      logSuccess(`Process exited (${code})`);
    } else {
      logWarning(`Process exited (${code})`);
    }
  });

  childProcess.once("error", (err) => {
    childProcess = null;
    isRestarting = false;
    logError(err.message);
  });
}

// ====== Debounced Restart ======
function debouncedRestart(type, filePath) {
  // Clear existing timeout
  clearTimeout(restartTimeout);

  // Show the change if file path provided
  if (type && filePath) {
    const relativePath = path.relative(process.cwd(), filePath);
    logChange(type, relativePath);
  }

  // Set new timeout
  restartTimeout = setTimeout(() => {
    logInfo(chalk.yellow("🔄") + " Restarting due to file changes...");
    startApp();
  }, CONFIG.debounceDelay);
}

// ====== Watcher Setup ======
function setupWatcher() {
  const watchPath = path.resolve(CONFIG.watchPath);

  logInfo(`Watching: ${chalk.white.bold(watchPath)}`);

  const watcher = chokidar.watch(watchPath, {
    ignored: CONFIG.ignored,
    persistent: true,
    ignoreInitial: true,
    awaitWriteFinish: {
      stabilityThreshold: CONFIG.stabilityThreshold,
      pollInterval: CONFIG.pollInterval,
    },
    usePolling: CONFIG.usePolling,
    followSymlinks: true,
  });

  watcher.on("all", (event, filePath) => {
    const ext = path.extname(filePath);

    if (!CONFIG.watchExtensions.includes(ext) && event !== "unlink") {
      return;
    }

    logDebug(`Event: ${event} -> ${filePath}`);

    switch (event) {
      case "add":
        debouncedRestart("add", filePath);
        break;

      case "change":
        debouncedRestart("change", filePath);
        break;

      case "unlink":
        debouncedRestart("unlink", filePath);
        break;
    }
  });

  watcher.on("ready", () => {
    logSuccess("✓ Watcher is ready!");
  });

  watcher.on("error", (err) => {
    logError(`Watcher Error: ${err.message}`);
  });

  return watcher;
}
// ====== File Filter ======
function shouldWatchFile(ext) {
  return CONFIG.watchExtensions.includes(ext);
}

// ====== Graceful Shutdown ======
function gracefulShutdown(signal) {
  console.log("");
  logWarning(`Received ${signal}. Shutting down...`);

  if (restartTimeout) {
    clearTimeout(restartTimeout);
  }

  if (childProcess) {
    logInfo("Killing child process...");
    childProcess.kill("SIGTERM");

    // Force kill after timeout
    setTimeout(() => {
      if (childProcess) {
        logWarning("Force killing process...");
        childProcess.kill("SIGKILL");
      }
    }, 1000);
  }

  const uptime = Math.floor((Date.now() - startTime) / 1000);
  const minutes = Math.floor(uptime / 60);
  const seconds = uptime % 60;
  const uptimeStr = minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;

  console.log("");
  logSuccess(`Goodbye! 👋 (Uptime: ${uptimeStr}, Restarts: ${restartCount})`);
  process.exit(0);
}

// ====== Display Header ======
function showHeader() {
  const separator = chalk.gray("═".repeat(60));
  console.log(separator);
  console.log(
    `${chalk.green.bold("🚀 nodel")} ${chalk.gray(`v${PKG.version}`)}`,
  );
  console.log(`${chalk.gray(PKG.description)}`);
  console.log(separator);
  console.log(
    `${chalk.cyan("📁")} Directory: ${chalk.white.bold(process.cwd())}`,
  );
  console.log(
    `${chalk.yellow("⚡")} Command: ${chalk.white.bold(finalCmd)} ${chalk.gray(finalAppArgs.join(" "))}`,
  );
  console.log(
    `${chalk.blue("🔧")} Debug: ${chalk[process.env.DEBUG ? "green" : "gray"](process.env.DEBUG ? "Enabled" : "Disabled")}`,
  );
  console.log(
    `${chalk.magenta("👀")} Watching: ${chalk.white.bold(CONFIG.watchPath)}`,
  );
  console.log(
    `${chalk.cyan("📄")} Extensions: ${chalk.gray(CONFIG.watchExtensions.join(", "))}`,
  );
  console.log(separator);
  console.log("");
}

// ====== Main ======
async function main() {
  // Show header
  showHeader();

  // Setup watcher
  const watcher = setupWatcher();

  // Start the app
  await startApp();

  // Handle process signals
  process.on("SIGINT", () => gracefulShutdown("SIGINT"));
  process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
  process.on("SIGQUIT", () => gracefulShutdown("SIGQUIT"));

  // Handle uncaught exceptions
  process.on("uncaughtException", (error) => {
    logError(`Uncaught exception: ${error.message}`);
    if (process.env.DEBUG) {
      console.error(error.stack);
    }
    // Don't exit, let the process continue
  });

  process.on("unhandledRejection", (reason) => {
    logError(`Unhandled rejection: ${reason}`);
    if (process.env.DEBUG) {
      console.error(reason);
    }
  });
}

// ====== Start ======
main().catch((error) => {
  logError(`Fatal error: ${error.message}`);
  if (process.env.DEBUG) {
    console.error(error.stack);
  }
  process.exit(1);
});
