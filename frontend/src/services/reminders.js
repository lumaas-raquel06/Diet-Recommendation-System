import * as Notifications from 'expo-notifications';
import { reminderRequests } from './reminderRules';

const prefix='diet-reminder-';
// Include a revision and native operation in failures to distinguish stale
// bundles from permission or scheduling problems on a physical device.
async function nativeStep(operation,run){
  try{return await run();}
  catch(error){throw new Error(`[Reminders R3: ${operation}] ${error?.message || String(error)}`);}
}
const titles={breakfast:'Breakfast reminder',lunch:'Lunch reminder',dinner:'Dinner reminder',snack:'Snack reminder',plan:'Meal plan reminder',grocery:'Grocery reminder'};
const messages={breakfast:'It may be time to check your breakfast plan.',lunch:'It may be time to check your lunch plan.',dinner:'It may be time to check your dinner plan.',snack:'It may be time to check your snack plan.',plan:'Take a moment to review your meal plan.',grocery:'Take a moment to review your grocery list.'};
Notifications.setNotificationHandler({handleNotification:async()=>({shouldShowBanner:true,shouldShowList:true,shouldPlaySound:false,shouldSetBadge:false})});
export async function applyReminders(config){
  const requests=reminderRequests(config);
  // Omit channelId to use Expo's native fallback channel. No custom-channel
  // bridge call is needed, avoiding the Android null serialization failure.
  if(config.enabled){
    let permission=await nativeStep('check permission',()=>Notifications.getPermissionsAsync());if(!permission.granted&&permission.canAskAgain)permission=await nativeStep('request permission',()=>Notifications.requestPermissionsAsync());if(!permission.granted)throw new Error('[Reminders R3: permission denied] Notification permission is off. Enable notifications for Expo Go in your phone settings.');
  }
  const existing=await nativeStep('read schedules',()=>Notifications.getAllScheduledNotificationsAsync());
  for(const item of existing)if(item.identifier.startsWith(prefix))await nativeStep('cancel schedule',()=>Notifications.cancelScheduledNotificationAsync(item.identifier));
  for(const item of requests){const trigger=item.date?{type:Notifications.SchedulableTriggerInputTypes.DATE,date:item.date}:{type:Notifications.SchedulableTriggerInputTypes.DAILY,hour:item.hour,minute:item.minute};await nativeStep(`schedule ${item.name}`,()=>Notifications.scheduleNotificationAsync({identifier:`${prefix}${item.name}`,content:{title:titles[item.name],body:messages[item.name]},trigger}));}
}
