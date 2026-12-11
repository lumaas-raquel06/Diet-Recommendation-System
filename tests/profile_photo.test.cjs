const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFile}=require('node:fs/promises');
const path=require('node:path');

async function loadService(){
  const source=await readFile(path.join(__dirname,'../frontend/src/services/profilePhoto.js'),'utf8');
  const picker=`export const requestCameraPermissionsAsync=()=>globalThis.photoTest.permission(); export const launchCameraAsync=(o)=>globalThis.photoTest.camera(o); export const launchImageLibraryAsync=(o)=>globalThis.photoTest.gallery(o);`;
  const fs=`export const Paths={document:'document'}; export class File { constructor(base,name){this.uri=name?'document/'+name:base;this.exists=!!globalThis.photoTest.files[this.uri]} async copy(destination){globalThis.photoTest.files[destination.uri]=true} async delete(){delete globalThis.photoTest.files[this.uri]} }`;
  const data=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
  return import(data(source.replace("'expo-image-picker'",JSON.stringify(data(picker))).replace("'expo-file-system'",JSON.stringify(data(fs)))));
}
test('camera and gallery save locally, while permission denial and cancellation preserve the photo',async()=>{
  const service=await loadService(); let name='profile-1-old.jpg';
  global.photoTest={files:{['document/'+name]:true},permission:async()=>({granted:false}),camera:async()=>({canceled:false,assets:[{uri:'camera',mimeType:'image/jpeg'}]}),gallery:async()=>({canceled:true})};
  const repo={setPhotoFilename:async value=>{name=value;},clearPhotoFilename:async()=>{name=null;}};
  await assert.rejects(service.chooseProfilePhoto(repo,name,'camera'),/Camera access/);
  assert.equal(name,'profile-1-old.jpg'); assert.equal(await service.chooseProfilePhoto(repo,name,'gallery'),null);
  global.photoTest.permission=async()=>({granted:true});
  const saved=await service.chooseProfilePhoto(repo,name,'camera'); assert.equal(saved,name); assert.match(saved,/^profile-\d+-[a-z0-9]+\.jpg$/);
  assert.ok(global.photoTest.files['document/'+saved]); assert.equal(global.photoTest.files['document/profile-1-old.jpg'],undefined);
  global.photoTest.gallery=async()=>({canceled:false,assets:[{uri:'gallery',mimeType:'image/png'}]});
  const galleryPhoto=await service.chooseProfilePhoto(repo,saved,'gallery'); assert.equal(galleryPhoto,name); assert.match(galleryPhoto,/\.png$/);
  assert.equal(global.photoTest.files['document/'+saved],undefined); assert.ok(global.photoTest.files['document/'+galleryPhoto]);
  await service.removeProfilePhoto(repo,galleryPhoto); assert.equal(name,null); assert.equal(global.photoTest.files['document/'+galleryPhoto],undefined);
  delete global.photoTest;
});
