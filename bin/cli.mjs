#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { DEMO_CSV, convertTable } from "../src/index.mjs";

function printHelp() {
  console.log(`csv-to-markdown-sql-cli — Offline CSV / TSV to Markdown, SQL & Safe CSV

Usage:
  node bin/cli.mjs --demo [--format md|sql|csv] [--table name] [--json]
  node bin/cli.mjs --in <file.csv|file.tsv> [--format md|sql|csv] [--table name] [--json]
  node bin/cli.mjs --help

Flags:
  --demo            Convert built-in 4-row catalog CSV fixture
  --in <path>       Read local CSV or TSV file offline
  --format <type>   md (default), sql, or csv (OWASP formula-safe)
  --table <name>    SQL target table name (default: imported_data)
  --json            Output structured JSON bundle
  --help            Show this help message
`);
}

function parseArgs(argv) {
  const args = { demo: false, json: false, help: false, inPath: null, format: "md", table: "imported_data" };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--demo") args.demo = true;
    else if (token === "--json") args.json = true;
    else if (token === "--help" || token === "-h") args.help = true;
    else if (token === "--in" && argv[i + 1]) args.inPath = argv[++i];
    else if (token === "--format" && argv[i + 1]) args.format = argv[++i];
    else if (token === "--table" && argv[i + 1]) args.table = argv[++i];
    else throw new Error(`Unknown flag: ${token}`);
  }
  return args;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || (!args.demo && !args.inPath)) {
    printHelp();
    return;
  }

  const raw = args.demo
    ? DEMO_CSV
    : fs.readFileSync(path.resolve(args.inPath), "utf8");
  const res = convertTable(raw, args.table);

  if (args.json) {
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  console.log(`csv-to-markdown-sql-cli — ${res.sourceFormat.toUpperCase()} (${res.rowCount} rows x ${res.columnCount} cols)`);
  console.log("---------------------------------------------------------");
  if (args.format === "sql") {
    console.log(res.sql);
  } else if (args.format === "csv") {
    console.log(res.safeCsv);
  } else {
    console.log(res.markdown);
  }
  console.log("");
  console.log("Browser tool ($0.00 USD) & Pro Pack ($14.99 USD):");
  console.log("https://tools.universomaoai.com/tools/md-table-mv3/");
}

try {
  main();
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
