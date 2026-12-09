/* Build the publishable copy in dist/:  node build.js
 * index.html keeps one <script> per problem for local work; dist/ gets all problems in one problems.js,
 * in the same order, so publishing sends four files instead of several hundred. */
const fs = require('fs'), path = require('path');
const at = f => path.join(__dirname, f);
let html = fs.readFileSync(at('index.html'), 'utf8');
const ids = [...html.matchAll(/<script src="problems\/([^"]+)\.js"><\/script>\n?/g)].map(m => m[1]);
const bundle = ids.map(id => `/* ---- ${id} ---- */\n` + fs.readFileSync(at(`problems/${id}.js`), 'utf8')).join('\n;\n');
let first = true;
html = html.replace(/<script src="problems\/[^"]+\.js"><\/script>\n?/g, () => (first ? (first = false, '<script src="problems.js"></script>\n') : ''));
fs.mkdirSync(at('dist'), { recursive: true });
fs.writeFileSync(at('dist/index.html'), html);
fs.writeFileSync(at('dist/problems.js'), bundle);
for (const f of ['engine.js', 'meta.js', 'topics.js', 'hints.js', 'patterns.js', 'python.js', 'learn.js']) fs.copyFileSync(at(f), at('dist/' + f));
console.log(`dist/: ${ids.length} problems, problems.js ${(bundle.length / 1048576).toFixed(1)} MB`);
