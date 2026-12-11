import React, { useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, Chip, Heading, Icon, Input, Screen, useStyles } from '../components/UI';
import { usePlan } from '../hooks/PlanContext';
import { useTheme } from '../theme/ThemeProvider';
import { BmiCard } from '../components/BmiCard';
import { allergyCatalog, initialForm, calculateBmi, validMeasurement } from '../database/repository';
import { generatePlan, noMatchingPlanMessage } from '../services/api';
import { generateAndSaveProfile } from '../services/setupPlan';

const allergies=allergyCatalog.map(item=>[item.id,`${item.label} (${item.category})`]);
// Retain the meaning of profiles saved before specific-food choices were added.
const legacyAllergies=[['tree_nuts','All tree nuts (previous selection)'],['fish','Fish, unspecified (previous selection)'],['crustacean_shellfish','All crustaceans (previous selection)']];
const allergyAliases=Object.fromEntries(allergyCatalog.map(item=>[item.id,item.aliases.join(' ')]));
const groups=[['grain','Grains'],['protein','Protein'],['vegetable','Vegetables'],['fruit','Fruit'],['starch','Starchy foods']];
const labels=['Your profile','Food allergies','Set your budget','Food preferences','Review your plan'];
export default function Setup(){const {colors:c}=useTheme();const styles=useStyles();
  const params=useLocalSearchParams(); const start=Number(params.step);
  const [error,setError]=useState(''); const [noMatchVisible,setNoMatchVisible]=useState(false); const [saving,setSaving]=useState(false); const {form:savedForm,update:commitProfile,save,repository,latestPlan,setPlan,setLatestPlan,setPlanWarning}=usePlan();
  const [savedVisible,setSavedVisible]=useState(false);
  const hasPersonalInfo=Boolean(savedForm.name?.trim());
  const [step,setStep]=useState(()=>Number.isInteger(start)&&start>=0&&start<5?start:0);
  const [allergySearch,setAllergySearch]=useState('');
  const allergyInputRef=useRef(null);
  const [allergyDropdownOpen,setAllergyDropdownOpen]=useState(false);
  const [form,setForm]=useState(()=>params.step!==undefined || hasPersonalInfo?{...savedForm}:{...initialForm,budget:'',servings:''});
  const [otherAllergySelected,setOtherAllergySelected]=useState(()=>Boolean(form.otherAllergy?.trim()));
  const [allergyAnswer,setAllergyAnswer]=useState(()=>form.noKnown?'no':form.allergies.length || form.otherAllergy.trim()?'yes':'');
  const [allergyAnswerOpen,setAllergyAnswerOpen]=useState(false);
  const displayAllergies=[...allergies,...legacyAllergies.filter(([id])=>form.allergies.includes(id))];
  const allergyOptions=[['other','Other allergies'],...displayAllergies];
  const matchingAllergies=allergyOptions.filter(([id,label])=>`${label} ${allergyAliases[id] || (id==='none'?'no allergies wala':'specify another')}`.toLowerCase().includes(allergySearch.trim().toLowerCase()));
  const allergySelectionLabel=form.noKnown?'No known food allergies':[...displayAllergies.filter(([id])=>form.allergies.includes(id)).map(([,label])=>label),...(otherAllergySelected?['Other allergies']:[])].join(', ') || 'Search or select allergies';
  const update=values=>setForm(previous=>({...previous,...values}));
  async function finish(){
    if(saving || savedVisible)return;
    setError(''); setSaving(true);
    try {
      const result=await generateAndSaveProfile({form,previousPlan:latestPlan,generate:generatePlan,save});
      if(result.status==='no_matching_plan') { setNoMatchVisible(true); return; }
      commitProfile(form);
      setPlan(result); setLatestPlan(result);
      let historyWarning=false;
      try { await repository.addHistory(result); } catch { historyWarning=true; }
      setPlanWarning(historyWarning ? 'Plan generated, but history could not be saved.' : '');
      setSavedVisible(true);
    } catch(e) { setError(`Could not generate your meal plan. ${e.message || 'Please try again.'}`); }
    finally { setSaving(false); }
  }
  const toggleAllergy=(id)=>update({allergies:form.allergies.includes(id)?form.allergies.filter(x=>x!==id):[...form.allergies,id],noKnown:false});
  const toggleGroup=(id)=>update({groups:form.groups.includes(id)?form.groups.filter(x=>x!==id):[...form.groups,id]});
  function selectAllergy(id){
    if(id==='other') { setOtherAllergySelected(!otherAllergySelected);update({noKnown:false,otherAllergy:''}); }
    else toggleAllergy(id);
    // Keep the list and search in place while selecting multiple allergies.
    setAllergyDropdownOpen(true);
  }
  function next(){
    setAllergyDropdownOpen(false);setAllergyAnswerOpen(false);
    if(step===0 && (!validMeasurement(form.height,300)||!validMeasurement(form.weight,1000))){setError('Enter valid height and weight, or leave them blank.');return;}
    if(step===1 && !allergyAnswer){setError('Please choose Yes or No for food allergies.');return;}
    if(step===1 && otherAllergySelected && !form.otherAllergy.trim()){setError('Please specify your other allergy.');return;}

    if(step===0 && form.age && (!/^\d+$/.test(form.age)||Number(form.age)<1||Number(form.age)>120)){setError('Enter a valid age from 1 to 120, or leave it blank.');return;}
    if(step===1 && !form.noKnown && !form.allergies.length && !form.otherAllergy.trim()){setError('Please select your food allergies or choose Other allergies and specify.');return;}
    if(step===2 && (!Number.isFinite(Number(form.budget)) || Number(form.budget)<=0)){setError('Enter a budget greater than zero.');return;}
    if(step===3 && (!/^\d+$/.test(form.servings)||Number(form.servings)<1||Number(form.servings)>20 || (form.maxMinutes && (!/^\d+$/.test(form.maxMinutes)||Number(form.maxMinutes)<1)))){setError('Enter 1–20 servings and a positive cooking time, if specified.');return;}
    setError('');setStep(step+1);
  }
  const summary=[['Name',form.name || 'Not provided'],['Age',form.age || 'Not provided'],['Height',form.height?`${form.height} cm`:'Not provided'],['Weight',form.weight?`${form.weight} kg`:'Not provided'],['BMI',calculateBmi(form.height,form.weight) || 'Not available'],['Food allergies',form.noKnown?'No known allergies':([...form.allergies.map(id=>displayAllergies.find(a=>a[0]===id)?.[1] || id),form.otherAllergy.trim() && `Other: ${form.otherAllergy.trim()}`].filter(Boolean).join(', ') || 'Not specified')],['Budget',`₱${form.budget} / ${form.period === 'daily'?'day':'week'}`],['Cuisine','Filipino'],['Food groups',form.groups.length?form.groups.join(', '):'Any'],['Cooking time',form.maxMinutes?`${form.maxMinutes} minutes`:'Any'],['Servings',form.servings],['Meal plan',form.period === 'daily'?'Daily':'Weekly']];
  return <Screen><View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:16}}><Pressable accessibilityLabel="Go back" accessibilityRole="button" disabled={saving} onPress={()=>{if(step===0)router.back();else {setStep(step-1);setError('');}}} style={{padding:5}}><Icon name="arrow-left" color={c.ink}/></Pressable><Text style={{color:c.muted,fontSize:12,fontWeight:'700'}}>STEP {step+1} OF 5</Text><Pressable accessibilityLabel="Close meal plan setup" accessibilityRole="button" disabled={saving} onPress={()=>{if(router.canGoBack())router.back();else router.replace('/home');}} style={{padding:5}} hitSlop={10}><Icon name="close" color={c.ink}/></Pressable></View><View style={{flexDirection:'row',gap:5,marginBottom:18}}>{labels.map((x,i)=><View key={x} style={{height:4,flex:1,borderRadius:4,backgroundColor:i<=step?c.green:c.line}}/>)}</View><Heading eyebrow="LET'S GET TO KNOW YOU" title={labels[step]} subtitle={['Add a few details to personalize your experience.','Select all that apply so they can be considered.','Choose how much you want to spend on meals.','Tell us what works for your day.','Check your information before continuing.'][step]}/>
  {step===0 && <><Input label="Full name" placeholder="Your name" value={form.name} onChangeText={name=>update({name})} maxLength={80}/><Input label="Age (optional)" placeholder="Your age" value={form.age} onChangeText={age=>update({age})} keyboardType="number-pad" maxLength={3}/><Input label="Height (cm, optional)" value={form.height} onChangeText={height=>update({height})} keyboardType="decimal-pad"/><Input label="Weight (kg, optional)" value={form.weight} onChangeText={weight=>update({weight})} keyboardType="decimal-pad"/><BmiCard height={form.height} weight={form.weight}/><View style={styles.notice}><Text style={styles.noticeText}>Your details are saved on this device when you finish the review step.</Text></View></>}
  {step===1 && <>
    <Text style={styles.label}>Do you have any food allergies?</Text>
    <View style={{marginBottom:16}}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Do you have food allergies? ${allergyAnswer || 'Select Yes or No'}`} accessibilityState={{expanded:allergyAnswerOpen}} onPress={()=>{allergyInputRef.current?.blur();setAllergyDropdownOpen(false);setAllergyAnswerOpen(!allergyAnswerOpen);}} style={{minHeight:48,borderWidth:1,borderColor:c.line,borderRadius:9,padding:12,backgroundColor:c.surface,flexDirection:'row',alignItems:'center',gap:10}}>
        <Text style={{flex:1,fontSize:14,color:allergyAnswer?c.ink:c.muted}}>{allergyAnswer==='yes'?'Yes':allergyAnswer==='no'?'No':'Select Yes or No'}</Text>
        <Icon name={allergyAnswerOpen?'chevron-up':'chevron-down'} color={c.muted}/>
      </Pressable>
      {allergyAnswerOpen && <View style={{marginTop:4,borderWidth:1,borderColor:c.line,borderRadius:9,backgroundColor:c.surface,padding:6}}>{[['yes','Yes'],['no','No']].map(([value,label])=><Pressable key={value} accessibilityRole="radio" accessibilityState={{checked:allergyAnswer===value}} onPress={()=>{setAllergyAnswer(value);setAllergyAnswerOpen(false);setAllergySearch('');setAllergyDropdownOpen(false);setError('');if(value==='no'){update({noKnown:true,allergies:[],otherAllergy:''});setOtherAllergySelected(false);}else update({noKnown:false});}} style={({pressed})=>({minHeight:46,padding:12,borderRadius:6,backgroundColor:pressed || allergyAnswer===value?c.soft:c.surface})}><Text style={{color:c.ink,fontSize:14}}>{label}</Text></Pressable>)}</View>}
    </View>
    {allergyAnswer==='yes' && <>
    <Text style={styles.label}>Food allergies</Text>
    <View style={{marginBottom:14}}>
      <View style={{minHeight:48,borderWidth:1,borderColor:allergyDropdownOpen?c.accent:c.line,borderRadius:9,paddingHorizontal:12,backgroundColor:c.surface,flexDirection:'row',alignItems:'center',gap:10}}>
        <TextInput ref={allergyInputRef} accessibilityLabel="Search or select food allergies" accessibilityState={{expanded:allergyDropdownOpen}} value={allergyDropdownOpen?allergySearch:(allergySelectionLabel==='Search or select allergies'?'':allergySelectionLabel)} onFocus={()=>{setAllergySearch('');setAllergyDropdownOpen(true);}} onChangeText={text=>{setAllergySearch(text);setAllergyDropdownOpen(true);}} placeholder="Search or select allergies" placeholderTextColor={c.muted} autoCapitalize="none" autoCorrect={false} onSubmitEditing={()=>{setAllergyDropdownOpen(false);setAllergySearch('');}} style={{flex:1,minHeight:46,color:c.ink,fontSize:14,paddingVertical:12}}/>
        <Pressable accessibilityRole="button" accessibilityLabel={allergyDropdownOpen?'Close allergy choices':'Open allergy choices'} hitSlop={10} onPress={()=>{if(allergyDropdownOpen){allergyInputRef.current?.blur();setAllergyDropdownOpen(false);setAllergySearch('');}else{setAllergySearch('');setAllergyDropdownOpen(true);allergyInputRef.current?.focus();}}}>
          <Icon name={allergyDropdownOpen?'chevron-up':'chevron-down'} color={c.muted}/>
        </Pressable>
      </View>
      {allergyDropdownOpen && <View style={{marginTop:4,borderWidth:1,borderColor:c.line,borderRadius:9,padding:10,backgroundColor:c.surface}}>
        <ScrollView nestedScrollEnabled keyboardShouldPersistTaps="handled" style={{maxHeight:220}}>
          {matchingAllergies.map(([id,label])=>{
            const selected=id==='other'?otherAllergySelected:form.allergies.includes(id);
            return <Pressable key={id} accessibilityRole="checkbox" accessibilityState={{checked:selected}} onPress={()=>selectAllergy(id)} style={({pressed})=>({minHeight:46,paddingHorizontal:10,paddingVertical:12,flexDirection:'row',alignItems:'center',gap:10,borderRadius:6,backgroundColor:pressed || selected?c.soft:c.surface})}>
              <Text style={{flex:1,color:c.ink,fontSize:14}}>{label}</Text>
              <Icon name={selected?'checkbox-marked':'checkbox-blank-outline'} color={selected?c.accent:c.muted} size={21}/>
            </Pressable>;
          })}
          {!matchingAllergies.length && <Text accessibilityLiveRegion="polite" style={[styles.muted,{padding:10}]}>No match found. Clear your search and choose Other allergies to specify it.</Text>}
        </ScrollView>
      </View>}
    </View>
    {otherAllergySelected && <><Input onFocus={()=>setAllergyDropdownOpen(false)} label="Please specify your other allergies" value={form.otherAllergy} onChangeText={otherAllergy=>update({otherAllergy,noKnown:false})} placeholder="Enter your other allergy" maxLength={100}/><View style={styles.notice}><Text style={styles.noticeText}>Other allergies can be recorded, but meal generation is blocked because they are not supported by the screening rules.</Text></View></>}
    <Text style={styles.muted}>You can select multiple allergies. Ingredient screening cannot guarantee absence of cross-contact.</Text>
    </>}
  </>}
  {step===2 && <><Text style={styles.label}>Budget period</Text><View style={styles.chips}>{['daily','weekly'].map(p=><Chip key={p} label={p==='daily'?'Daily':'Weekly'} selected={form.period===p} onPress={()=>update({period:p})}/>)}</View><View style={{height:10}}/><Input label={`Budget in Philippine pesos / ${form.period === 'daily'?'day':'week'}`} value={form.budget} onChangeText={budget=>update({budget})} keyboardType="decimal-pad" placeholder="Enter amount"/><Text style={styles.muted}>This is the total budget for all meals and servings in the selected period.</Text></>}
  {step===3 && <><Text style={styles.label}>Preferred cuisine</Text><View style={styles.chips}><Chip label="Filipino" selected onPress={()=>{}}/></View><Text style={[styles.label,{marginTop:12}]}>Preferred food groups (optional)</Text><View style={styles.chips}>{groups.map(([id,label])=><Chip key={id} label={label} selected={form.groups.includes(id)} onPress={()=>toggleGroup(id)}/>)}</View><View style={{height:10}}/><Input label="Maximum cooking time in minutes (optional)" value={form.maxMinutes} onChangeText={maxMinutes=>update({maxMinutes})} keyboardType="number-pad" placeholder="Any time"/><Input label="Number of servings" value={form.servings} onChangeText={servings=>update({servings})} keyboardType="number-pad" placeholder="1"/><Text style={styles.muted}>The budget step determines whether your plan covers one day or seven days.</Text></>}
  {step===4 && <><Card>{summary.map(([label,value],i)=><View key={label} style={{paddingVertical:9,borderBottomWidth:i===summary.length-1?0:1,borderBottomColor:c.line,flexDirection:'row',gap:15,justifyContent:'space-between'}}><Text style={{fontSize:13,color:c.muted,flex:1}}>{label}</Text><Text style={{fontSize:13,color:c.ink,fontWeight:'700',flex:1,textAlign:'right'}}>{value}</Text></View>)}</Card><View style={styles.notice}><Text style={styles.noticeText}>Your profile will be saved on this device and your preferences and allergies will be sent unencrypted to the local server. Use demonstration information on a trusted network. Recipes, prices and allergens are unverified; screening cannot guarantee absence of cross-contact.</Text></View></>}
  {error ? <Text accessibilityRole="alert" style={{color:c.red,marginTop:12,marginBottom:8}}>{error}</Text>:null}<View style={{flex:1,minHeight:24}}/>{step<4?<Button label="Next" onPress={next}/>:<Button label={saving?'Generating?':'Generate plan'} disabled={saving || savedVisible} onPress={finish}/>}
  <Modal visible={savedVisible} transparent animationType="fade" onRequestClose={()=>{}}>
    <View style={{flex:1,backgroundColor:'rgba(0,0,0,0.78)',justifyContent:'center',padding:28}} accessibilityViewIsModal>
      <View style={{backgroundColor:c.surface,borderRadius:22,padding:26,borderWidth:1.5,borderColor:c.accent,shadowColor:'#000000',shadowOffset:{width:0,height:12},shadowOpacity:0.45,shadowRadius:20,elevation:16}}>
        <View style={{alignItems:'center',marginBottom:16}}><Icon name="check-circle-outline" size={42}/></View>
        <Text accessibilityRole="header" style={{fontSize:21,fontWeight:'800',color:c.ink,textAlign:'center'}}>Meal plan generated</Text>
        <Text style={{fontSize:14,lineHeight:21,color:c.muted,textAlign:'center',marginTop:10,marginBottom:22}}>Your meal plan is ready to view.</Text>
        <Pressable accessibilityRole="button" onPress={()=>{setSavedVisible(false);router.replace('/plans');}} style={({pressed})=>({minHeight:48,borderRadius:10,backgroundColor:c.green,alignItems:'center',justifyContent:'center',opacity:pressed?0.8:1})}><Text style={{fontSize:15,fontWeight:'700',color:c.white}}>Okay</Text></Pressable>
      </View>
    </View>
  </Modal>
  <Modal visible={noMatchVisible} transparent animationType="fade" onRequestClose={()=>setNoMatchVisible(false)}>
    <View style={{flex:1,backgroundColor:'rgba(16, 35, 19, 0.5)',justifyContent:'center',paddingHorizontal:28,paddingVertical:24}} accessibilityViewIsModal>
      <View style={{backgroundColor:c.surface,borderRadius:22,padding:24,maxHeight:'90%'}}>
        <ScrollView showsVerticalScrollIndicator>
          <View style={{width:72,height:72,borderRadius:24,backgroundColor:c.soft,alignItems:'center',justifyContent:'center',alignSelf:'center',marginBottom:18}}><Icon name="food-off-outline" size={36} color={c.accent}/></View>
          <Text accessibilityRole="header" style={{color:c.ink,fontWeight:'800',fontSize:21,textAlign:'center'}}>No matching plan</Text>
          <Text style={{color:c.muted,fontSize:14,lineHeight:21,textAlign:'center',marginTop:10,marginBottom:20}}>Your profile was not saved. {noMatchingPlanMessage()}</Text>
          <Button label="Adjust preferences" onPress={()=>{setNoMatchVisible(false);setStep(2);}}/>
          <View style={{height:10}}/><Button label="Close" secondary onPress={()=>setNoMatchVisible(false)}/>
        </ScrollView>
      </View>
    </View>
  </Modal></Screen>;
}

