const { test }=require('node:test');
const assert=require('node:assert/strict');
const {readFile}=require('node:fs/promises');
const path=require('node:path');
async function modules(){
  const base=path.join(__dirname,'../frontend/src');
  const repo=await readFile(path.join(base,'database/repository.js'),'utf8');
  const repoUrl='data:text/javascript;base64,'+Buffer.from(repo).toString('base64');
  const source=(await readFile(path.join(base,'services/api.js'),'utf8')).replace("'../database/repository'",JSON.stringify(repoUrl));
  const api=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
  const {initialForm}=await import(repoUrl); return {api,initialForm:{...initialForm,height:'158',weight:'54'}};
}
process.env.EXPO_PUBLIC_API_BASE_URL='http://127.0.0.1:8080';
test('unsupported allergies stop requests before network access',async()=>{const {api,initialForm}=await modules();let called=false;const original=global.fetch;global.fetch=async()=>{called=true;};try{assert.throws(()=>api.generatePlan({...initialForm,noKnown:false,otherAllergy:'mustard'}),/not supported/);assert.equal(called,false);}finally{global.fetch=original;}});
test('profile inputs are mapped to the backend payload without BMI measurements',async()=>{const {api,initialForm}=await modules();const original=global.fetch;let sent;global.fetch=async(url,request)=>{sent={url,body:JSON.parse(request.body)};return {ok:true,json:async()=>({status:'ok'})};};try{await api.generatePlan({...initialForm,noKnown:false,allergies:['eggs'],budget:'275',servings:'2',maxMinutes:'30',height:'158',weight:'54',age:'21'});assert.equal(sent.url,'http://127.0.0.1:8080/api/plans/daily');assert.deepEqual(sent.body,{budget:275,servings:2,allergies:['eggs'],cuisine:'filipino',groups:[],max_minutes:30});}finally{global.fetch=original;}});
test('network failures have an actionable message',async()=>{const {api,initialForm}=await modules();const original=global.fetch;global.fetch=async()=>{throw new TypeError('network failed');};try{await assert.rejects(api.generatePlan({...initialForm,noKnown:true}),/Cannot reach/);}finally{global.fetch=original;}});
test('new daily plan can send the previous meal IDs for variety',async()=>{const {api,initialForm}=await modules();const original=global.fetch;let sent;global.fetch=async(url,request)=>{sent=JSON.parse(request.body);return {ok:true,json:async()=>({status:'ok'})};};try{await api.generatePlan({...initialForm,noKnown:true},0,{kind:'daily',days:[[{id:'b01'},{id:'l01'},{id:'d02'},{id:'s01'}]]});assert.deepEqual(sent.previous_ids,['b01','l01','d02','s01']);}finally{global.fetch=original;}});
