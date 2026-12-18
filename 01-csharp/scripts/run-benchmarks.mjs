#!/usr/bin/env node
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const trackRoot = path.resolve(scriptDir, "..");
const repoRoot = path.resolve(trackRoot, "..");
const adapterSource = path.join(scriptDir, "BenchmarkRunner", "Program.cs");

function parseArgs(argv) {
  const options = { outputDir: null, sizes: [16, 32, 64], warmups: 5, repeats: 9 };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--output-dir" && argv[i + 1]) options.outputDir = argv[++i];
    else if (arg === "--sizes" && argv[i + 1]) options.sizes = argv[++i].split(",").map(Number);
    else if (arg === "--warmups" && argv[i + 1]) options.warmups = Number(argv[++i]);
    else if (arg === "--repeats" && argv[i + 1]) options.repeats = Number(argv[++i]);
    else if (arg === "--help" || arg === "-h") {
      console.log(
        "Usage: node 01-csharp/scripts/run-benchmarks.mjs --output-dir DIR [--sizes 16,32,64] [--warmups 5] [--repeats 9]",
      );
      process.exit(0);
    } else {
      throw new Error(`Unknown or incomplete option: ${arg}`);
    }
  }
  if (!options.outputDir) throw new Error("--output-dir is required.");
  if (
    options.sizes.length < 3 ||
    options.sizes.some((n) => !Number.isInteger(n) || n < 2) ||
    options.sizes.some((n, i) => i > 0 && n !== options.sizes[i - 1] * 2)
  ) {
    throw new Error("--sizes must contain at least three positive integers that double each step.");
  }
  if (!Number.isInteger(options.warmups) || options.warmups < 0) {
    throw new Error("--warmups must be a non-negative integer.");
  }
  if (!Number.isInteger(options.repeats) || options.repeats < 5) {
    throw new Error("--repeats must be an integer of at least 5.");
  }
  return options;
}

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(fullPath)));
    else files.push(fullPath);
  }
  return files;
}

function xmlEscape(value) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
}

function runDotnet(args) {
  return new Promise((resolve, reject) => {
    const child = spawn("dotnet", args, {
      cwd: repoRoot,
      stdio: "inherit",
      env: { ...process.env, DOTNET_ROLL_FORWARD: process.env.DOTNET_ROLL_FORWARD ?? "Major" },
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`dotnet ${args.join(" ")} exited with code ${code}.`));
    });
  });
}

function validateReport(report, options) {
  const expectedIds = Array.from({ length: 42 }, (_, index) => `M${String(index + 1).padStart(2, "0")}`);
  if (report.track !== "CSharp") throw new Error(`Expected track CSharp, got ${report.track}.`);
  if (!Array.isArray(report.results) || report.results.length !== 42) {
    throw new Error("benchmark-results.json must contain exactly 42 results.");
  }
  for (let index = 0; index < expectedIds.length; index++) {
    const row = report.results[index];
    if (row.moduleId !== expectedIds[index] || typeof row.operation !== "string" || !row.operation) {
      throw new Error(`Invalid module row at position ${index}: ${JSON.stringify(row)}.`);
    }
    if (!Array.isArray(row.measurements) || row.measurements.length !== options.sizes.length) {
      throw new Error(`${row.moduleId} has an invalid number of measurements.`);
    }
    for (let i = 0; i < row.measurements.length; i++) {
      const measurement = row.measurements[i];
      const previous = i === 0 ? null : row.measurements[i - 1];
      if (
        measurement.n !== options.sizes[i] ||
        !Array.isArray(measurement.samplesMs) ||
        measurement.samplesMs.length !== options.repeats ||
        measurement.samplesMs.some((sample) => !Number.isFinite(sample) || sample < 0)
      ) {
        throw new Error(`${row.moduleId} has malformed samples at measurement ${i}.`);
      }
      const mean = measurement.samplesMs.reduce((sum, sample) => sum + sample, 0) / options.repeats;
      if (Math.abs(mean - measurement.meanMs) > Math.max(1e-9, Math.abs(mean) * 1e-9)) {
        throw new Error(`${row.moduleId} meanMs does not match its samples at n=${measurement.n}.`);
      }
      if (i === 0) {
        if (measurement.doublingRatio !== null) throw new Error(`${row.moduleId} first ratio must be null.`);
      } else {
        const priorMean = previous.meanMs;
        const expectedRatio = priorMean === 0 ? null : mean / priorMean;
        if (
          expectedRatio === null
            ? measurement.doublingRatio !== null
            : Math.abs(measurement.doublingRatio - expectedRatio) > Math.max(1e-9, Math.abs(expectedRatio) * 1e-9)
        ) {
          throw new Error(`${row.moduleId} doublingRatio is inconsistent at n=${measurement.n}.`);
        }
      }
    }
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const outputDir = path.resolve(repoRoot, options.outputDir);
  const projects = (await walk(trackRoot))
    .filter((file) => file.endsWith(".csproj") && file.includes(`${path.sep}bagian-`) &&
      file.includes(`${path.sep}kode${path.sep}src${path.sep}`))
    .sort();
  const libraries = projects.map((project) => {
    const parts = project.split(path.sep);
    const sectionIndex = parts.findIndex((part) => part.startsWith("bagian-"));
    const moduleDir = sectionIndex >= 0 ? parts[sectionIndex + 1] : "";
    if (!/^\d{2}-/.test(moduleDir)) throw new Error(`Cannot determine module ID for ${project}.`);
    return { moduleId: `M${moduleDir.slice(0, 2)}`, project };
  });
  const expectedIds = Array.from({ length: 42 }, (_, index) => `M${String(index + 1).padStart(2, "0")}`);
  if (libraries.length !== 42 || expectedIds.some((id) => !libraries.some((lib) => lib.moduleId === id))) {
    throw new Error(`Expected exactly one source project for each C# lab; found ${libraries.length}.`);
  }

  await mkdir(outputDir, { recursive: true });
  const projectPath = path.join(outputDir, "CSharpBenchmarkRunner.csproj");
  const references = libraries
    .map((library) => `    <ProjectReference Include="${xmlEscape(path.resolve(library.project))}" />`)
    .join("\n");
  const runnerProject = `\
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
    <EnableDefaultCompileItems>false</EnableDefaultCompileItems>
    <RollForward>Major</RollForward>
    <TreatWarningsAsErrors>true</TreatWarningsAsErrors>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="${xmlEscape(adapterSource)}" Link="Program.cs" />
${references}
  </ItemGroup>
</Project>
`;
  await writeFile(projectPath, runnerProject, "utf8");

  const outputFile = path.join(outputDir, "benchmark-results.json");
  const buildProperties = [`-p:BaseOutputPath=${path.join(outputDir, "bin")}${path.sep}`];
  console.log(`Discovered ${libraries.length} lab libraries; output: ${outputFile}`);
  await runDotnet([
    "run",
    "--project",
    projectPath,
    "--configuration",
    "Release",
    "--no-launch-profile",
    ...buildProperties,
    "--",
    "--output-file",
    outputFile,
    "--sizes",
    options.sizes.join(","),
    "--warmups",
    String(options.warmups),
    "--repeats",
    String(options.repeats),
  ]);
  const report = JSON.parse(await readFile(outputFile, "utf8"));
  validateReport(report, options);
  console.log("Validated benchmark-results.json: 42 module rows and requested measurement schema.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
