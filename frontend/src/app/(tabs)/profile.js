import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Image, Modal, Platform, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Card, Heading, Icon, Row, Screen, useStyles } from '../../components/UI';
import { BmiCard } from '../../components/BmiCard';
import { usePlan } from '../../hooks/PlanContext';
import { useTheme } from '../../theme/ThemeProvider';
import { applyReminders } from '../../services/reminders';
import { useReminders } from '../../hooks/ReminderContext';
import { chooseProfilePhoto, profilePhotoUri, removeProfilePhoto } from '../../services/profilePhoto';

export default function Profile(){const {colors}=useTheme();const photoStyles=makeStyles(colors);const styles=useStyles();
  const {form,latestPlan,repository,resetLocalState,photoFilename,setPhotoFilename}=usePlan();
  const {mode}=useTheme();
  const reminders=useReminders();
  const [resetting,setResetting]=useState(false);
  const [busy,setBusy]=useState(false);
  const [sheetVisible,setSheetVisible]=useState(false);
  const [reminderSaved,setReminderSaved]=useState(false);
  useFocusEffect(useCallback(()=>{if(reminders.consumeSavedNotice())setReminderSaved(true);},[reminders]));
  const pendingAction=useRef(null);
  const timer=useRef(null);
  const insets=useSafeAreaInsets();
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  const photoUri=profilePhotoUri(photoFilename);
  async function choosePhoto(source){
    if(busy)return; setBusy(true);
    try { const filename=await chooseProfilePhoto(repository,photoFilename,source); if(filename)setPhotoFilename(filename); }
    catch(e) { Alert.alert('Could not update photo',e.message || 'Please check photo access and try again.'); }
    finally { setBusy(false); }
  }
  function confirmReset(){
    Alert.alert('Delete all app data?','This permanently deletes your profile, photo, preferences, saved plans, bookmarks, history, and reminder settings on this device. This cannot be undone.',[
      {text:'Cancel',style:'cancel'},
      {text:'Yes, reset everything',style:'destructive',onPress:async()=>{
        if(resetting||busy||reminders.busy)return;
        setResetting(true);
        try{
          await applyReminders({enabled:false});
          if(photoFilename)await removeProfilePhoto(repository,photoFilename);
          await repository.resetAllData();
          resetLocalState();
          router.replace('/');
        }catch(e){Alert.alert('Could not finish reset',e.message || 'Please try again.');}
        finally{setResetting(false);}
      }},
    ]);
  }
  function confirmRemove(){
    Alert.alert('Remove profile photo?','Your original photo in the library will not be deleted.',[
      {text:'Cancel',style:'cancel'},
      {text:'Remove',style:'destructive',onPress:async()=>{setBusy(true);try{await removeProfilePhoto(repository,photoFilename);setPhotoFilename(null);}catch{Alert.alert('Could not remove photo','Please try again.');}finally{setBusy(false);}}}
    ]);
  }
  function runPending(){
    const action=pendingAction.current; pendingAction.current=null;
    if(action==='camera'||action==='gallery') choosePhoto(action);
    if(action==='remove' && photoUri) confirmRemove();
  }
  function closeSheet(action=null){
    pendingAction.current=action; setSheetVisible(false);
    if(Platform.OS!=='ios') timer.current=setTimeout(runPending,350);
  }
  return <Screen>
    <View><View pointerEvents="none" style={photoStyles.headerWave}/><View pointerEvents="none" style={photoStyles.headerLeaf}><Icon name="leaf" size={26} color={colors.accent}/></View><Heading eyebrow="Your space" title="Profile & settings" subtitle="Make your meal plans feel like yours."/></View>
    <Card style={photoStyles.card}>
      <View style={photoStyles.avatarWrap}>
        <View style={photoStyles.avatar}>
          {photoUri?<Image source={{uri:photoUri}} style={photoStyles.image} accessibilityIgnoresInvertColors/>:<Icon name="account-outline" size={48}/>}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Edit profile photo" accessibilityState={{disabled:busy}} disabled={busy} onPress={()=>setSheetVisible(true)} style={[photoStyles.edit,busy&&{opacity:0.5}]}><Icon name="pencil-outline" size={20} color={colors.white}/></Pressable>
      </View>
      <Text style={photoStyles.name}>{form.name || 'Your profile'}</Text>
    </Card>
    <Modal visible={sheetVisible} transparent animationType="slide" onRequestClose={()=>closeSheet()} onDismiss={runPending}>
      <View style={photoStyles.overlay} accessibilityViewIsModal>
        <Pressable style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel="Close photo options" onPress={()=>closeSheet()}/>
        <View style={[photoStyles.sheet,{paddingBottom:Math.max(insets.bottom,16)}]}>
          <View style={photoStyles.handle}/><Text accessibilityRole="header" style={photoStyles.sheetTitle}>Profile photo</Text>
          <Pressable accessibilityRole="button" style={photoStyles.action} onPress={()=>closeSheet('camera')}><Icon name="camera-outline"/><Text style={photoStyles.actionText}>Take Photo</Text></Pressable>
          <Pressable accessibilityRole="button" style={photoStyles.action} onPress={()=>closeSheet('gallery')}><Icon name="image-outline"/><Text style={photoStyles.actionText}>Choose from Gallery</Text></Pressable>
          <Pressable accessibilityRole="button" accessibilityState={{disabled:!photoUri}} disabled={!photoUri} style={[photoStyles.action,!photoUri&&{opacity:0.4}]} onPress={()=>closeSheet('remove')}><Icon name="trash-can-outline"/><Text style={photoStyles.actionText}>Remove Profile Photo</Text></Pressable>
          <Pressable accessibilityRole="button" style={photoStyles.cancel} onPress={()=>closeSheet()}><Text style={photoStyles.cancelText}>Cancel</Text></Pressable>
        </View>
      </View>
    </Modal>
    <Card>
      <Text style={styles.sectionTitle}>Latest plan budget</Text>
      {latestPlan ? <>
        <Text style={[styles.muted,{marginBottom:12}]}>{latestPlan.kind==='weekly'?'Weekly':'Daily'} plan - {latestPlan.servings} {latestPlan.servings===1?'serving':'servings'}</Text>
        <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
          {[['Budget',latestPlan.budget_php],['Estimated cost',latestPlan.estimated_cost_php],['Remaining',latestPlan.remaining_php]].map(([label,value])=><View key={label} style={{flex:1,minWidth:85,backgroundColor:colors.soft,borderRadius:10,padding:10}}><Text style={{color:colors.muted,fontSize:11,marginBottom:5}}>{label}</Text><Text style={{color:colors.ink,fontWeight:'800',fontSize:18}}>{'\u20B1'}{value}</Text></View>)}
        </View>
      </> : <Text style={styles.muted}>Generate a meal plan to see its estimated cost and remaining budget.</Text>}
    </Card>
    <BmiCard height={form.height} weight={form.weight}/>
    <Text style={styles.sectionTitle}>Your details</Text><Card><Row icon="account-edit-outline" title="Personal information" description="Name, age, height and weight" onPress={()=>router.push('/personal-information')}/><Row icon="shield-alert-outline" title="Food allergies" description={form.noKnown?'No known allergies':form.allergies.length ? `${form.allergies.length} selected`:'Not specified'} onPress={()=>router.push('/setup?step=1')}/><Row icon="wallet-outline" title="Budget & preferences" description={`₱${form.budget || '—'} / ${form.period}`} onPress={()=>router.push('/setup?step=2')}/></Card>
    <Text style={styles.sectionTitle}>Preferences</Text><Card><View style={[styles.row,{gap:4}]}><Pressable accessibilityRole="button" onPress={()=>router.push('/reminders')} style={{flex:1,flexDirection:'row',alignItems:'center',gap:10}}><View style={styles.rowIcon}><Icon name="bell-outline"/></View><View style={{flex:1}}><Text style={styles.rowTitle}>Notifications & Reminders</Text><Text style={styles.rowDescription}>Manage meal and plan reminders.</Text></View></Pressable><Switch accessibilityLabel="Enable notifications" value={reminders.settings.enabled} disabled={reminders.loading||reminders.loadError||reminders.busy} trackColor={{false:colors.line,true:colors.green}} onValueChange={async enabled=>{try{await reminders.update({...reminders.settings,enabled});}catch(e){Alert.alert('Could not update reminders',e.message||'Please try again.');}}}/></View><Row icon="theme-light-dark" title="Appearance" description={`Choose your preferred theme · ${mode==='system'?'System default':mode==='dark'?'Dark':'Light'}`} onPress={()=>router.push('/appearance')}/></Card>
    <Card><Text style={styles.sectionTitle}>Reset app</Text><Text style={[styles.muted,{marginBottom:12}]}>Delete all local data and start again.</Text><Button label={resetting?'Resetting...':'Reset all app data'} variant="destructive" showIcon={false} disabled={resetting||busy||reminders.busy||reminders.loading} onPress={confirmReset}/></Card>
    <Modal visible={reminderSaved} transparent animationType="fade" onRequestClose={()=>setReminderSaved(false)}><View style={photoStyles.savedOverlay} accessibilityViewIsModal><View style={photoStyles.savedCard}><View style={photoStyles.savedIcon}><Icon name="check-circle-outline" size={34}/></View><Text accessibilityRole="header" style={photoStyles.savedTitle}>Reminder Settings Saved</Text><Text style={photoStyles.savedText}>Your reminder settings have been saved on this device.</Text><Button label="Done" onPress={()=>setReminderSaved(false)}/></View></View></Modal>
  </Screen>;
}
const makeStyles=colors=>StyleSheet.create({savedOverlay:{flex:1,backgroundColor:'rgba(16,35,19,0.5)',justifyContent:'center',paddingHorizontal:28},savedCard:{backgroundColor:colors.surface,borderRadius:18,padding:22},savedIcon:{width:64,height:64,borderRadius:20,backgroundColor:colors.soft,alignItems:'center',justifyContent:'center',alignSelf:'center',marginBottom:14},savedTitle:{fontSize:20,fontWeight:'800',color:colors.ink,textAlign:'center'},savedText:{color:colors.muted,fontSize:14,lineHeight:21,textAlign:'center',marginVertical:16},headerWave:{position:'absolute',right:-70,top:-70,width:250,height:100,borderRadius:100,backgroundColor:colors.soft},headerLeaf:{position:'absolute',right:8,top:18,opacity:0.6},card:{alignItems:'center',paddingVertical:18},avatarWrap:{width:104,height:104,marginBottom:12},avatar:{width:104,height:104,borderRadius:52,borderWidth:2,borderColor:'#A6C69C',backgroundColor:colors.soft,alignItems:'center',justifyContent:'center',overflow:'hidden'},image:{width:'100%',height:'100%'},edit:{position:'absolute',right:-2,bottom:-2,width:40,height:40,borderRadius:20,borderWidth:3,borderColor:colors.white,backgroundColor:colors.green,alignItems:'center',justifyContent:'center'},name:{fontSize:18,fontWeight:'800',color:colors.ink,textAlign:'center'},overlay:{flex:1,justifyContent:'flex-end',backgroundColor:'rgba(16,35,19,0.45)'},sheet:{backgroundColor:colors.surface,borderTopLeftRadius:24,borderTopRightRadius:24,paddingHorizontal:22,paddingTop:10},handle:{width:36,height:4,borderRadius:2,backgroundColor:colors.line,alignSelf:'center',marginBottom:16},sheetTitle:{fontSize:18,fontWeight:'800',color:colors.ink,marginBottom:8},action:{minHeight:54,flexDirection:'row',alignItems:'center',gap:14,borderBottomWidth:1,borderBottomColor:colors.line},actionText:{fontSize:15,color:colors.text,fontWeight:'600'},cancel:{minHeight:50,alignItems:'center',justifyContent:'center',marginTop:8},cancelText:{fontSize:15,color:colors.accent,fontWeight:'700'}});
