const { test } = require('node:test');
const assert = require('node:assert/strict');
const { DatabaseSync } = require('node:sqlite');
const { readFile } = require('node:fs/promises');
const path = require('node:path');

async function setup() {
  const source = await readFile(path.join(__dirname,'../frontend/src/database/repository.js'),'utf8');
  const { createRepository, initialForm } = await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
  const db = new DatabaseSync(':memory:');
  const adapter = {
    execAsync: async sql => db.exec(sql),
    getFirstAsync: async (sql,...args) => db.prepare(sql).get(...args) ?? null,
    getAllAsync: async (sql,...args) => db.prepare(sql).all(...args),
    runAsync: async (sql,...args) => { const result=db.prepare(sql).run(...args); return {lastInsertRowId:Number(result.lastInsertRowid),changes:Number(result.changes)}; },
    withTransactionAsync: async callback => { db.exec('BEGIN'); try { await callback(); db.exec('COMMIT'); } catch (error) { db.exec('ROLLBACK'); throw error; } },
  };
  const repository = createRepository(adapter); await repository.initialize();
  return {db,adapter,repository,initialForm:{...initialForm,height:'158',weight:'54'}};
}
test('profile saves, reloads and updates without dropping unsupported allergy text', async () => {
  const {db,repository,initialForm}=await setup();
  assert.equal(await repository.loadProfile(),null);
  const form={...initialForm,name:'Myra',age:'21',height:'158',weight:'54',allergies:['eggs','soy'],otherAllergy:'mustard',groups:['grain'],budget:'275',servings:'2'};
  await repository.saveProfile(form);
  assert.deepEqual(await repository.loadProfile(),form);
  await repository.saveProfile({...form,noKnown:true,allergies:[],otherAllergy:'',budget:'300'});
  const saved=await repository.loadProfile(); assert.equal(saved.noKnown,true); assert.deepEqual(saved.allergies,[]); assert.equal(saved.budget,'300');
  db.close();
});
test('existing version 1 profiles are retained when adding measurements', async () => {
  const {db,repository,initialForm}=await setup();
  await repository.saveProfile({...initialForm,name:'Existing',noKnown:true});
  db.exec('DROP TABLE profile_measurements; PRAGMA user_version = 1');
  await repository.initialize(); const loaded=await repository.loadProfile();
  assert.equal(loaded.name,'Existing'); assert.equal(loaded.height,''); assert.equal(loaded.weight,'');
  assert.equal(db.prepare('PRAGMA user_version').get().user_version,3); db.close();
});
test('invalid profile cannot overwrite saved information', async () => {
  const {db,repository,initialForm}=await setup(); const valid={...initialForm,noKnown:true};
  await repository.saveProfile(valid);
  await assert.rejects(repository.saveProfile({...valid,noKnown:true,allergies:['eggs']}));
  await assert.rejects(repository.saveProfile({...valid,budget:'0'}));
  await assert.rejects(repository.saveProfile({...valid,allergies:['unknown'],noKnown:false}));
  await repository.saveProfile({...valid,height:'',weight:''});
  await repository.saveProfile(valid);
  assert.deepEqual(await repository.loadProfile(),valid); db.close();
});
test('failed write rolls back the whole profile transaction', async () => {
  const {db,adapter,repository,initialForm}=await setup(); const original={...initialForm,noKnown:true,name:'Before'};
  await repository.saveProfile(original); const run=adapter.runAsync;
  adapter.runAsync=async (sql,...args) => { if(sql.startsWith('INSERT INTO budget_settings')) throw new Error('simulated write failure'); return run(sql,...args); };
  await assert.rejects(repository.saveProfile({...original,name:'After'}));
  adapter.runAsync=run; assert.equal((await repository.loadProfile()).name,'Before'); db.close();
});
test('schema foreign keys and saved plan removal', async () => {
  const {db,repository}=await setup();
  assert.throws(()=>db.prepare('INSERT INTO user_allergies VALUES (?,?)').run(99,'eggs'));
  db.prepare('INSERT INTO saved_meal_plans (kind,total_cost,plan_json) VALUES (?,?,?)').run('daily',200,'{}');
  const [plan]=await repository.listSavedPlans();
  db.prepare('INSERT INTO meal_plan_items(plan_id,day_index,meal_id,meal_json) VALUES(?,?,?,?)').run(plan.id,0,'b01','{}');
  await repository.deleteSavedPlan(Number(plan.id)); assert.equal((await repository.listSavedPlans()).length,0);
  assert.equal(db.prepare('SELECT count(*) AS n FROM meal_plan_items').get().n,0); db.close();
});
test('saved plans, meals, history and checklist can be stored and removed', async () => {
  const {db,repository}=await setup(); const meal={id:'b01',name:'Demo'};
  const plan={kind:'daily',estimated_cost_php:200,days:[[meal,meal,meal,meal]]};
  const id=await repository.savePlan(plan); assert.deepEqual((await repository.getSavedPlan(id)).plan,plan);
  await repository.saveMeal(meal); assert.deepEqual(await repository.listSavedMeals(),[meal]);
  await repository.addHistory(plan); assert.equal((await repository.listHistory()).length,1);
  await repository.setGroceryItems(id,[{name:'rice',quantity:80,unit:'g'}]);
  let [item]=await repository.listGroceryItems(id); await repository.setGroceryChecked(Number(item.id),true);
  [item]=await repository.listGroceryItems(id); assert.equal(item.checked,1);
  await repository.clearHistory(); await repository.deleteSavedMeal('b01'); await repository.deleteSavedPlan(id);
  assert.equal((await repository.listHistory()).length,0); assert.equal((await repository.listSavedMeals()).length,0); assert.equal((await repository.listGroceryItems(id)).length,0); db.close();
});
test('latest successful plan remains available until a newer successful plan is recorded', async () => {
  const {db,repository}=await setup();
  assert.equal(await repository.getLatestPlan(),null);
  const first={status:'ok',kind:'daily',budget_php:500,estimated_cost_php:240,days:[[ {id:'b01'} ]]};
  await repository.addHistory(first); assert.deepEqual(await repository.getLatestPlan(),first);
  const second={...first,budget_php:300}; await repository.addHistory(second);
  assert.deepEqual(await repository.getLatestPlan(),second);
  await repository.clearHistory(); assert.equal(await repository.getLatestPlan(),null); db.close();
});
test('photo metadata is local, replaceable and rejects paths', async () => {
  const {db,repository}=await setup(); assert.equal(await repository.getPhotoFilename(),null);
  await repository.setPhotoFilename('profile-12345-abc123.jpg');
  assert.equal(await repository.getPhotoFilename(),'profile-12345-abc123.jpg');
  await assert.rejects(repository.setPhotoFilename('../other.jpg'));
  await repository.setPhotoFilename('profile-45678-def456.png');
  assert.equal(await repository.getPhotoFilename(),'profile-45678-def456.png');
  await repository.clearPhotoFilename(); assert.equal(await repository.getPhotoFilename(),null); db.close();
});
test('deleting selected history entries preserves saved plans and updates latest history', async () => {
  const {db,repository}=await setup(); const meal={id:'b01',name:'Demo'};
  const first={status:'ok',kind:'daily',budget_php:250,estimated_cost_php:200,days:[[meal,meal,meal,meal]]};
  const second={...first,budget_php:300};
  await repository.addHistory(first);await repository.addHistory(second);const rows=await repository.listHistory();
  const savedId=await repository.savePlan(second);
  await assert.rejects(repository.deleteHistoryEntries([Number(rows[0].id),-1]));
  assert.equal((await repository.listHistory()).length,2);
  await repository.deleteHistoryEntries([Number(rows[0].id)]);
  assert.deepEqual(await repository.getLatestPlan(),first);
  assert.deepEqual((await repository.getSavedPlan(savedId)).plan,second);
  assert.equal((await repository.listHistory()).length,1);db.close();
});
test('appearance selection persists and rejects invalid modes without changing profile', async () => {
  const {db,repository,initialForm}=await setup();const profile={...initialForm,name:'Saved',noKnown:true};await repository.saveProfile(profile);
  assert.equal(await repository.getAppearance(),'system');
  for(const mode of ['light','dark','system']){await repository.setAppearance(mode);assert.equal(await repository.getAppearance(),mode);}
  await assert.rejects(repository.setAppearance('invalid'));assert.equal(await repository.getAppearance(),'system');
  assert.deepEqual(await repository.loadProfile(),profile);db.close();
});
test('reminder settings persist independently of profile and appearance', async()=>{const {db,repository,initialForm}=await setup();const profile={...initialForm,name:'Saved',noKnown:true};await repository.saveProfile(profile);await repository.setAppearance('dark');assert.equal(await repository.getReminderSettings(),null);const reminders={enabled:true,breakfast:{enabled:true,time:'08:30'}};await repository.setReminderSettings(reminders);assert.deepEqual(await repository.getReminderSettings(),reminders);assert.equal(await repository.getAppearance(),'dark');assert.deepEqual(await repository.loadProfile(),profile);db.close();});
