# csv-to-markdown-sql-cli

![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)
![Node.js >=18](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)
![Dependencies: 0](https://img.shields.io/badge/dependencies-0-informational.svg)
![Network: Offline](https://img.shields.io/badge/network-offline%20local-black.svg)

Zero-dependency Node.js (ESM) CLI converting **CSV** and **Excel TSV** files into **GFM Markdown tables**, typed **SQL `CREATE TABLE` / `INSERT` scripts**, JSON record arrays, and **OWASP formula-safe CSV** strictly offline.

- **Interactive Browser Tool (`$0.00 USD`):** [GridMD MV3 — Offline CSV / Excel TSV to Markdown Table & SQL Converter](https://tools.universomaoai.com/tools/md-table-mv3/)

## Quickstart

```bash
git clone https://github.com/maicolortz/csv-to-markdown-sql-cli.git
cd csv-to-markdown-sql-cli
node --test

# Convert built-in 4-row catalog CSV to GFM Markdown
node bin/cli.mjs --demo

# Emit typed SQL DDL/INSERT or OWASP-safe CSV
node bin/cli.mjs --demo --format sql --table catalog_kits
node bin/cli.mjs --in examples/regional-orders.tsv --format csv
```

## Worked Output (`node bin/cli.mjs --demo`)

| sku | product_name | qty | unit_price_usd | in_stock | updated_at |
| :--- | :--- | :--- | :--- | :--- | :--- |
| KIT-101 | Starter Ops, Pro Pack | 4 | 14.99 | true | 2026-12-01 |
| KIT-204 | Team Workspace Bundle | 2 | 39.00 | true | 2026-12-10 |
| KIT-309 | Archive Audit Workbook | 1 | 24.50 | false | 2026-12-15 |
| KIT-412 | Regional Pricing Matrix | 7 | 19.00 | true | 2026-12-22 |

## Browser Tool, MV3 Extension & Pro Pack (Explicit USD)

| Edition | Pricing (One-Time USD) | Included Capabilities |
| :--- | :--- | :--- |
| **MIT Open-Source CLI (`this repo`)** | `$0.00 USD` | Offline CSV/TSV to Markdown, SQL & safe CSV CLI |
| **Local Browser Tool / Core MV3** | `$0.00 USD` | Interactive GridMD browser converter (`connect-src 'none'`) |
| **GridMD MV3 Pro Pack** | `$14.99 USD` | Batch presets, standalone offline HTML suite & extended exporters |

- Open the browser tool or review GridMD MV3 Pro: [https://tools.universomaoai.com/tools/md-table-mv3/](https://tools.universomaoai.com/tools/md-table-mv3/)

## License

MIT License. See [LICENSE](./LICENSE).
