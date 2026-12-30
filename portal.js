export function portal(){
 let sdk,playing=false,paused=false,lastBreak=performance.now(),off=false
 function sync(){
  const next=!document.hidden&&!document.querySelector('dialog').open&&!paused
  if(!sdk||next===playing)return
  try{sdk.game[next?'gameplayStart':'gameplayStop']();playing=next}catch{}
 }
 const script=document.createElement('script')
 script.src='https://sdk.crazygames.com/crazygames-sdk-v3.js'
 script.async=true
 script.onload=async()=>{
  try{
   const api=window.CrazyGames.SDK
   await api.init()
   if(!['crazygames','local'].includes(api.environment))return
   sdk=api;sync()
   off=await api.ad.hasAdblock()
  }catch{}
 }
 document.head.append(script)
 document.addEventListener('visibilitychange',sync)
 function request(type,done){
  if(!sdk||paused||off||document.hidden)return false
  if(type==='midgame'&&performance.now()-lastBreak<180000)return false
  paused=true;sync()
  const dlg=document.querySelector('dialog')
  dlg.inert=true
  let ended=false
  const finish=(ok,error)=>{
   if(ended)return
   ended=true;paused=false;dlg.inert=false
   if(error?.code==='adsDisabled')off=true
   lastBreak=performance.now()
   try{done(ok)}finally{sync()}
  }
  try{sdk.ad.requestAd(type,{adStarted:()=>{},adFinished:()=>finish(true),adError:e=>finish(false,e)})}
  catch(e){finish(false,e)}
  return true
 }
 return {sync,request,get available(){return !!sdk&&!off},get paused(){return paused}}
}
