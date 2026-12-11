import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, Heading, Row, Screen, useStyles } from '../components/UI';
import { usePlan } from '../hooks/PlanContext';

export default function LatestPlan() {const styles=useStyles();
  const {latestPlan,setSelectedMeal}=usePlan();
  if(!latestPlan) return <Screen><Heading title="No plan available"/><Button label="Go back" onPress={()=>router.back()}/></Screen>;
  return <Screen>
    <Heading eyebrow="Last generated" title={latestPlan.kind==='weekly'?'Weekly meal plan':'Daily meal plan'} subtitle={`Budget: ₱${latestPlan.budget_php} · Estimated: ₱${latestPlan.estimated_cost_php}`}/>
    <View style={styles.notice}><Text style={styles.noticeText}>This earlier plan may not reflect your current allergies or preferences. Recipes and prices are unverified demonstration data; do not use for dietary decisions.</Text></View>
    {latestPlan.days.map((day,dayIndex)=><Card key={dayIndex}><Text style={styles.sectionTitle}>{latestPlan.kind==='weekly'?`Day ${dayIndex+1}`:'Meals for the day'}</Text>{day.map((meal,index)=><Row key={`${meal.id}-${index}`} mealId={meal.id} title={meal.name} description={`${meal.category} · ₱${meal.cost_per_serving_php} per serving · ${meal.minutes} min`} onPress={()=>{setSelectedMeal(meal);router.push('/meal');}}/>)}</Card>)}
    <Button label="Go back" secondary onPress={()=>router.back()}/>
  </Screen>;
}
