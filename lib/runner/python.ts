import { spawn } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";
import type { Problem, TestCase } from "@/lib/problems/parser";

export interface TestResult {
  index: number;
  passed: boolean;
  expected: unknown;
  actual: unknown;
  error: string | null;
}

export interface RunResult {
  results: TestResult[];
  stdout: string;
  stderr: string;
  runtimeMs: number;
  error?: string;
}

function readHelpers(): string {
  return fs.readFileSync(
    path.join(process.cwd(), "lib/runner/helpers.py"),
    "utf-8"
  );
}

function buildHarness(
  userCode: string,
  testCases: TestCase[],
  functionName: string,
  className: string
): string {
  const helpers = readHelpers();
  const testCasesJson = JSON.stringify(testCases);

  return `${helpers}

# --- User code ---
${userCode}

# --- Test harness ---
test_cases = json.loads('''${testCasesJson.replace(/'/g, "\\'")}''')
function_name = "${functionName}"
class_name = "${className}"

results = []
for i, tc in enumerate(test_cases):
    try:
        sol = eval(class_name)()
        method = getattr(sol, function_name)
        inp = deserialize_input(tc["input"])
        actual = method(**inp)
        actual_serialized = serialize_output(actual)
        passed = values_equal(actual, tc["expected"])
        results.append({
            "index": i,
            "passed": passed,
            "expected": tc["expected"],
            "actual": actual_serialized,
            "error": None,
        })
    except Exception as e:
        results.append({
            "index": i,
            "passed": False,
            "expected": tc["expected"],
            "actual": None,
            "error": str(e),
        })

print(json.dumps(results))
`;
}

function runPythonScript(
  script: string,
  timeoutMs: number
): Promise<{ stdout: string; stderr: string; exitCode: number; runtimeMs: number }> {
  return new Promise((resolve) => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "leetfleet-"));
    const scriptPath = path.join(tmpDir, "solution.py");
    fs.writeFileSync(scriptPath, script);

    const start = Date.now();
    const proc = spawn("python3", [scriptPath], {
      timeout: timeoutMs,
    });

    let stdout = "";
    let stderr = "";

    proc.stdout.on("data", (data: Buffer) => {
      stdout += data.toString();
      if (stdout.length > 100_000) {
        proc.kill();
      }
    });

    proc.stderr.on("data", (data: Buffer) => {
      stderr += data.toString();
      if (stderr.length > 100_000) {
        proc.kill();
      }
    });

    proc.on("close", (code) => {
      try {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      } catch {
        // ignore cleanup errors
      }
      resolve({
        stdout,
        stderr,
        exitCode: code ?? 1,
        runtimeMs: Date.now() - start,
      });
    });

    proc.on("error", (err) => {
      try {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      } catch {
        // ignore cleanup errors
      }
      resolve({
        stdout,
        stderr: stderr + err.message,
        exitCode: 1,
        runtimeMs: Date.now() - start,
      });
    });
  });
}

export async function runProblemTests(
  problem: Problem,
  code: string
): Promise<RunResult> {
  const script = buildHarness(
    code,
    problem.testCases,
    problem.function,
    problem.class
  );

  const { stdout, stderr, exitCode, runtimeMs } = await runPythonScript(
    script,
    problem.timeoutMs
  );

  if (exitCode !== 0 && !stdout.trim()) {
    return {
      results: [],
      stdout,
      stderr,
      runtimeMs,
      error: stderr || "Python process exited with an error",
    };
  }

  try {
    const lastLine = stdout
      .trim()
      .split("\n")
      .filter((l) => l.startsWith("["))
      .pop();
    if (!lastLine) {
      return {
        results: [],
        stdout,
        stderr,
        runtimeMs,
        error: "No test results in output",
      };
    }
    const results = JSON.parse(lastLine) as TestResult[];
    return { results, stdout, stderr, runtimeMs };
  } catch {
    return {
      results: [],
      stdout,
      stderr,
      runtimeMs,
      error: "Failed to parse test results",
    };
  }
}
