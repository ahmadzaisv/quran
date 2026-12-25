// Only in the phone app from a store (Capacitor): the lock screen on Android, reminders for prayer, and sharing a picture. In a browser none of this runs.
'use strict';
const CAP=window.Capacitor?.isNativePlatform?.()?window.Capacitor:null,plug=n=>CAP?.Plugins?.[n],DROID=CAP?.getPlatform?.()==='android';
// ---- Android's web view has no lock screen buttons of its own
let art_='';
function nativeLock(title,artist){
  const m=DROID&&plug('MediaSession');if(!m)return;const q=p=>p?.catch?.(()=>{});
  q(m.setMetadata({title,artist,album:L('قرآن کریم'),artwork:art_?[{src:art_,sizes:'192x192',type:'image/png'}]:[]}));q(m.setPlaybackState({playbackState:P.on?'playing':P.i>=0?'paused':'none'}));
}
if(DROID){
  fetch('icons/192.png').then(r=>r.blob()).then(b=>{const f=new FileReader;f.onload=()=>art_=f.result;f.readAsDataURL(b)}).catch(()=>{});
  for(const[action,f]of[['play',()=>resume()],['pause',()=>pause()],['nexttrack',()=>hop(1)],['previoustrack',()=>hop(-1)],['stop',()=>halt()]])try{plug('MediaSession')?.setActionHandler({action},f)}catch(e){}
}
// ---- reminders for the five prayers, set a week ahead each time the app is opened
async function bells(ask){
  const N=plug('LocalNotifications');if(!N)return false;
  try{
    const old=(await N.getPending()).notifications.filter(n=>n.id>=1000&&n.id<1100);if(old.length)await N.cancel({notifications:old.map(n=>({id:n.id}))});
    const p=place();if(!S.bell||!p)return false;
    let ok=(await N.checkPermissions()).display;if(ok!=='granted'&&ask)ok=(await N.requestPermissions()).display;if(ok!=='granted')return false;
    const A=await adhanReady(),l=[];for(let d=0;d<7;d++){const t=timesOn(A,p,d);PRAY.forEach(([k,n],i)=>{if(k!=='sunrise'&&t[k]>Date.now()+3e4)l.push({id:1000+d*10+i,title:`د ${n} لمونځ`,body:`${hm(t[k],p)}، ${p.name}`,schedule:{at:t[k],allowWhileIdle:true}})})}
    await N.schedule({notifications:l});return true;
  }catch(e){return false}
}
const bellRow=()=>plug('LocalNotifications')?el('div',{className:'card slim'},toggle('د لمانځه خبرتیا','د هر لمانځه په وخت کې. کېدای شي موبایل یې څو دقیقې وځنډوي.',!!S.bell,async v=>{S.bell=v;keep();if(await bells(true)!==v&&v){S.bell=false;keep();says('خبرتیا ته اجازه ورنه کړل شوه. د موبایل په تنظیماتو کې یې ورکړئ.',5000);topicAgain()}})):null;
// ---- a picture out to other apps
async function nativeShare(cv,name,text){
  const F=plug('Filesystem'),H=plug('Share');if(!DROID||!F||!H)return false;
  try{const{uri}=await F.writeFile({path:name,data:cv.toDataURL('image/png').split(',')[1],directory:'CACHE'});await H.share({files:[uri],text}).catch(()=>{});return true}catch(e){return false}
}
