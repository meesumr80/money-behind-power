// Runs transcribe.py in the project's own Python environment, creating it the first time.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { ROOT } from "./lib/util.mjs";

const win = process.platform === "win32";
const venv = path.join(ROOT, ".venv");
const py = path.join(venv, win ? "Scripts/python.exe" : "bin/python");
const run = (cmd, a) => execFileSync(cmd, a, { stdio: "inherit", cwd: ROOT });
try {
  if (!existsSync(py)) {
    console.log("First run: setting up Python (faster-whisper)…");
    run(win ? "python" : "python3", ["-m", "venv", venv]);
  }
  try {
    execFileSync(py, ["-c", "import faster_whisper"], { stdio: "ignore" });
  } catch {
    run(py, ["-m", "pip", "install", "-q", "-r", "requirements.txt"]);
  }
  run(py, ["scripts/transcribe.py", ...process.argv.slice(2)]);
} catch (e) {
  process.exit(e.status || 1);
}
