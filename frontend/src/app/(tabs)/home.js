import React, { useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Card, Icon, Row, Screen } from '../../components/UI';
import { useTheme } from '../../theme/ThemeProvider';
import { usePlan } from '../../hooks/PlanContext';
import { profilePhotoUri } from '../../services/profilePhoto';

export default function Home() {
  const {colors:c}=useTheme();
  const s=makeStyles(c);
  const {form,latestPlan,setLatestPlan,setPlan,setPlanWarning,repository,setSelectedMeal,photoFilename}=usePlan();
  const [resetting,setResetting]=useState(false);
  function resetOverview(){
    Alert.alert('Reset overview?','Clear the current generated plan from Home and Meal plan? Your profile, saved plans, and history will remain.',[{text:'Cancel',style:'cancel'},{text:'Reset',onPress:async()=>{if(resetting)return;setResetting(true);try{await repository.resetLatestPlan();setLatestPlan(null);setPlan(null);setPlanWarning('');setSelectedMeal(null);}catch{Alert.alert('Could not reset overview','Please try again.');}finally{setResetting(false);}}}]);
  }
  const photoUri=profilePhotoUri(photoFilename);
  const weekly=latestPlan?.kind==='weekly';
  return <Screen>
    <View style={s.header}>
      <View style={s.logo}><Icon name="silverware-fork-knife" size={28}/><Icon name="leaf" size={17}/></View>
      <View style={s.brand}><Text style={s.brandTitle}>Diet Recommendation{'\n'}System</Text><Text style={s.tagline}>Personalized Meal Planning App</Text></View>
      <Pressable accessibilityRole="button" accessibilityLabel="Open profile" onPress={()=>router.push('/profile')} style={s.avatar}>
        {photoUri ? <Image source={{uri:photoUri}} style={s.avatarPhoto}/> : <Icon name="account-outline" size={25}/>}
      </Pressable>
    </View>
    <Text style={s.greeting}>Hello{form.name?.trim() ? `, ${form.name.trim().split(/\s+/)[0]}` : ' there'}!</Text>
    <View style={s.hero}>
      <View pointerEvents="none" style={s.heroCircle}/><View pointerEvents="none" style={s.heroWave}/>
      <View style={s.heroContent}>
        <Text style={s.heroTitle}>Plan your meals</Text>
        <Text style={s.heroText}>Meals that fit your budget.</Text>
        <Pressable accessibilityRole="button" onPress={()=>router.push('/setup')} style={s.generate}>
          <Icon name="calendar-plus" size={17} color="#205B24"/><Text style={s.generateText}>Generate plan</Text><Icon name="chevron-right" size={17} color="#205B24"/>
        </Pressable>
      </View>
      <Image accessible={false} source={require('../../../assets/welcome-food-bowl.png')} resizeMode="contain" style={s.heroPhoto}/>
    </View>
    <View style={s.sectionHead}><Text style={s.sectionTitle}>Overview</Text>{latestPlan && <Pressable accessibilityRole="button" disabled={resetting} onPress={resetOverview} style={s.viewPlan}><Text style={s.viewText}>{resetting?'Resetting...':'Reset overview'}</Text></Pressable>}</View>
    <View style={s.stats}>
      <Card style={s.stat}>
        <View pointerEvents="none" style={s.statCurve}/><View pointerEvents="none" style={s.statArt}><Icon name="sprout" size={44}/></View>
        <View style={s.statIcon}><Icon name="wallet-outline" size={22}/></View>
        <Text style={s.statLabel}>Budget</Text><Text style={s.statValue}>{latestPlan ? `₱${latestPlan.budget_php}` : '—'}</Text>
        <Text style={s.statHint}>{latestPlan ? `/ ${weekly?'week':'day'}` : 'No plan yet'}</Text>
      </Card>
      <Pressable accessibilityRole="button" accessibilityLabel={latestPlan?'View full plan':'Create a meal plan'} onPress={()=>router.push(latestPlan?'/latest-plan':'/setup')} style={s.planTouch}>
        <Card style={[s.stat,s.planCard]}>
          <View pointerEvents="none" style={s.statCurve}/><View pointerEvents="none" style={s.statArt}><Icon name="silverware-fork-knife" size={40}/></View>
          <View style={s.statIcon}><Icon name="calendar-check-outline" size={22}/></View>
          <Text style={s.statLabel}>Plan</Text><Text style={s.statValue}>{latestPlan ? (weekly?'Weekly':'Daily') : '—'}</Text>
          <Text style={s.statHint}>{latestPlan ? `Est. ₱${latestPlan.estimated_cost_php}` : 'Create a plan'}</Text>
        </Card>
      </Pressable>
    </View>
    <View style={s.sectionHead}><Text style={s.sectionTitle}>Latest meal plan</Text>{latestPlan && <Pressable accessibilityRole="button" accessibilityLabel="View full meal plan" onPress={()=>router.push('/latest-plan')} style={s.viewPlan}><Text style={s.viewText}>View plan</Text><Icon name="chevron-right" size={16}/></Pressable>}</View>
    {latestPlan ? <Card style={s.mealCard}>
      {weekly && <Text style={s.dayLabel}>Day 1</Text>}
      {(latestPlan.days[0] || []).map((meal,index)=><Row key={`${meal.id}-${index}`} mealId={meal.id} title={meal.name} description={meal.category.charAt(0).toUpperCase()+meal.category.slice(1)} onPress={()=>{setSelectedMeal(meal);router.push('/meal');}}/>)}
    </Card> : <Card style={s.empty}><Icon name="calendar-outline" size={30}/><Text style={s.emptyText}>Generate a plan to see your meals here.</Text></Card>}
  </Screen>;
}

const makeStyles=c=>StyleSheet.create({
  header:{flexDirection:'row',alignItems:'center',gap:10,marginBottom:18},
  logo:{width:47,height:47,borderRadius:13,borderWidth:1,borderColor:c.line,backgroundColor:c.soft,alignItems:'center',justifyContent:'center',flexDirection:'row',gap:0},
  brand:{flex:1},brandTitle:{fontSize:15,fontWeight:'800',lineHeight:18,color:c.ink},tagline:{fontSize:9,color:c.muted,marginTop:3},
  avatar:{width:44,height:44,borderRadius:22,borderWidth:1,borderColor:c.accent,backgroundColor:c.soft,alignItems:'center',justifyContent:'center',overflow:'hidden'},avatarPhoto:{width:'100%',height:'100%'},
  greeting:{fontSize:24,fontWeight:'800',color:c.ink,marginBottom:12},
  hero:{minHeight:142,backgroundColor:c.hero,borderRadius:14,padding:14,justifyContent:'center',overflow:'hidden',marginBottom:18},
  heroContent:{width:'62%',zIndex:1},heroTitle:{fontSize:21,lineHeight:26,fontWeight:'800',color:'#FFFFFF'},heroText:{fontSize:12,lineHeight:17,color:'#E4F0DE',marginTop:6,marginBottom:10},
  heroCircle:{position:'absolute',right:-38,top:-65,width:200,height:200,borderRadius:100,backgroundColor:'#3E8C31',opacity:0.35},heroWave:{position:'absolute',right:-45,bottom:-85,width:220,height:125,borderRadius:100,backgroundColor:'#5BA83D',opacity:0.4,transform:[{rotate:'-20deg'}]},
  heroPhoto:{position:'absolute',right:-8,bottom:2,width:'43%',height:138},
  generate:{alignSelf:'flex-start',minHeight:44,paddingHorizontal:10,borderRadius:9,backgroundColor:'#E9F6DF',flexDirection:'row',alignItems:'center',gap:5},generateText:{fontSize:12,fontWeight:'800',color:'#205B24'},
  sectionTitle:{fontSize:18,fontWeight:'800',color:c.ink,marginBottom:9},sectionHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:6},
  stats:{flexDirection:'row',gap:12,marginBottom:14},stat:{flex:1,minHeight:116,padding:12,marginBottom:0,overflow:'hidden'},planTouch:{flex:1},planCard:{height:'100%'},
  statIcon:{width:30,height:30,borderRadius:9,backgroundColor:c.soft,alignItems:'center',justifyContent:'center',marginBottom:4},statLabel:{fontSize:12,color:c.text},statValue:{fontSize:21,fontWeight:'800',color:c.ink},statHint:{fontSize:11,color:c.muted,marginTop:2},
  statCurve:{position:'absolute',right:-40,bottom:-55,width:150,height:100,borderRadius:75,backgroundColor:c.soft},statArt:{position:'absolute',right:8,bottom:10,opacity:0.25},
  viewPlan:{flexDirection:'row',alignItems:'center',minHeight:44,marginTop:-9},viewText:{fontSize:11,fontWeight:'700',color:c.accent},
  mealCard:{paddingHorizontal:11,paddingVertical:0},dayLabel:{fontSize:12,fontWeight:'700',color:c.muted,marginTop:11},
  empty:{alignItems:'center',paddingVertical:24,gap:10},emptyText:{fontSize:13,color:c.muted,textAlign:'center'},
});
