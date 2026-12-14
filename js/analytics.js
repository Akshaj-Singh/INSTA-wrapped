// Keep automatic link and form listeners off the private review and player.
// Only the fixed events below are forwarded to the empty measurement document.
const id = 'G-SPM4XZD7H8';
let frame, send;
const allowed = new Set(['story_start','slides_zip_download']);
export function track(event) {
  if (allowed.has(event)) send?.('event', event, {send_to:id});
}
export function setupAnalytics() {
  if (!['https:', 'http:'].includes(location.protocol)) return;
  const panel=document.querySelector('#analytics');
  const status=document.querySelector('#gaStatus');
  const allow=document.querySelector('#gaAllow');
  const deny=document.querySelector('#gaDeny');
  panel.hidden=false;
  allow.onclick=()=>{
    if(frame)return;
    allow.hidden=true;
    deny.textContent='Turn off';
    status.textContent='Connecting to Google Analytics…';
    const f=frame=document.createElement('iframe');
    f.hidden=true;
    f.title='Optional site analytics';
    f.referrerPolicy='no-referrer';
    document.body.append(f);
    const w=f.contentWindow;
    w.dataLayer=[];
    w.gtag=send=function gtag(){w.dataLayer.push(arguments)};
    w.gtag('js',new Date());
    w.gtag('config',id,{page_location:location.origin+location.pathname,page_referrer:'',page_title:'Midnight Wrapped',allow_google_signals:false,allow_ad_personalization_signals:false});
    const tag=w.document.createElement('script');
    tag.async=true;
    tag.referrerPolicy='no-referrer';
    tag.src='https://www.googletagmanager.com/gtag/js?id='+id;
    tag.onload=()=>{if(frame===f)status.textContent='Google Analytics enabled for this visit.'};
    tag.onerror=()=>{if(frame===f)status.textContent='Analytics unavailable. Your recap still works.'};
    w.document.head.append(tag);
  };
  deny.onclick=()=>{
    if(frame){frame.contentWindow['ga-disable-'+id]=true;frame.remove()}
    frame=send=null;
    status.textContent='Google Analytics is off.';
    allow.hidden=false;deny.hidden=true;
  };
  allow.addEventListener('click',()=>deny.hidden=false);
}
