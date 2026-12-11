import React, { useEffect, useState } from 'react';
import { Image, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Asset } from 'expo-asset';
import { useTheme } from '../theme/ThemeProvider';

// Each position maps to a bundled illustration (original atlas or per-meal photo).
// Related meal records share an image; it does not establish ingredients or allergens.
const indices = {
  ds083:61,ds128:62,
  b01:0,b02:0,b03:1,b04:2,b05:3,b06:4,b07:5,b08:5,b09:6,b10:7,b11:8,b12:3,b13:0,b14:9,b15:10,
  l01:11,l02:11,l03:7,l04:12,l05:13,l06:14,l07:5,l08:10,l09:15,l10:16,l11:0,l12:14,l13:9,l14:17,l15:18,
  d01:13,d02:11,d03:7,d04:12,d05:14,d06:15,d07:5,d08:17,d09:10,d10:18,d11:9,d12:16,d13:0,d14:14,d15:8,
  s01:19,s02:20,s03:21,s04:22,s05:23,s06:3,s07:24,s08:22,s09:20,s10:19,s11:21,s12:22,s13:23,s14:24,s15:22,
  b16:25,b17:26,b18:27,b19:28,b20:29,b21:30,b22:31,l16:32,l17:33,l18:34,l19:35,l20:36,l21:37,l22:38,d16:39,d17:40,d18:41,d19:42,d20:43,d21:44,d22:45,s16:46,s17:47,s18:48,s19:49,s20:50,s21:51,s22:52,
  ds046:53,ds079:54,ds082:55,ds095:56,ds101:57,ds125:58,ds129:59,ds133:60,
  ds001:71,ds002:71,ds003:68,ds004:71,ds005:71,ds006:63,ds007:64,ds008:63,ds009:64,ds010:67,ds011:63,ds012:68,ds013:64,ds014:70,ds015:66,ds016:64,ds017:66,ds018:68,ds019:63,ds020:66,ds021:70,ds022:68,ds023:63,ds024:63,ds025:63,ds026:72,ds027:63,ds028:69,ds029:67,ds030:73,ds031:65,ds032:67,ds033:63,ds034:63,ds035:74,ds036:66,ds037:63,ds038:63,ds039:70,ds040:68,ds041:66,ds042:74,ds043:65,ds044:68,ds045:74,ds047:70,ds048:68,ds049:74,ds050:73,ds051:71,ds052:71,ds053:70,
};
const photos = [
  require('../../assets/meal-photos/meal-00.png'),require('../../assets/meal-photos/meal-01.png'),require('../../assets/meal-photos/meal-02.png'),require('../../assets/meal-photos/meal-03.png'),require('../../assets/meal-photos/meal-04.png'),
  require('../../assets/meal-photos/meal-05.png'),require('../../assets/meal-photos/meal-06.png'),require('../../assets/meal-photos/meal-07.png'),require('../../assets/meal-photos/meal-08.png'),require('../../assets/meal-photos/meal-09.png'),
  require('../../assets/meal-photos/meal-10.png'),require('../../assets/meal-photos/meal-11.png'),require('../../assets/meal-photos/meal-12.png'),require('../../assets/meal-photos/meal-13.png'),require('../../assets/meal-photos/meal-14.png'),
  require('../../assets/meal-photos/meal-15.png'),require('../../assets/meal-photos/meal-16.png'),require('../../assets/meal-photos/meal-17.png'),require('../../assets/meal-photos/meal-18.png'),require('../../assets/meal-photos/meal-19.png'),
  require('../../assets/meal-photos/meal-20.png'),require('../../assets/meal-photos/meal-21.png'),require('../../assets/meal-photos/meal-22.png'),require('../../assets/meal-photos/meal-23.png'),require('../../assets/meal-photos/meal-24.png'),
  require('../../assets/meal-photos/b16.jpg'),
  require('../../assets/meal-photos/b17.jpg'),
  require('../../assets/meal-photos/b18.jpg'),
  require('../../assets/meal-photos/b19.jpg'),
  require('../../assets/meal-photos/b20.jpg'),
  require('../../assets/meal-photos/b21.jpg'),
  require('../../assets/meal-photos/b22.jpg'),
  require('../../assets/meal-photos/l16.jpg'),
  require('../../assets/meal-photos/l17.jpg'),
  require('../../assets/meal-photos/l18.jpg'),
  require('../../assets/meal-photos/l19.jpg'),
  require('../../assets/meal-photos/l20.jpg'),
  require('../../assets/meal-photos/l21.jpg'),
  require('../../assets/meal-photos/l22.jpg'),
  require('../../assets/meal-photos/d16.jpg'),
  require('../../assets/meal-photos/d17.jpg'),
  require('../../assets/meal-photos/d18.jpg'),
  require('../../assets/meal-photos/d19.jpg'),
  require('../../assets/meal-photos/d20.jpg'),
  require('../../assets/meal-photos/d21.jpg'),
  require('../../assets/meal-photos/d22.jpg'),
  require('../../assets/meal-photos/s16.jpg'),
  require('../../assets/meal-photos/s17.jpg'),
  require('../../assets/meal-photos/s18.jpg'),
  require('../../assets/meal-photos/s19.jpg'),
  require('../../assets/meal-photos/s20.jpg'),
  require('../../assets/meal-photos/s21.jpg'),
  require('../../assets/meal-photos/s22.jpg'),
  require('../../assets/meal-photos/ds046.jpg'),
  require('../../assets/meal-photos/ds079.jpg'),
  require('../../assets/meal-photos/ds082.jpg'),
  require('../../assets/meal-photos/ds095.jpg'),
  require('../../assets/meal-photos/ds101.jpg'),
  require('../../assets/meal-photos/ds125.jpg'),
  require('../../assets/meal-photos/ds129.jpg'),
  require('../../assets/meal-photos/ds133.jpg'),
  require('../../assets/meal-photos/ds083.jpg'),
  require('../../assets/meal-photos/ds128.jpg'),
  require('../../assets/meal-photos/family-shrimp.jpg'),
  require('../../assets/meal-photos/family-beef.jpg'),
  require('../../assets/meal-photos/family-pork.jpg'),
  require('../../assets/meal-photos/family-pork_veg.jpg'),
  require('../../assets/meal-photos/family-mussels.jpg'),
  require('../../assets/meal-photos/family-fish.jpg'),
  require('../../assets/meal-photos/family-squid.jpg'),
  require('../../assets/meal-photos/family-chicken.jpg'),
  require('../../assets/meal-photos/family-egg_veg.jpg'),
  require('../../assets/meal-photos/family-tofu_veg.jpg'),
  require('../../assets/meal-photos/family-noodles.jpg'),
  require('../../assets/meal-photos/family-corned_beef.jpg'),
];
let preloadPromise;
let photosLoaded=false;
export function preloadMealPhotos() {
  if (!preloadPromise) preloadPromise=Asset.loadAsync(photos).then(()=>{photosLoaded=true;}).catch(error=>{preloadPromise=null;throw error;});
  return preloadPromise;
}
export function MealPhoto({mealId,size=48}) {
  const {colors}=useTheme();
  const index=indices[mealId];
  const [,refresh]=useState(0);
  useEffect(()=>{let active=true;if(!photosLoaded) preloadMealPhotos().then(()=>{if(active)refresh(n=>n+1);}).catch(()=>{});return()=>{active=false;};},[]);
  const source=index===undefined?null:photos[index];
  const localUri=source ? Asset.fromModule(source).localUri : null;
  return <View accessible={false} style={{width:size,height:size,borderRadius:Math.min(12,size/5),overflow:'hidden',backgroundColor:colors.soft,alignItems:'center',justifyContent:'center'}}>
    {source===null ? <MaterialCommunityIcons name="food-outline" size={Math.min(26,size/2)} color={colors.green}/> : <Image source={localUri?{uri:localUri}:source} resizeMode="cover" style={{width:size,height:size}}/>}
  </View>;
}
