import * as ImagePicker from 'expo-image-picker';
import { File, Paths } from 'expo-file-system';

const filenamePattern = /^profile-[0-9]+-[a-z0-9]+\.(jpg|jpeg|png|webp|heic)$/;
export function profilePhotoUri(filename) {
  if (!filenamePattern.test(filename || '')) return null;
  const file = new File(Paths.document,filename);
  return file.exists ? file.uri : null;
}
async function deleteOwnedPhoto(filename) {
  if (!filenamePattern.test(filename || '')) return;
  const file = new File(Paths.document,filename);
  if(file.exists) await file.delete();
}
export async function chooseProfilePhoto(repository,oldFilename,source='gallery') {
  if (!['gallery','camera'].includes(source)) throw new Error('Invalid photo source.');
  if (source==='camera') {
    const permission=await ImagePicker.requestCameraPermissionsAsync();
    if(!permission.granted) throw new Error('Camera access is needed to take a profile photo. Check your device settings and try again.');
  }
  const options={mediaTypes:['images'],allowsEditing:true,aspect:[1,1],quality:0.8};
  const result = source==='camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
  if(result.canceled) return null;
  const asset=result.assets?.[0];
  if(!asset?.uri) throw new Error('Could not read the selected photo.');
  const extensions={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/heic':'heic'};
  const fileExtension = asset.fileName?.split('.').pop()?.toLowerCase();
  const extension = extensions[asset.mimeType] || (['jpg','jpeg','png','webp','heic'].includes(fileExtension)?fileExtension:'jpg');
  const filename=`profile-${Date.now()}-${Math.random().toString(36).slice(2,10)}.${extension}`;
  const destination=new File(Paths.document,filename);
  try { await new File(asset.uri).copy(destination); await repository.setPhotoFilename(filename); }
  catch(error) { try { await deleteOwnedPhoto(filename); } catch {} throw error; }
  try { await deleteOwnedPhoto(oldFilename); } catch { /* A failed cleanup must not undo the saved photo. */ }
  return filename;
}
export async function removeProfilePhoto(repository,filename) {
  await deleteOwnedPhoto(filename);
  await repository.clearPhotoFilename();
}
