/**
 * csv-to-markdown-sql-cli — Zero-dependency CSV / TSV / Markdown Table converter
 * producing GFM Markdown tables, SQL CREATE/INSERT DDL, JSON arrays, and OWASP-safe CSV.
 */

const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;
const INT_RE = /^-?\d+$/;
const NUM_RE = /^-?\d+\.\d+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const DEMO_CSV = [
  "sku,product_name,qty,unit_price_usd,in_stock,updated_at",
  '"KIT-101","Starter Ops, Pro Pack",4,14.99,true,2026-12-01',
  '"KIT-204","Team Workspace Bundle",2,39.00,true,2026-12-10',
  '"KIT-309","Archive Audit Workbook",1,24.50,false,2026-12-15',
  '"KIT-412","Regional Pricing Matrix",7,19.00,true,2026-12-22',
].join("\n");

export function stripBom(text) {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

export function parseDelimited(raw, delimiter = ",") {
  const text = stripBom(String(raw || ""));
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"' && field.length === 0) {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = "";
    } else if (ch === "\r" || ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      if (ch === "\r" && text[i + 1] === "\n") i += 1;
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => !(r.length === 1 && r[0].trim() === ""));
}

export function detectDelimiter(raw) {
  const firstLine = stripBom(String(raw || "")).split(/\r?\n/)[0] || "";
  const tabs = (firstLine.match(/\t/g) || []).length;
  const commas = (firstLine.match(/,/g) || []).length;
  return tabs > 0 && tabs >= commas ? "\t" : ",";
}

export function parseTable(raw) {
  const delim = detectDelimiter(raw);
  const matrix = parseDelimited(raw, delim);
  if (matrix.length === 0) return { delimiter: delim === "\t" ? "tsv" : "csv", headers: [], rows: [] };
  const headers = matrix[0].map((h) => h.trim());
  const rows = matrix.slice(1).map((r) => headers.map((_, idx) => r[idx] ?? ""));
  return { delimiter: delim === "\t" ? "tsv" : "csv", headers, rows };
}

export function inferColumnTypes(headers, rows) {
  return headers.map((_, colIdx) => {
    const vals = rows.map((r) => String(r[colIdx] ?? "").trim()).filter((v) => v !== "");
    if (vals.length === 0) return "TEXT";
    if (vals.every((v) => v === "true" || v === "false")) return "BOOLEAN";
    if (vals.every((v) => INT_RE.test(v))) return "INTEGER";
    if (vals.every((v) => INT_RE.test(v) || NUM_RE.test(v))) return "NUMERIC";
    if (vals.every((v) => DATE_RE.test(v))) return "DATE";
    return "TEXT";
  });
}

export function toMarkdownTable(headers, rows) {
  const esc = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
  const headerLine = `| ${headers.map(esc).join(" | ")} |`;
  const sepLine = `| ${headers.map(() => ":---").join(" | ")} |`;
  const body = rows.map((r) => `| ${r.map(esc).join(" | ")} |`);
  return [headerLine, sepLine, ...body].join("\n");
}

function sqlIdent(name) {
  return String(name).toLowerCase().replace(/[^a-z0-9_]+/g, "_").replace(/^_+|_+$/g, "") || "col";
}

function sqlLiteral(val, type) {
  const v = String(val ?? "").trim();
  if (v === "") return "NULL";
  if (type === "BOOLEAN" && (v === "true" || v === "false")) return v.toUpperCase();
  if ((type === "INTEGER" || type === "NUMERIC") && /^-?\d+(?:\.\d+)?$/.test(v)) return v;
  return `'${v.replace(/'/g, "''")}'`;
}

export function toSqlScript(headers, rows, tableName = "imported_data") {
  const safeTable = sqlIdent(tableName);
  const types = inferColumnTypes(headers, rows);
  const colDefs = headers.map((h, i) => `  ${sqlIdent(h)} ${types[i]}`).join(",\n");
  const create = `CREATE TABLE ${safeTable} (\n${colDefs}\n);`;
  const cols = headers.map(sqlIdent).join(", ");
  const inserts = rows.map((r) => {
    const vals = r.map((v, i) => sqlLiteral(v, types[i])).join(", ");
    return `INSERT INTO ${safeTable} (${cols}) VALUES (${vals});`;
  });
  return [create, "", ...inserts].join("\n");
}

export function toSafeCsv(headers, rows) {
  const cell = (v) => {
    let s = String(v ?? "");
    if (FORMULA_PREFIX_RE.test(s)) s = `'${s}`;
    if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  return [headers, ...rows].map((r) => r.map(cell).join(",")).join("\n");
}

export function convertTable(raw, tableName = "imported_data") {
  const parsed = parseTable(raw);
  const types = inferColumnTypes(parsed.headers, parsed.rows);
  return {
    sourceFormat: parsed.delimiter,
    rowCount: parsed.rows.length,
    columnCount: parsed.headers.length,
    columns: parsed.headers.map((name, i) => ({ name, sqlType: types[i] })),
    markdown: toMarkdownTable(parsed.headers, parsed.rows),
    sql: toSqlScript(parsed.headers, parsed.rows, tableName),
    safeCsv: toSafeCsv(parsed.headers, parsed.rows),
    records: parsed.rows.map((r) => Object.fromEntries(parsed.headers.map((h, i) => [h, r[i]]))),
  };
}
