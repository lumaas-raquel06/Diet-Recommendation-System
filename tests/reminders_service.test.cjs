const {test}=require('node:test');const assert=require('node:assert/strict');const {readFile}=require('node:fs/promises');const path=require('node:path');
async function service(fake,environment='standalone'){globalThis.__testEnvironment=environment;globalThis.__testNotifications=fake;const root=path.join(__dirname,'../frontend/src/services');const rules=await readFile(path.join(root,'reminderRules.js'),'utf8');const url='data:text/javascript;base64,'+Buffer.from(rules).toString('base64');const source=(await readFile(path.join(root,'reminders.js'),'utf8')).replace("import { Platform } from 'react-native';","const Platform={OS:'android'};").replace("import Constants from 'expo-constants';","const Constants={executionEnvironment:globalThis.__testEnvironment};").replace("import * as Notifications from 'expo-notifications';","const Notifications=globalThis.__testNotifications;").replace("'./reminderRules'",JSON.stringify(url));return import('data:text/javascript;base64,'+Buffer.from(source+'\n// '+Math.random()).toString('base64'));}
function fakeNotifications(granted=true){const pending=[{identifier:'other-app-item'},{identifier:'diet-reminder-breakfast'}];return {pending,AndroidImportance:{DEFAULT:5},AndroidAudioUsage:{NOTIFICATION:5},AndroidAudioContentType:{SONIFICATION:4},AndroidNotificationVisibility:{PRIVATE:2},SchedulableTriggerInputTypes:{DAILY:'daily',DATE:'date'},setNotificationHandler(){},async setNotificationChannelAsync(){},async getPermissionsAsync(){return {granted,canAskAgain:false};},async getAllScheduledNotificationsAsync(){return [...pending];},async cancelScheduledNotificationAsync(id){const index=pending.findIndex(x=>x.identifier===id);if(index>=0)pending.splice(index,1);},async scheduleNotificationAsync(request){pending.push(request);}};}
test('scheduling replaces only app reminders and disabling cancels them',async()=>{const fake=fakeNotifications();const {applyReminders}=await service(fake);const value={enabled:true,breakfast:{enabled:true,time:'08:30'}};await applyReminders(value);assert.equal(fake.pending.filter(x=>x.identifier==='diet-reminder-breakfast').length,1);assert.equal(fake.pending.find(x=>x.identifier==='diet-reminder-breakfast').trigger.hour,8);await applyReminders(value);assert.equal(fake.pending.length,2);await applyReminders({...value,enabled:false});assert.deepEqual(fake.pending.map(x=>x.identifier),['other-app-item']);});
test('denied permission does not erase existing schedules',async()=>{const fake=fakeNotifications(false);const {applyReminders}=await service(fake);await assert.rejects(applyReminders({enabled:true}),/permission/);assert.equal(fake.pending.length,2);});


test('disabling does not create a channel or request permissions',async()=>{
  const fake=fakeNotifications();
  fake.setNotificationChannelAsync=async()=>{throw new Error('should not create channel');};
  fake.getPermissionsAsync=async()=>{throw new Error('should not request permission');};
  const {applyReminders}=await service(fake);
  await applyReminders({enabled:false});
  assert.deepEqual(fake.pending.map(x=>x.identifier),['other-app-item']);
});


test('local reminders bypass the failing custom-channel bridge for daily and dated requests',async()=>{
  const fake=fakeNotifications();let channelCalls=0;
  fake.setNotificationChannelAsync=async()=>{channelCalls++;throw new Error('native channel failure');};
  const {applyReminders}=await service(fake,'storeClient');
  await applyReminders({enabled:true,lunch:{enabled:true,time:'12:00'},grocery:{enabled:true,time:'12:00',date:'2099-01-01'}});
  assert.equal(channelCalls,0);
  const requests=fake.pending.filter(x=>x.identifier.startsWith('diet-reminder-'));
  assert.equal(requests.length,2);
  for(const item of requests)assert.equal(Object.hasOwn(item.trigger,'channelId'),false);
  await applyReminders({enabled:false});
  assert.deepEqual(fake.pending.map(x=>x.identifier),['other-app-item']);
});

test('Expo Go still rejects denied permission without clearing existing reminders',async()=>{
  const fake=fakeNotifications(false);
  const {applyReminders}=await service(fake,'storeClient');
  await assert.rejects(applyReminders({enabled:true}),/permission/);
  assert.equal(fake.pending.length,2);
});

test('Expo Go scheduling failures are reported rather than treated as success',async()=>{
  const fake=fakeNotifications();
  fake.scheduleNotificationAsync=async()=>{throw new Error('native scheduling failed');};
  const {applyReminders}=await service(fake,'storeClient');
  await assert.rejects(applyReminders({enabled:true,breakfast:{enabled:true,time:'07:00'}}),/native scheduling failed/);
});


test('native failures identify the current revision and failing operation',async()=>{
  for(const [method,operation] of [['getPermissionsAsync','check permission'],['requestPermissionsAsync','request permission'],['getAllScheduledNotificationsAsync','read schedules']]){
    const fake=fakeNotifications();
    if(method==='requestPermissionsAsync')fake.getPermissionsAsync=async()=>({granted:false,canAskAgain:true});
    fake[method]=async()=>{throw new Error('device native error');};
    const {applyReminders}=await service(fake);
    await assert.rejects(applyReminders({enabled:true}),error=>error.message.includes(`Reminders R3: ${operation}`)&&error.message.includes('device native error'));
    assert.equal(fake.pending.length,2);
  }
});
