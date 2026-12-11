import React, { useState } from 'react';
import { Alert, Pressable, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, Heading, Icon, Input, Screen, useStyles } from '../components/UI';
import { useReminders } from '../hooks/ReminderContext';
import { useTheme } from '../theme/ThemeProvider';

const options=[['breakfast','Breakfast'],['lunch','Lunch'],['dinner','Dinner'],['snack','Snack'],['plan','Meal plan'],['grocery','Grocery']];
export default function Reminders(){
  const reminders=useReminders();const styles=useStyles();
  if(reminders.loading)return <Screen><Text style={styles.body}>Loading reminders...</Text></Screen>;
  if(reminders.loadError)return <Screen><Text accessibilityRole="alert" style={styles.body}>Could not load reminder settings. Restart the app and try again.</Text><Button label="Go back" onPress={()=>router.back()}/></Screen>;
  return <ReminderForm reminders={reminders}/>;
}
function ReminderForm({reminders}){
  const {colors}=useTheme();const styles=useStyles();const {settings,loading,loadError,busy,update,markSaved}=reminders;const [draft,setDraft]=useState(settings);const [message,setMessage]=useState('');
  function change(name,value){setDraft(current=>({...current,[name]:{...current[name],...value}}));setMessage('');}
  async function toggleMaster(enabled){try{const next={...draft,enabled};await update(next);setDraft(next);setMessage(enabled?'Notifications enabled.':'Notifications disabled.');}catch(e){Alert.alert('Could not update reminders',e.message||'Please try again.');}}
  async function save(){setMessage('');try{await update(draft);markSaved();if(router.canGoBack())router.back();else router.replace('/profile');}catch(e){Alert.alert('Could not save reminders',e.message||'Please try again.');}}
  return <Screen><Pressable accessibilityRole="button" accessibilityLabel="Back to profile" onPress={()=>router.canGoBack()?router.back():router.replace('/profile')} style={{alignSelf:'flex-start',padding:5,marginBottom:12}}><Icon name="arrow-left" color={colors.ink}/></Pressable><Heading title="Notifications & Reminders" subtitle="Choose optional reminders and times on this device."/>
    {loadError?<Text accessibilityRole="alert" style={styles.body}>Could not load reminder settings. Restart the app and try again.</Text>:<><Card><View style={[styles.row,{borderBottomWidth:0}]}><View style={{flex:1}}><Text style={styles.rowTitle}>Enable notifications</Text><Text style={styles.rowDescription}>Allow reminders on this device.</Text></View><Switch accessibilityLabel="Enable notifications" value={settings.enabled} disabled={loading||busy} trackColor={{false:colors.line,true:colors.green}} onValueChange={toggleMaster}/></View></Card>
    <Text style={styles.sectionTitle}>Reminder schedule</Text><Text style={[styles.muted,{marginBottom:12}]}>Times use your phone&apos;s local time. Enter times as HH:MM (24-hour).</Text>
    {options.map(([name,label])=><Card key={name}><View style={[styles.row,{borderBottomWidth:0,paddingTop:0}]}><Text style={[styles.rowTitle,{flex:1}]}>{label} reminder</Text><Switch accessibilityLabel={`${label} reminder`} value={draft[name].enabled} disabled={loading||busy} trackColor={{false:colors.line,true:colors.green}} onValueChange={enabled=>change(name,{enabled})}/></View>{draft[name].enabled&&<><Input label={`${label} time (HH:MM)`} value={draft[name].time} placeholder="HH:MM" onChangeText={time=>change(name,{time})} maxLength={5}/>{name==='grocery'&&<Input label="Grocery date (YYYY-MM-DD)" value={draft.grocery.date} placeholder="YYYY-MM-DD" onChangeText={date=>change(name,{date})} maxLength={10}/>}{name==='plan'&&<Text style={styles.muted}>Repeats daily at the selected time.</Text>}{name==='grocery'&&<Text style={styles.muted}>This reminder occurs once on the selected date.</Text>}</>}</Card>)}
    {!settings.enabled&&<Text style={[styles.muted,{marginBottom:12}]}>Enable notifications to schedule your selected reminders.</Text>}{!!message&&<Text accessibilityRole="alert" style={[styles.body,{marginBottom:12}]}>{message}</Text>}<Button label={busy?'Saving...':'Save reminders'} disabled={loading||busy} onPress={save}/></>}
  </Screen>;
}
