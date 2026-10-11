export const order=['reference','candidate'];
export const validCampaign=(name,authorization)=>/^native-v[1-9]\d*-prefilter-profile$/.test(name??'')&&authorization==='--authorized-prefilter-profile-comparison';
export function sameEntry(a,b){
  if(!a||!b||JSON.stringify(a.profile)!==JSON.stringify(b.profile)||
    JSON.stringify(a.phases)!==JSON.stringify(b.phases)||JSON.stringify(a.activeKeys)!==JSON.stringify(b.activeKeys))return false;
  return ['camera','target'].every(k=>a[k]?.length===3&&b[k]?.length===3&&a[k].every((n,i)=>
    Number.isFinite(n)&&Number.isFinite(b[k][i])&&Math.abs(n-b[k][i])<=0.001));
}
