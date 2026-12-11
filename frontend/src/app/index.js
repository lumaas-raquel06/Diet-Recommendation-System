import React from 'react';
import { Image, View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Icon } from '../components/UI';
import { useTheme } from '../theme/ThemeProvider';
export default function Welcome() {const {colors:c}=useTheme();const s=makeStyles(c);
  const {width,height,fontScale}=useWindowDimensions();
  const insets=useSafeAreaInsets();
  const availableHeight=Math.max(0,height-insets.top-insets.bottom);
  const compact=availableHeight<620 || fontScale>1.2;
  const logoSize=Math.min(112,Math.max(72,availableHeight*0.15),width*0.27);
  const foodHeight=Math.min(availableHeight*0.37,width*0.68);
  return <View style={[s.page,{paddingTop:insets.top,paddingBottom:Math.max(insets.bottom,12)}]}>
    <View pointerEvents="none" style={[s.topLeaves,{top:insets.top+4}]}><View style={{transform:[{rotate:'-35deg'}]}}><Icon name="leaf" size={32} color="#8EAD74"/></View><View style={{transform:[{rotate:'10deg'}]}}><Icon name="leaf" size={40} color="#6D9959"/></View><View style={{transform:[{rotate:'35deg'}]}}><Icon name="leaf" size={34} color="#A0B986"/></View></View>
    <View style={s.intro}>
      <View style={[s.logo,{width:logoSize,height:logoSize,borderRadius:logoSize/2}]}><Icon name="silverware-fork-knife" size={logoSize*0.5} color={c.accent}/><View style={s.logoLeaf}><Icon name="leaf" size={logoSize*0.31} color={c.accent}/></View></View>
      <Text style={[s.title,{fontSize:compact?21:25,lineHeight:compact?25:30,marginTop:compact?10:16}]}>Diet Recommendation{'\n'}System</Text>
      <Text style={[s.description,{marginTop:compact?10:17}]}>Personalized, budget-friendly meal plans for a healthier you.</Text>
    </View>
    <View style={[s.foodArea,{height:foodHeight}]}>
      <View pointerEvents="none" style={s.organicShape}/><View pointerEvents="none" style={s.lowerLeaves}><View style={{transform:[{rotate:'-40deg'}]}}><Icon name="leaf" size={48} color="#89A873"/></View><View style={{transform:[{rotate:'20deg'}]}}><Icon name="leaf" size={42} color="#A4BB86"/></View></View>
      <Image source={require('../../assets/welcome-food-bowl.png')} style={{width:Math.min(width*0.94,foodHeight*1.5),height:foodHeight}} resizeMode="contain" accessibilityLabel="Bowl of grilled chicken, rice and vegetables"/>
    </View>
    <View style={s.button}><Button label="Get Started" onPress={()=>router.replace('/home')}/></View>
  </View>;
}
const makeStyles=c=>StyleSheet.create({page:{flex:1,backgroundColor:c.background,overflow:'hidden'},topLeaves:{position:'absolute',right:2,flexDirection:'row',alignItems:'center',opacity:0.9},intro:{flex:1,alignItems:'center',justifyContent:'center',paddingHorizontal:18},logo:{borderWidth:3,borderColor:c.accent,alignItems:'center',justifyContent:'center'},logoLeaf:{position:'absolute',right:-6,bottom:-5,backgroundColor:c.background,borderRadius:20},title:{fontWeight:'800',color:c.dark,textAlign:'center'},description:{fontSize:14,lineHeight:20,color:c.text,textAlign:'center',maxWidth:280},foodArea:{alignItems:'center',justifyContent:'center',position:'relative'},lowerLeaves:{position:'absolute',left:-8,top:0,opacity:0.8},organicShape:{position:'absolute',right:-50,top:'18%',width:150,height:150,borderRadius:75,backgroundColor:'#C7DA85',opacity:0.7},button:{marginHorizontal:20,marginTop:6,minHeight:50,justifyContent:'center'}});
