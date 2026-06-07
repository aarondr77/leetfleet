import { spawnSync } from "child_process";
import fs from "fs";
import path from "path";
import { getPythonExecutable } from "../lib/runner/python-env";

function run(command: string, args: string[]): void {
  const result = spawnSync(command, args, {
    stdio: "inherit",
    cwd: process.cwd(),
  });

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

const venvDir = path.join(process.cwd(), ".venv");

if (!fs.existsSync(venvDir)) {
  console.log("Creating Python virtual environment at .venv ...");
  run("python3", ["-m", "venv", ".venv"]);
}

const python = getPythonExecutable();
console.log(`Installing Python dependencies with ${python} ...`);
run(python, ["-m", "pip", "install", "-r", "requirements.txt"]);

console.log("Python environment ready.");
