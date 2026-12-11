import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { Button } from '../components/UI';
import { openRepository } from '../database';
import { initialForm } from '../database/repository';
import { colors } from '../theme';

const Context = createContext(null);
let connection;
function getRepository() {
  if (!connection) connection = openRepository().catch(error => { connection = null; throw error; });
  return connection;
}
export function PlanProvider({ children }) {
  const planLeaveGuard=useRef(null);
  const registerPlanLeaveGuard=useCallback(guard=>{planLeaveGuard.current=guard;return()=>{if(planLeaveGuard.current===guard)planLeaveGuard.current=null;};},[]);
  const [form,setForm] = useState(()=>({...initialForm,budget:'',servings:''}));
  const [resetVersion,setResetVersion]=useState(0);
  const [plan,setPlan] = useState(null);
  const [latestPlan,setLatestPlan] = useState(null);
  const [photoFilename,setPhotoFilename] = useState(null);
  const [planWarning,setPlanWarning] = useState('');
  const [selectedMeal,setSelectedMeal] = useState(null);
  const [repository,setRepository] = useState(null);
  const [status,setStatus] = useState('loading');
  const [attempt,setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    getRepository().then(async repo => {
      const saved = await repo.loadProfile();
      const latest = await repo.getLatestPlan();
      const photo = await repo.getPhotoFilename();
      if(active) { setForm(saved || {...initialForm,budget:'',servings:''}); setLatestPlan(latest); setPhotoFilename(photo); setRepository(repo); setStatus('ready'); }
    }).catch(() => { if(active) setStatus('error'); });
    return () => { active = false; };
  },[attempt]);
  const resetLocalState=()=>{setForm({...initialForm,budget:'',servings:''});setPlan(null);setLatestPlan(null);setSelectedMeal(null);setPhotoFilename(null);setPlanWarning('');planLeaveGuard.current=null;setResetVersion(v=>v+1);};
  const update = (values) => { setForm(previous => ({...previous,...values})); setPlan(null); };
  const updatePersonalInformation=values=>setForm(previous=>({...previous,...values}));
  const save = async (values = form) => { await repository.saveProfile(values); };
  if(status !== 'ready') return <View style={{flex:1,backgroundColor:colors.background,justifyContent:'center',padding:30,gap:16}}>{status === 'loading' ? <><ActivityIndicator color={colors.green}/><Text style={{textAlign:'center',color:colors.text}}>Opening your local data…</Text></> : <><Text style={{textAlign:'center',color:colors.ink,fontSize:17,fontWeight:'700'}}>Could not open local data</Text><Text style={{textAlign:'center',color:colors.muted}}>Please try again. Your saved data has not been cleared.</Text><Button label="Try again" onPress={() => { setStatus('loading'); setAttempt(x=>x+1); }}/></>}</View>;
  return <Context.Provider value={{resetLocalState,resetVersion,updatePersonalInformation,planLeaveGuard,registerPlanLeaveGuard,form,update,save,repository,plan,setPlan,latestPlan,setLatestPlan,photoFilename,setPhotoFilename,planWarning,setPlanWarning,selectedMeal,setSelectedMeal}}>{children}</Context.Provider>;
}
export const usePlan = () => useContext(Context);
