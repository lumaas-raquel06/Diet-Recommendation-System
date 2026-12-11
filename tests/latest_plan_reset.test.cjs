const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFile}=require('node:fs/promises');
test('reset hides the latest plan across repository reopen until a new generation is recorded',async()=>{
  const source=await readFile('frontend/src/database/repository.js','utf8');
  const {createRepository}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
  let hidden=null;const history=[];const calls=[];
  const db={withTransactionAsync:async f=>f(),runAsync:async(sql,...args)=>{
    calls.push(sql);
    if(sql.startsWith('INSERT INTO recommendation_history'))history.push(args[1]);
    else if(sql.startsWith('INSERT INTO app_settings'))hidden=args[1];
    else if(sql.startsWith('DELETE FROM app_settings'))hidden=null;
    else throw new Error('Unexpected write: '+sql);
  },getFirstAsync:async(sql)=>sql.includes('app_settings')?(hidden?{value:hidden}:null):history.length?{plan_json:history[history.length-1]}:null};
  const first={status:'ok',kind:'daily',days:[[{id:'b01'}]]};
  const second={status:'ok',kind:'daily',days:[[{id:'b02'}]]};
  const repo=createRepository(db);await repo.addHistory(first);assert.deepEqual(await repo.getLatestPlan(),first);
  await repo.resetLatestPlan();assert.equal(await repo.getLatestPlan(),null);
  const reopened=createRepository(db);assert.equal(await reopened.getLatestPlan(),null);assert.equal(history.length,1);
  await reopened.addHistory(second);assert.deepEqual(await reopened.getLatestPlan(),second);assert.equal(history.length,2);
  assert.ok(calls.every(sql=>!sql.includes('saved_meal_plans')&&!sql.includes('user_profiles')));
});
