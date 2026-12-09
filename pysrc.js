/* Reads python/<id>.py the way the app shows it: the lines above "# ---- tests", each with the Java line
 * numbers named by its trailing "#@3" or "#@3,4" marker. Used by build-python.js and check.js. */
const fs = require('fs'), path = require('path');
const MARK = /\s*#@([\d,\s]+)$/;
function parse(src) {
  const all = src.replace(/\r/g, '').split('\n');
  const cut = all.findIndex(l => /^# ---- tests/.test(l));
  const shown = cut < 0 ? all : all.slice(0, cut);
  while (shown.length && !shown[shown.length - 1].trim()) shown.pop();
  while (shown.length && !shown[0].trim()) shown.shift();
  return shown.map(l => {
    const m = l.match(MARK);
    return m ? [l.replace(MARK, ''), m[1].split(',').map(x => +x.trim())] : [l, []];
  });
}
const file = id => path.join(__dirname, 'python', id + '.py');
const read = id => (fs.existsSync(file(id)) ? parse(fs.readFileSync(file(id), 'utf8')) : null);
module.exports = { parse, read, file, MARK };
