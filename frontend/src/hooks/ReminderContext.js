import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { applyReminders } from '../services/reminders';
import { normalizeReminders } from '../services/reminderRules';

const Context=createContext(null);
export function ReminderProvider({repository,children}){
  const [settings,setSettings]=useState(()=>normalizeReminders(null));const [loading,setLoading]=useState(true);const [loadError,setLoadError]=useState(false);const [busy,setBusy]=useState(false);const lock=useRef(false);const savedNotice=useRef(false);
  useEffect(()=>{let active=true;repository.getReminderSettings().then(value=>{if(active)setSettings(normalizeReminders(value));}).catch(()=>{if(active)setLoadError(true);}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[repository]);
  async function update(value){if(lock.current||loading||loadError)throw new Error('Reminder settings are unavailable. Please try again.');lock.current=true;const next=normalizeReminders(value);setBusy(true);try{await applyReminders(next);await repository.setReminderSettings(next);setSettings(next);}catch(error){try{await applyReminders(settings);}catch{}throw error;}finally{lock.current=false;setBusy(false);}}
  const markSaved=()=>{savedNotice.current=true;};
  const consumeSavedNotice=()=>{const pending=savedNotice.current;savedNotice.current=false;return pending;};
  return <Context.Provider value={{settings,loading,loadError,busy,update,markSaved,consumeSavedNotice}}>{children}</Context.Provider>;
}
export const useReminders=()=>useContext(Context);
