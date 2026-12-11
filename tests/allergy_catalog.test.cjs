const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const data=JSON.parse(fs.readFileSync(path.join(root,'data/allergy_catalog.json'),'utf8')).items;
const source=fs.readFileSync(path.join(root,'frontend/src/database/repository.js'),'utf8');
const load=()=>import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
test('catalog stays identical across data, frontend and Prolog',async()=>{
  const {allergyCatalog}=await load();assert.deepEqual(allergyCatalog,data);
  const prolog=fs.readFileSync(path.join(root,'backend/allergy_catalog.pl'),'utf8');
  for(const item of data) assert.ok(prolog.includes(`allergy_food(${item.id},`));
  assert.equal((prolog.match(/^allergy_food\(/gm)||[]).length,data.length);
});
test('specific IDs validate and unknown IDs stay blocked',async()=>{
  const {initialForm,validateProfile}=await load();
  for(const item of data) assert.doesNotThrow(()=>validateProfile({...initialForm,height:'160',weight:'60',allergies:[item.id]}));
  assert.throws(()=>validateProfile({...initialForm,height:'160',weight:'60',allergies:['unknown_food']}));
  assert.throws(()=>validateProfile({...initialForm,height:'160',weight:'60',allergies:['shrimp'],noKnown:true}));
});
test('specific food identity and aliases are preserved',()=>{
  const shrimp=data.find(i=>i.id==='shrimp');assert.equal(shrimp.category,'Crustaceans');assert.ok(shrimp.aliases.includes('hipon'));assert.ok(shrimp.aliases.includes('pasayan'));
  assert.notEqual(shrimp.id,data.find(i=>i.id==='crab').id);
});
