import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, Heading, Icon, Input, Screen, useStyles } from '../components/UI';
import { BmiCard } from '../components/BmiCard';
import { usePlan } from '../hooks/PlanContext';

export default function PersonalInformation(){
  const styles=useStyles();
  const {form,repository,updatePersonalInformation}=usePlan();
  const [name,setName]=useState(form.name);
  const [age,setAge]=useState(form.age);
  const [height,setHeight]=useState(form.height || '');
  const [weight,setWeight]=useState(form.weight || '');
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState('');
  const back=()=>router.canGoBack()?router.back():router.replace('/profile');
  async function save(){
    if(saving)return;
    setSaving(true);setError('');
    try{
      const personal={name:name.trim(),age:age.trim(),height:height.trim(),weight:weight.trim()};
      await repository.savePersonalInformation(personal);
      updatePersonalInformation(personal);
      back();
    }catch(e){setError(e.message || 'Could not save your changes. Please try again.');}
    finally{setSaving(false);}
  }
  return <Screen>
    <Pressable accessibilityRole="button" accessibilityLabel="Back to profile" disabled={saving} onPress={back} style={{alignSelf:'flex-start',padding:10,marginBottom:12}}><Icon name="arrow-left"/></Pressable>
    <Heading title="Personal information" subtitle="Update your personal details."/>
    <Card><Input label="Full name" value={name} onChangeText={setName} maxLength={80} editable={!saving} autoCapitalize="words"/><Input label="Age (optional)" value={age} onChangeText={setAge} maxLength={3} keyboardType="number-pad" editable={!saving}/><Input label="Height (cm, optional)" value={height} onChangeText={setHeight} keyboardType="decimal-pad" editable={!saving}/><Input label="Weight (kg, optional)" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" editable={!saving}/></Card><BmiCard height={height} weight={weight}/>
    {!!error && <Text accessibilityRole="alert" style={styles.body}>{error}</Text>}
    <View style={{height:12}}/>
    <Button label={saving?'Saving...':'Save changes'} showIcon={false} disabled={saving} onPress={save}/>
    <View style={{height:10}}/><Button label="Cancel" showIcon={false} secondary disabled={saving} onPress={back}/>
  </Screen>;
}
