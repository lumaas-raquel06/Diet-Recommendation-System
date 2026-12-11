import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import { colors, darkColors } from './index';

const ThemeContext=createContext(null);
export function ThemeProvider({children,repository}){
  const system=useColorScheme();const [mode,setMode]=useState('system');const [loading,setLoading]=useState(true);
  useEffect(()=>{let active=true;repository.getAppearance().then(value=>{if(active)setMode(value);}).catch(()=>{}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[repository]);
  const dark=mode==='dark'||(mode==='system'&&system==='dark');
  async function changeMode(value){await repository.setAppearance(value);setMode(value);}
  return <ThemeContext.Provider value={{colors:dark?darkColors:colors,mode,dark,loading,changeMode}}>{children}</ThemeContext.Provider>;
}
export const useTheme=()=>useContext(ThemeContext)||{colors,mode:'system',dark:false,loading:false};
