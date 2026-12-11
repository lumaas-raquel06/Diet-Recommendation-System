const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFile}=require('node:fs/promises');
const path=require('node:path');
async function helper(){const source=await readFile(path.join(__dirname,'../frontend/src/services/setupPlan.js'),'utf8');return import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));}
test('profile is saved only after successful plan generation',async()=>{const {generateAndSaveProfile}=await helper();const form={name:'User'};const events=[];const result=await generateAndSaveProfile({form,previousPlan:null,generate:async()=>{events.push('generate');return {status:'ok',days:[]};},save:async value=>{events.push('save');assert.equal(value,form);}});assert.equal(result.status,'ok');assert.deepEqual(events,['generate','save']);});
test('no match and failed generation do not save profile',async()=>{const {generateAndSaveProfile}=await helper();let saves=0;const save=async()=>{saves++;};const result=await generateAndSaveProfile({form:{},generate:async()=>({status:'no_matching_plan'}),save});assert.equal(result.status,'no_matching_plan');await assert.rejects(generateAndSaveProfile({form:{},generate:async()=>{throw new Error('offline');},save}),/offline/);await assert.rejects(generateAndSaveProfile({form:{},generate:async()=>({status:'ok'}),save}),/invalid meal plan/);assert.equal(saves,0);});
