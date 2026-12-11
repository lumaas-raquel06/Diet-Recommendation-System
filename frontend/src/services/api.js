import { validateProfile } from '../database/repository';

const configuredBase = process.env.EXPO_PUBLIC_API_BASE_URL;
export function noMatchingPlanMessage(isAlternative = false) {
  const heading = isAlternative
    ? 'No different meal plan was found for these settings. Your current plan is still available.'
    : 'No meal plan was found for these settings.';
  return `${heading}\n\nPossible reasons include the budget, number of servings, food groups, cooking time, or limited recipes that match your allergies. We cannot tell which setting caused this.\n\nTry increasing the budget, allowing more cooking time, or choosing fewer food group preferences. Keep your allergies accurate.`;
}
export function optionsFromProfile(form) {
  validateProfile(form);
  if (form.otherAllergy.trim()) throw new Error('This allergy is not supported by the demonstration database. A plan cannot be generated for it.');
  return {budget:Number(form.budget),servings:Number(form.servings),allergies:form.allergies,cuisine:form.cuisine,groups:form.groups,max_minutes:form.maxMinutes?Number(form.maxMinutes):'any'};
}
export async function requestApi(path, body) {
  if (!configuredBase || !/^https?:\/\//i.test(configuredBase)) throw new Error('The API address is not configured. Set EXPO_PUBLIC_API_BASE_URL and restart Expo.');
  const controller = new AbortController(); const timer = setTimeout(()=>controller.abort(),15000);
  try {
    const response=await fetch(`${configuredBase.replace(/\/$/,'')}${path}`,{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:undefined,body:body?JSON.stringify(body):undefined,signal:controller.signal});
    let data; try { data=await response.json(); } catch { throw new Error('The server returned an invalid response.'); }
    if (!response.ok) throw new Error(data?.error?.message || `Server error (${response.status}).`);
    return data;
  } catch (error) {
    if(error.name==='AbortError') throw new Error('The server took too long to respond. Please try again.');
    if(error instanceof TypeError) throw new Error('Cannot reach the meal server. Check the server, API address, Wi-Fi and firewall.');
    throw error;
  } finally { clearTimeout(timer); }
}
export const generatePlan = (form,offset=0,previousPlan=null) => { const options=optionsFromProfile(form); const previousIds=previousPlan?.kind==='daily' && form.period==='daily' ? previousPlan.days?.[0]?.map(meal=>meal.id) : null; const previous=previousIds?.length===4?{previous_ids:previousIds}:{}; return offset ? requestApi('/api/plans/alternative',{...options,kind:form.period,offset,...previous}) : requestApi(`/api/plans/${form.period}`,{...options,...previous}); };
export const getMeals = () => requestApi('/api/meals');
export const getGrocery = (plan) => requestApi('/api/grocery',{meal_ids:plan.days.flat().map(meal=>meal.id),servings:plan.servings});
