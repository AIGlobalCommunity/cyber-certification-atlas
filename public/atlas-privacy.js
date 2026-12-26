(() => {
 'use strict';
 // The Atlas is served as a GitHub Pages project, not the entire owner's origin.
 const roots={'https://aiglobalcommunity.github.io':'/cyber-certification-atlas/','https://cybercertatlas.com':'/','https://www.cybercertatlas.com':'/'};
 const root=roots[location.origin];
 if (window.top!==window.self || !root || !location.pathname.startsWith(root) || document.querySelector('[data-atlas-cookie="footer"]'))return;
 const policy=location.pathname===root+'cookies.html';
 const roadmap=location.pathname===root+'roadmap.html';
 const classic=(location.pathname===root||location.pathname===root+'index.html')&&location.hash&&location.hash!=='#/';
 const publicPage=roadmap||classic;
 if(!publicPage&&!policy)return;
 const endpoint='https://gjnddmurmegbklvedhnp.supabase.co/functions/v1/atlas-site-visits';
 const key='sb_publishable_Ty3Beae5ztODv0MM3Z_HDA_WEGwOyLP';
 const consentKey='cca:visit-consent:v1',dayKey='cca:visit-day:v1',maxAge=180*864e5;
 const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
 function get(k){try{return localStorage.getItem(k)}catch{return null}}
 function set(k,v){try{localStorage.setItem(k,v);return localStorage.getItem(k)===v}catch{return false}}
 function remove(k){try{localStorage.removeItem(k)}catch{}}
 function parse(v){try{return JSON.parse(v)}catch{return null}}
 let failed=false;
 function choice(){
   if(failed)return null;
   const v=parse(get(consentKey)),now=Date.now();
   if(v&&['essential','stats'].includes(v.choice)&&Number.isFinite(v.at)&&v.at<=now&&now-v.at<maxAge)return v.choice;
   remove(consentKey);remove(dayKey);return null;
 }
 function today(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
 function daily(){
   if(choice()!=='stats')return null;
   const day=today(),old=parse(get(dayKey));
   if(old?.day===day&&typeof old.visit==='string'&&uuid.test(old.visit))return old;
   remove(dayKey);
   if(!crypto.randomUUID)return null;
   const v={day,visit:crypto.randomUUID()};
   if(!set(dayKey,JSON.stringify(v)))return null;
   return parse(get(dayKey));
 }
 function node(tag,text){const n=document.createElement(tag);if(text)n.textContent=text;return n}
 function link(text,url){const a=node('a',text);a.href=url;return a}
 const css=node('link');css.rel='stylesheet';css.href=root+'atlas-privacy.css?v=1';document.head.append(css);
 const footer=node('section');footer.dataset.atlasCookie='footer';footer.lang='en';footer.setAttribute('aria-label','Visit statistics and cookie settings');
 const counts=node('p'),legal=node('p');footer.append(counts,legal);document.body.append(footer);
 legal.append(link('Cookie policy',root+'cookies.html'),' · ',link('Cookie settings',root+'cookies.html#cookie-settings'));
 let totals=null,recorded=false,panel=null,status=null;
 function renderFooter(){
   counts.hidden=!publicPage;counts.replaceChildren();
   if(!publicPage)return;
   const n=node('strong',totals?totals.views.toLocaleString('en-GB'):'—'),m=node('strong',totals?totals.uniqueVisits.toLocaleString('en-GB'):'—');
   counts.append(n,' page views · ',m,' unique visits (estimated)',node('br'),'Since launch. Opt-in only; one browser per day.');
 }
 function controls(target){
   target.replaceChildren();target.lang='en';
   const title=node('p','Privacy and cookies');title.className='atlas-cookie-title';
   const copy=node('p','Atlas works without optional analytics. We count visits only if you agree. You can change your choice at any time. ');
   copy.append(link('Learn more',root+'cookies.html'));
   const label=node('label');label.className='atlas-cookie-check';
   const tick=node('input');tick.type='checkbox';label.append(tick,'I am at least 16, or a parent/guardian deciding for my child.');
   const buttons=node('div');buttons.className='atlas-cookie-actions';
   const reject=node('button','Essential only');reject.type='button';
   const accept=node('button','Allow statistics');accept.type='button';accept.disabled=true;
   tick.addEventListener('change',()=>accept.disabled=!tick.checked);
   status=node('p');status.className='atlas-cookie-status';status.setAttribute('role','status');
   buttons.append(reject,accept);target.append(title,copy,label,buttons,status);
   reject.addEventListener('click',()=>select('essential',target));
   accept.addEventListener('click',()=>{if(tick.checked)select('stats',target)});
   renderStatus();
 }
 function renderStatus(){if(status)status.textContent=choice()==='stats'?'Statistics enabled.':choice()==='essential'?'Statistics disabled.':'Statistics are off until you choose.'}
 function select(c,target){
   if(c==='essential')remove(dayKey);
   failed=false;
   if(!set(consentKey,JSON.stringify({choice:c,at:Date.now()}))){failed=true;remove(dayKey);status.textContent='Your browser could not save the choice. Statistics remain off.';return}
   if(target===panel)panel.hidden=true;
   renderStatus();if(c==='stats')void record();
 }
 async function request(method,body){
   try{
    const options={method,headers:{apikey:key},credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(6000)};
    if(body){options.headers['Content-Type']='application/json';options.body=JSON.stringify(body)}
    const r=await fetch(endpoint,options);if(!r.ok)return;
    const d=await r.json();if(!Number.isSafeInteger(d.views)||!Number.isSafeInteger(d.uniqueVisits)||d.views<0||d.uniqueVisits<0||d.uniqueVisits>d.views)return;
    if(!totals||d.views>=totals.views){totals=d;renderFooter()}
   }catch{}
 }
 async function record(){
   if(recorded||!publicPage||document.visibilityState!=='visible'||choice()!=='stats')return;
   const v=daily();if(!v||choice()!=='stats')return;
   recorded=true;await request('POST',v);
 }
 function render(){
   const prior=choice();renderFooter();
   if(policy){const settings=document.getElementById('atlas-cookie-settings');if(settings)controls(settings);return}
   if(!publicPage)return;
   if(!panel){panel=node('aside');panel.dataset.atlasCookie='panel';panel.setAttribute('aria-label','Cookie consent');document.body.append(panel)}
   controls(panel);panel.hidden=!!prior;
 }
 render();
 // The read-only aggregate is visible without opt-in. It never adds a visit.
 if(publicPage){void request('GET');void record()}
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){const current=choice();if(panel&&!current)panel.hidden=false;void record()}});
 window.addEventListener('storage',e=>{if(e.key===consentKey||e.key===null){if(choice()!=='stats')remove(dayKey);render();void record()}});
})();