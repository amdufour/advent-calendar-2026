// Dec 5 · Turns the IEA pivot table (static/data/5/5_EV sales countries.csv: a "Sum of value"
// export, one row per country, one column per year, numbers with thin-space thousands
// separators) into a tidy file the page loads:
//   static/data/5/ev-sales.csv   Country, Year, Sales (blank cells are left out)
// Run after replacing the export: node scripts/build-day5.mjs
//
// Source: IEA, Global EV Data Explorer (electric car sales: battery electric and plug-in
// hybrid), https://www.iea.org/data-and-statistics/data-tools/global-ev-data-explorer
import { readFileSync, writeFileSync } from 'node:fs';
import { csvParseRows, csvFormat } from 'd3-dsv';

const DIR = 'static/data/5';
const rows = csvParseRows(readFileSync(`${DIR}/5_EV sales countries.csv`, 'utf8')).filter((r) =>
	r.some((c) => c.trim())
);
const header = rows.findIndex((r) => r[0] === 'region_country');
if (header < 0) throw new Error('no region_country header row');
const years = rows[header].slice(1).map(Number);

const out = [];
for (const r of rows.slice(header + 1)) {
	const country = r[0].trim();
	if (!country || /total/i.test(country)) continue;
	years.forEach((year, i) => {
		const raw = (r[i + 1] ?? '').replace(/[\s\u202f\u00a0]/g, '');
		if (raw === '') return;
		const sales = Number(raw);
		if (!Number.isFinite(sales)) throw new Error(`${country} ${year}: "${r[i + 1]}"`);
		out.push({ Country: country, Year: year, Sales: sales });
	});
}
writeFileSync(`${DIR}/ev-sales.csv`, csvFormat(out) + '\n');
const n = new Set(out.map((d) => d.Country)).size;
console.log(
	`${DIR}/ev-sales.csv: ${out.length} values, ${n} rows (incl. World), ${years[0]}–${years.at(-1)}`
);
