import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DEMO_CSV, convertTable } from "../src/index.mjs";

const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CLI = path.join(DIR, "bin", "cli.mjs");

test("parses quoted commas and infers SQL types accurately", () => {
  const res = convertTable(DEMO_CSV, "catalog_kits");
  assert.equal(res.rowCount, 4);
  assert.equal(res.columnCount, 6);
  assert.equal(res.records[0].product_name, "Starter Ops, Pro Pack");
  assert.deepEqual(
    res.columns.map((c) => c.sqlType),
    ["TEXT", "TEXT", "INTEGER", "NUMERIC", "BOOLEAN", "DATE"]
  );
});

test("emits GFM Markdown table with alignment row", () => {
  const res = convertTable(DEMO_CSV);
  const lines = res.markdown.split("\n");
  assert.equal(lines.length, 6);
  assert.ok(lines[1].includes(":---"));
});

test("emits SQL CREATE TABLE and typed INSERT statements", () => {
  const res = convertTable(DEMO_CSV, "catalog_kits");
  assert.ok(res.sql.includes("CREATE TABLE catalog_kits"));
  assert.ok(res.sql.includes("INSERT INTO catalog_kits"));
  assert.ok(res.sql.includes("TRUE"));
  assert.ok(res.sql.includes("FALSE"));
});

test("neutralizes Excel formula prefixes in OWASP-safe CSV export", () => {
  const raw = "name,note\nAlpha,=SUM(A1:A2)\nBeta,+cmd\nGamma,@ref";
  const res = convertTable(raw);
  assert.ok(res.safeCsv.includes("'=SUM(A1:A2)"));
  assert.ok(res.safeCsv.includes("'+cmd"));
  assert.ok(res.safeCsv.includes("'@ref"));
});

test("CLI runs --demo, --demo --json, --in TSV fixture, and --help cleanly", () => {
  const demo = execFileSync("node", [CLI, "--demo"], { encoding: "utf8" });
  assert.ok(demo.includes("https://tools.universomaoai.com/tools/md-table-mv3/"));
  assert.ok(demo.includes("$14.99 USD"));

  const jsonOut = JSON.parse(execFileSync("node", [CLI, "--demo", "--json"], { encoding: "utf8" }));
  assert.equal(jsonOut.rowCount, 4);

  const fxOut = JSON.parse(
    execFileSync("node", [CLI, "--in", path.join(DIR, "examples", "regional-orders.tsv"), "--json"], { encoding: "utf8" })
  );
  assert.equal(fxOut.sourceFormat, "tsv");
  assert.ok(fxOut.safeCsv.includes("'=SUM(C2:C4)"));

  const help = execFileSync("node", [CLI, "--help"], { encoding: "utf8" });
  assert.ok(help.includes("Usage:"));
});
