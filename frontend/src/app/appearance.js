import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Card, Heading, Icon, Screen, useStyles } from '../components/UI';
import { useTheme } from '../theme/ThemeProvider';

const options=[['light','Light Mode','Use the light appearance.','white-balance-sunny'],['dark','Dark Mode','Use the dark appearance.','weather-night'],['system','System Default','Follow your device settings.','cellphone']];
export default function Appearance(){
  const {colors,mode,loading,changeMode}=useTheme();const styles=useStyles();const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  async function select(value){if(busy||loading||value===mode)return;setBusy(true);setError('');try{await changeMode(value);}catch{setError('Could not save your appearance. Please try again.');}finally{setBusy(false);}}
  return <Screen><Pressable accessibilityRole="button" accessibilityLabel="Back to profile" onPress={()=>router.canGoBack()?router.back():router.replace('/profile')} style={{alignSelf:'flex-start',padding:5,marginBottom:12}}><Icon name="arrow-left" color={colors.ink}/></Pressable><Heading title="Appearance" subtitle="Choose your preferred theme."/>{!!error&&<Text accessibilityRole="alert" style={styles.body}>{error}</Text>}<Card>{options.map(([value,title,description,icon])=><Pressable key={value} accessibilityRole="radio" accessibilityState={{checked:mode===value,disabled:busy||loading}} disabled={busy||loading} onPress={()=>select(value)} style={styles.row}><View style={styles.rowIcon}><Icon name={icon}/></View><View style={{flex:1}}><Text style={styles.rowTitle}>{title}</Text><Text style={styles.rowDescription}>{description}</Text></View><Icon name={mode===value?'radiobox-marked':'radiobox-blank'} color={mode===value?colors.accent:colors.muted}/></Pressable>)}</Card></Screen>;
}
