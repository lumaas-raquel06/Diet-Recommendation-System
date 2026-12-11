const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const crypto=require('node:crypto');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=(p)=>fs.readFileSync(path.join(root,p),'utf8');
test('import manifest matches actual downloaded source bytes',()=>{
 const m=JSON.parse(read('data/imported/manifest.json'));
 for(const [file,hash] of Object.entries(m.sha256)) assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'data/raw',file))).digest('hex'),hash,file);
});
test('source-derived catalog foods have exact source evidence',()=>{
 const terms=JSON.parse(read('data/imported/off_allergen_terms.json'));
 const catalog=JSON.parse(read('data/allergy_catalog.json')).items;
 const imported=catalog.filter(i=>i.source);
 assert.equal(imported.length,26);
 for(const item of imported) assert.ok(terms.some(r=>r.category===item.source_category && r.terms.includes(item.source_term)),item.id);
 assert.ok(catalog.some(i=>i.id==='banana'));
});
test('recipe staging preserves every row and distinguishes activated factual subset',()=>{
 const rows=JSON.parse(read('data/imported/filipino_recipes_staging.json'));
 const m=JSON.parse(read('data/imported/manifest.json'));
 assert.equal(rows.length,141);assert.equal(m.recipe_rows_activated,62);
 assert.equal(rows.filter(r=>r.status==='active_demo_factual_subset').length,62);
 for(const row of rows){assert.ok(row.record.recipe_name);if(row.status==='needs_review')assert.ok(row.blockers.length);else assert.ok(row.limitations.length);}
});
