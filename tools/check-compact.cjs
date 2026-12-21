// Run with node tools/check-compact.cjs. Only uses the repo's bundled dependencies.
const fs=require('node:fs'),assert=require('node:assert/strict');
const opentype=require('../vendor/opentype.js');
process.chdir(require('node:path').join(__dirname,'..'));
global.window=global;
require('../templates.js');
const original=window.TEMPLATES;
require('../template-index.js');
assert.deepEqual(window.TEMPLATES,original);
const editor=fs.readFileSync('editor.html','utf8');
for(const t of original)assert.equal(fs.readFileSync(t.url,'utf8'),editor,t.url);
const pack=require('../data/lesson-strokes.json');
assert.equal(Object.keys(pack).join(''),window.LessonCharacters);
for(const c of window.LessonCharacters)assert.deepEqual(pack[c],require('../data/hanzi/'+c+'.json'));
const [full,subset]=['文鼎ＰＬ简中楷','lesson-kai'].map(file=>
  opentype.parse(Uint8Array.from(fs.readFileSync('font/'+file+'.woff')).buffer));
for(const c of window.LessonCharacters+'0123456789画'){
  assert(subset.charToGlyphIndex(c)>0,c);
  assert.equal(subset.getAdvanceWidth(c,32),full.getAdvanceWidth(c,32),c);
  assert.equal(subset.getPath(c,1,2,32).toPathData(5),full.getPath(c,1,2,32).toPathData(5),c);
}
console.log('Template index, editor entries, lesson strokes and glyphs OK');
