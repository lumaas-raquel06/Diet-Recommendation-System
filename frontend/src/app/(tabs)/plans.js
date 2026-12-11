import React, { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Alert, BackHandler, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect, usePreventRemove } from 'expo-router';
import { Button, Card, Empty, Heading, Icon, Row, Screen, useStyles } from '../../components/UI';
import { usePlan } from '../../hooks/PlanContext';
import { generatePlan, noMatchingPlanMessage } from '../../services/api';
import { useTheme } from '../../theme/ThemeProvider';

export default function Plans({fromSaved=false}){const {colors}=useTheme();const modalStyles=makeStyles(colors);const styles=useStyles();
  const {form,plan,setPlan,setLatestPlan,planWarning,setPlanWarning,setSelectedMeal,repository,registerPlanLeaveGuard}=usePlan();
  const [busy,setBusy]=useState(false); const [saving,setSaving]=useState(false); const [modal,setModal]=useState(null); const [noMatchMessage,setNoMatchMessage]=useState(''); const [message,setMessage]=useState(''); const [offset,setOffset]=useState(0);
  const [savedState,setSavedState]=useState({key:null,ids:[],error:false});
  const planKey=plan?JSON.stringify(plan):null;
  useFocusEffect(useCallback(()=>{let active=true;if(!planKey){setSavedState({key:null,ids:[],error:false});return()=>{active=false;};}setSavedState({key:null,ids:[],error:false});repository.listSavedPlans().then(rows=>{if(active)setSavedState({key:planKey,ids:rows.filter(row=>row.plan_json===planKey).map(row=>Number(row.id)),error:false});}).catch(()=>{if(active)setSavedState({key:planKey,ids:[],error:true});});return()=>{active=false;};},[repository,planKey]));
  const savedReady=savedState.key===planKey&&!savedState.error;
  const isSaved=savedReady&&savedState.ids.length>0;
  const pendingLeave=useRef(null);
  const [leaveAllowed,setLeaveAllowed]=useState(false);
  const shouldConfirm=Boolean(plan)&&!isSaved&&!leaveAllowed;
  function askToLeave(action){if(!shouldConfirm){action();return;}pendingLeave.current=action;setModal('leave');}
  const disablePrevention=usePreventRemove(shouldConfirm,({repeat})=>{pendingLeave.current=repeat;setModal('leave');});
  function confirmLeave(){const action=pendingLeave.current;pendingLeave.current=null;setModal(null);setLeaveAllowed(true);disablePrevention();action?.();}
  useFocusEffect(useCallback(()=>{setLeaveAllowed(false);return()=>{};},[]));
  useFocusEffect(useCallback(()=>{
    const guard=action=>{if(!plan||isSaved||leaveAllowed){action();return;}pendingLeave.current=action;setModal('leave');};
    const unregister=registerPlanLeaveGuard(guard);
    const back=BackHandler.addEventListener('hardwareBackPress',()=>{if(!plan||isSaved||leaveAllowed)return false;guard(()=>router.canGoBack()?router.back():router.replace('/home'));return true;});
    return()=>{unregister();back.remove();};
  },[registerPlanLeaveGuard,plan,isSaved,leaveAllowed]));
  async function generate(nextOffset=0){
    setMessage('');setPlanWarning('');setBusy(true);
    try { const result=await generatePlan(form,nextOffset,plan); if(result.status==='no_matching_plan'){setNoMatchMessage(noMatchingPlanMessage(nextOffset>0));setModal('noMatch');return;} if(result.status!=='ok'||!Array.isArray(result.days)) throw new Error('The server returned an invalid meal plan.'); setPlan(result);setLatestPlan(result);setOffset(nextOffset); try { await repository.addHistory(result); } catch { setMessage('Plan generated, but history could not be saved.'); } if(nextOffset>0)setModal('generated'); }
    catch(e){setMessage(e.message || 'Unable to generate a plan.');} finally{setBusy(false);}
  }
  function requestSave(){if(saving||busy||!savedReady)return;setModal(isSaved?'unsave':'confirmSave');}
  async function savePlan(){if(saving||busy||!savedReady||isSaved||modal!=='confirmSave')return;setSaving(true);try{const id=await repository.savePlan(plan);setSavedState({key:planKey,ids:[Number(id)],error:false});setModal('saved');}catch{setModal(null);Alert.alert('Could not save plan','Please try again.');}finally{setSaving(false);}}
  async function unsavePlan(){if(saving||!isSaved)return;setSaving(true);try{for(const id of savedState.ids)await repository.deleteSavedPlan(id);setSavedState({key:planKey,ids:[],error:false});setModal(null);}catch{setModal(null);setSavedState({key:planKey,ids:[],error:true});Alert.alert('Could not remove saved plan','Please return to the Saved tab to check your plans.');}finally{setSaving(false);}}
  return <Screen>{fromSaved && <Pressable accessibilityRole="button" accessibilityLabel="Back to saved plans" hitSlop={10} onPress={()=>router.canGoBack()?router.back():router.replace('/saved')} style={{alignSelf:'flex-start',padding:5,marginBottom:12}}><Icon name="arrow-left" color={colors.ink}/></Pressable>}<View><Heading eyebrow="Made for you" title="Your meal plan" subtitle="Explore demonstration meal ideas for your budget."/>{!fromSaved&&<Pressable accessibilityRole="button" accessibilityLabel="View meal plan history" onPress={()=>askToLeave(()=>router.push('/history'))} style={modalStyles.historyButton}><Icon name="history" size={21} color={colors.accent}/><Text style={modalStyles.historyText}>History</Text></Pressable>}</View>
    {busy && <ActivityIndicator color={colors.accent} style={{marginVertical:15}}/>}
    {!!(message || planWarning) && <Text accessibilityRole="alert" style={{color:colors.text,marginBottom:14,lineHeight:20}}>{message || planWarning}</Text>}
    {!plan ? <Empty icon="calendar-month-outline" title="No meal plan yet" text="Set up your profile, then connect to the meal server to generate a demonstration plan." action="Set up a meal plan" onPress={()=>router.push('/setup')}/> : <>
      <Card><Text style={styles.sectionTitle}>{plan.kind==='weekly'?'Weekly plan':'Daily plan'}</Text><View style={modalStyles.stats}><View style={modalStyles.stat}><Text style={modalStyles.statLabel}>Budget</Text><Text style={modalStyles.statValue}>₱{plan.budget_php}</Text></View><View style={modalStyles.stat}><Text style={modalStyles.statLabel}>Estimated</Text><Text style={modalStyles.statValue}>₱{plan.estimated_cost_php}</Text></View><View style={modalStyles.stat}><Text style={modalStyles.statLabel}>Remaining</Text><Text style={modalStyles.statValue}>₱{plan.remaining_php}</Text></View></View><Text style={[styles.muted,{marginTop:8}]}>Servings: {plan.servings}</Text></Card>
      {plan.days.map((day,i)=><Card key={i}><Text style={styles.sectionTitle}>{plan.kind==='weekly'?`Day ${i+1}`:'Meals for the day'}</Text>{day.map((meal,index)=><Row key={`${meal.id}-${index}`} mealId={meal.id} title={meal.name} description={`${meal.category} · ₱${meal.cost_per_serving_php} per serving · ${meal.minutes} min`} onPress={()=>{setSelectedMeal(meal);router.push('/meal');}}/>)}</Card>)}
      <Card><Button label="View grocery list" icon="basket-outline" secondary onPress={()=>router.push('/grocery')}/><View style={{height:8}}/><Button label={saving?'Please wait...':savedState.error?'Saved status unavailable':!savedReady?'Checking saved status...':isSaved?'Unsave':'Save this plan'} icon="bookmark-outline" disabled={saving||busy||!savedReady} secondary onPress={requestSave}/><View style={{height:8}}/><Button label={busy?'Generating...':'Generate another plan'} icon="refresh" disabled={busy||saving} onPress={()=>generate(Math.min(offset+1,10))}/></Card>
    </>}
    {plan && offset>=10 && <Text style={[styles.muted,{marginTop:10}]}>Alternative limit reached. Adjust your preferences to start again.</Text>}
    <Modal visible={modal!==null} transparent animationType="fade" onRequestClose={()=>{if(!saving)setModal(null);}}>
      <View style={modalStyles.overlay} accessibilityViewIsModal>
        <View style={[modalStyles.card,{maxHeight:'90%'}]}><ScrollView>
          <View style={modalStyles.icon}><Icon name={modal==='leave'?'exit-to-app':modal==='noMatch'?'food-off-outline':modal==='confirmSave'?'bookmark-plus-outline':modal==='unsave'?'bookmark-remove-outline':modal==='saved'?'bookmark-check-outline':'check-circle-outline'} size={36} color={colors.accent}/></View>
          <Text accessibilityRole="header" style={modalStyles.title}>{modal==='leave'?'Leave without saving?':modal==='noMatch'?'No matching plan':modal==='confirmSave'?'Save meal plan?':modal==='unsave'?'Unsave this plan?':modal==='saved'?'Plan saved!':'New plan ready!'}</Text>
          <Text style={modalStyles.description}>{modal==='leave'?'Leave without saving this meal plan?':modal==='noMatch'?noMatchMessage:modal==='confirmSave'?'Do you want to save this meal plan?':modal==='unsave'?(savedState.ids.length>1?`This will remove ${savedState.ids.length} identical saved copies from this device.`:'This will remove the plan from Saved on this device.'):modal==='saved'?'Your meal plan is saved on this device. Find it anytime in your Saved tab.':'Your new meal plan has been generated. Take a look at your updated meals.'}</Text>
          {modal==='noMatch'&&<><Button label="Adjust preferences" onPress={()=>{setModal(null);router.push('/setup?step=2');}}/><View style={{height:10}}/></>}
          {modal==='leave'&&<><Button label="Leave" showIcon={false} onPress={confirmLeave}/><View style={{height:10}}/></>}
          {modal==='confirmSave'&&<><Button label={saving?'Saving...':'Yes, save'} disabled={saving} onPress={savePlan}/><View style={{height:10}}/></>}
          {modal==='unsave'&&<><Button label={saving?'Removing...':'Unsave plan'} disabled={saving} onPress={unsavePlan}/><View style={{height:10}}/></>}
          <Button showIcon={modal!=='leave'} label={modal==='leave'?'Stay':modal==='noMatch'?'Close':modal==='unsave'||modal==='confirmSave'?'Cancel':'Done'} disabled={saving} secondary={modal==='leave'||modal==='noMatch'||modal==='unsave'||modal==='confirmSave'} onPress={()=>setModal(null)}/>
        </ScrollView></View>
      </View>
    </Modal>
  </Screen>;
}
const makeStyles=colors=>StyleSheet.create({historyButton:{position:'absolute',right:0,top:17,minHeight:44,flexDirection:'row',alignItems:'center',gap:4,paddingLeft:8},historyText:{color:colors.accent,fontSize:13,fontWeight:'700'},stats:{flexDirection:'row',gap:6},stat:{flex:1,backgroundColor:colors.soft,borderRadius:9,paddingHorizontal:8,paddingVertical:9},statLabel:{color:colors.muted,fontSize:11},statValue:{color:colors.dark,fontWeight:'800',fontSize:16,marginTop:3},overlay:{flex:1,backgroundColor:'rgba(0,0,0,0.78)',justifyContent:'center',paddingHorizontal:28},card:{backgroundColor:colors.surface,borderWidth:1.5,borderColor:colors.accent,elevation:16,shadowColor:'#000',shadowOffset:{width:0,height:12},shadowOpacity:0.45,shadowRadius:20,borderRadius:18,padding:22,alignItems:'stretch'},icon:{width:64,height:64,borderRadius:20,backgroundColor:colors.soft,alignItems:'center',justifyContent:'center',alignSelf:'center',marginBottom:14},title:{color:colors.ink,fontWeight:'800',fontSize:20,textAlign:'center'},description:{color:colors.muted,fontSize:14,lineHeight:21,textAlign:'center',marginTop:10,marginBottom:20}});
