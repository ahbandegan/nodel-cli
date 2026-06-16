#!/usr/bin/env node
const chokidar = require("chokidar");
const { spawn } = require("child_process");
const chalk = new (require("chalk").Chalk)();
const path = require("path");
const fs = require("fs");

// ====== Package Info ======
const PKG = {
  name: "nodel",
  version: "1.0.0",
  description: "A beautiful nodemon-like tool with Chalk styling",
};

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
    ".js",
    ".json",
    ".mjs",
    ".cjs",
    ".ts",
    ".jsx",
    ".tsx",
    ".html",
    ".css",
    ".scss",
    ".less",
    ".vue",
    ".svelte",
  ],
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
      resolve();
      return;
    }

    const pid = childProcess.pid;
    logDebug(`Killing process with PID: ${pid}`);

    // Try graceful kill first
    childProcess.kill("SIGTERM");

    // Force kill after timeout if still running
    const timeout = setTimeout(() => {
      if (childProcess) {
        logWarning("Process not responding, force killing...");
        childProcess.kill("SIGKILL");
      }
      resolve();
    }, 2000);

    childProcess.on("close", () => {
      clearTimeout(timeout);
      resolve();
    });

    childProcess.on("error", () => {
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
  logStats();

  // Show command
  const commandDisplay =
    finalCmd +
    (finalAppArgs.length > 0 ? " " + chalk.gray(finalAppArgs.join(" ")) : "");
  logInfo(
    `Starting: ${chalk.white.bold(finalCmd)} ${chalk.gray(finalAppArgs.join(" "))}`,
  );

  // Spawn new process
  childProcess = spawn(finalCmd, finalAppArgs, {
    stdio: "inherit",
    shell: true,
    env: {
      ...process.env,
      NODE_ENV: process.env.NODE_ENV || "development",
    },
  });

  // Event handlers
  childProcess.on("error", (err) => {
    logError(`Failed to start: ${err.message}`);
    isRestarting = false;

    // Show helpful error message for common issues
    if (err.code === "ENOENT") {
      logError(
        `Command "${finalCmd}" not found. Make sure it's installed and in your PATH.`,
      );
    } else if (err.code === "EACCES") {
      logError(`Permission denied. Make sure the command is executable.`);
    }
  });

  childProcess.on("close", (code) => {
    if (code === 0) {
      logSuccess(`Process exited with code ${chalk.green(code)}`);
    } else if (code !== null) {
      logWarning(`Process exited with code ${chalk.yellow(code)}`);
    }
    childProcess = null;
    isRestarting = false;
  });

  childProcess.on("spawn", () => {
    logSuccess(chalk.green.bold("✓ Process started successfully!"));
    isRestarting = false;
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
  logDebug(`Ignored patterns: ${CONFIG.ignored.join(", ")}`);
  logDebug(`Watching extensions: ${CONFIG.watchExtensions.join(", ")}`);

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

  // File events
  watcher
    .on("add", (filePath) => {
      const ext = path.extname(filePath);
      if (!shouldWatchFile(ext)) return;
      debouncedRestart("add", filePath);
    })
    .on("change", (filePath) => {
      const ext = path.extname(filePath);
      if (!shouldWatchFile(ext)) return;
      debouncedRestart("change", filePath);
    })
    .on("unlink", (filePath) => {
      const ext = path.extname(filePath);
      if (!shouldWatchFile(ext)) return;
      debouncedRestart("unlink", filePath);
    })
    .on("error", (error) => {
      logError(`Watcher error: ${error.message}`);
      debouncedRestart();
    })
    .on("ready", () => {
      logSuccess(chalk.green.bold("✓ Watcher is ready!"));
      console.log("");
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
