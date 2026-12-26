// Public aggregate counter. No account token, identity, raw IP or visited URL is stored.
const allowed = new Set(["https://aiglobalcommunity.github.io", "https://cybercertatlas.com", "https://www.cybercertatlas.com"]);
const publishable = "sb_publishable_Ty3Beae5ztODv0MM3Z_HDA_WEGwOyLP";
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const day = /^\d{4}-\d{2}-\d{2}$/;
function warsawDay() {
 return new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Warsaw",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
}
async function boundedBody(req:Request) {
 const reader=req.body?.getReader();
 if(!reader) throw Error("missing");
 const decoder=new TextDecoder("utf-8",{fatal:true});let s="",size=0;
 for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>256){await reader.cancel();throw Error("large")}s+=decoder.decode(value,{stream:true});}
 return JSON.parse(s+decoder.decode());
}
async function rpc(name:string,args:Record<string,unknown>) {
 const url=Deno.env.get("SUPABASE_URL"),key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!key) throw Error("configuration");
 const r=await fetch(url+"/rest/v1/rpc/"+name,{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify(args),signal:AbortSignal.timeout(6000)});
 if(!r.ok){const payload=await r.json().catch(()=>({}));if(payload.message==="visit_limit")return {limited:true};throw Error("rpc")}
 return await r.json();
}
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("Origin")||"";
 const headers={"Access-Control-Allow-Origin":allowed.has(origin)?origin:"https://aiglobalcommunity.github.io","Access-Control-Allow-Headers":"apikey, content-type","Access-Control-Allow-Methods":"GET, POST, OPTIONS","Vary":"Origin","Cache-Control":"no-store"};
 const reply=(value:unknown,status=200)=>Response.json(value,{status,headers});
 if(!allowed.has(origin))return reply({error:"origin"},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.headers.get("apikey")!==publishable)return reply({error:"key"},401);
 if(req.method==="GET"){try{return reply(await rpc("atlas_site_visit_stats",{}))}catch{return reply({error:"unavailable"},503)}}
 if(req.method!=="POST")return reply({error:"method"},405);
 if(!req.headers.get("content-type")?.startsWith("application/json"))return reply({error:"content"},415);
 let body:any;
 try{body=await boundedBody(req)}catch{return reply({error:"body"},400)}
 if(!body||typeof body!=="object"||Object.keys(body).length!==2||typeof body.day!=="string"||!day.test(body.day)||body.day!==warsawDay()||typeof body.visit!=="string"||!uuid.test(body.visit))return reply({error:"visit"},400);
 // Hash a consented, random daily identifier to one of 65536 aggregate buckets;
 // store the bucket bit, never the identifier or its full digest.
 try{
  const digest=new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(body.day+":"+body.visit.toLowerCase())));
  const result=await rpc("atlas_site_visit_record",{p_day:body.day,p_bucket:(digest[0]<<8)|digest[1]});
  return result.limited?reply({error:"limit"},429):reply(result);
 }catch{return reply({error:"unavailable"},503)}
});
