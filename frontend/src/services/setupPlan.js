export async function generateAndSaveProfile({form,previousPlan,generate,save}) {
  const result=await generate(form,0,previousPlan);
  if(result.status==='no_matching_plan') return result;
  if(result.status!=='ok'||!Array.isArray(result.days)) throw new Error('The server returned an invalid meal plan.');
  await save(form);
  return result;
}
