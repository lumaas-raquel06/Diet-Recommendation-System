import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { PlanProvider, usePlan } from '../hooks/PlanContext';
import { preloadMealPhotos } from '../components/MealPhoto';
import { ThemeProvider, useTheme } from '../theme/ThemeProvider';
import { ReminderProvider } from '../hooks/ReminderContext';
function AppContent(){const {dark}=useTheme();return <><StatusBar style={dark?'light':'dark'}/><Stack screenOptions={{headerShown:false}}/></>;}
function AppTheme(){const {repository,resetVersion}=usePlan();return <ThemeProvider key={resetVersion} repository={repository}><ReminderProvider repository={repository}><AppContent/></ReminderProvider></ThemeProvider>;}
export default function RootLayout() { useEffect(()=>{preloadMealPhotos().catch(()=>{});},[]); return <PlanProvider><AppTheme/></PlanProvider>; }
