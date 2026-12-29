// Kiểm nhanh trước khi đăng: mọi tệp .js đúng cú pháp, mọi tệp được nhắc tới đều có, tên tệp khớp cả chữ hoa chữ thường.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname, posix } from 'node:path';

const loi = [], tep = [];
const di = d => { for (const e of readdirSync(d, { withFileTypes: true })) { if (e.name === '.git' || e.name === '_site' || e.name === 'node_modules') continue; const p = posix.join(d, e.name); e.isDirectory() ? di(p) : tep.push(p); } };
di('.'); const co = new Set(tep), thay = (p, o) => { if (!co.has(posix.normalize(p))) loi.push(`${o}: thiếu tệp ${p}`); };

for (const f of tep.filter(f => f.endsWith('.js'))) { const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' }); if (r.status) loi.push(`${f}: ${r.stderr.split('\n').slice(0, 5).join(' ')}`); }
if (!existsSync('index.html')) loi.push('thiếu index.html'); else for (const [, p] of readFileSync('index.html', 'utf8').matchAll(/(?:src|href)="((?!https?:|data:|#|mailto:)[^"]+)"/g)) thay(p, 'index.html');
for (const f of tep.filter(f => f.endsWith('.css'))) for (const [, p] of readFileSync(f, 'utf8').matchAll(/url\(['"]?((?!data:|https?:)[^'")]+)/g)) thay(join(dirname(f), p), f);
for (const f of tep.filter(f => f.startsWith('js/'))) for (const [, p] of readFileSync(f, 'utf8').matchAll(/['"`](assets\/[\w./-]+\.\w+)['"`]/g)) thay(p, f);
const js = readFileSync('index.html', 'utf8').match(/js\/modules\/[\w-]+\.js/g) ?? []; for (const f of tep.filter(f => f.startsWith('js/modules/') && !js.includes(f))) loi.push(`${f}: chưa được nạp trong index.html`);

if (loi.length) { for (const l of loi) console.log(`::error::${l}`); process.exit(1); }
console.log(`Ổn: ${tep.length} tệp, không thiếu tệp nào, không lỗi cú pháp.`);
