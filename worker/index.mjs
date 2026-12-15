const securityHeaders={"X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","X-Frame-Options":"DENY","Permissions-Policy":"camera=(), geolocation=(), microphone=(self)","Content-Security-Policy":"frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'self'"};
let scriptHashPromise;
async function pageSecurityHeaders(){
 const html=new TextDecoder().decode(Uint8Array.from(atob(assets["/index.html"]),c=>c.charCodeAt(0)));
 const script=html.match(/<script type="module">([\s\S]*?)<\/script>/)?.[1];
 if(script===undefined)throw Error("Missing frontend module");
 scriptHashPromise??=crypto.subtle.digest("SHA-256",new TextEncoder().encode(script.replace(/\r\n?/g,"\n"))).then(bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))));
 const hash=await scriptHashPromise;
 return {...securityHeaders,"Content-Security-Policy":securityHeaders["Content-Security-Policy"]+"; default-src 'self'; script-src 'self' 'sha256-"+hash+"'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; font-src 'self'; media-src 'self'"};
}
const apiHeaders = {...securityHeaders,"Cache-Control":"private, no-store"};
const blankRow = {revision:0,generation:"",imported_guest:false,progress:null};
const readSql = "SELECT revision,generation,imported_guest,progress FROM learner_progress WHERE user_id = ?";
const json = (body,status=200) => Response.json(body,{status,headers:apiHeaders});

function sanitizeProgress(raw){
  const count = value => Number.isSafeInteger(value) && value >= 0 ? Math.min(value,1000000000) : 0;
  const date = value => typeof value==="string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
  const total = count(raw?.total);
  const result = {version:2,total,passed:Math.min(total,count(raw?.passed)),mastery:{},items:{},daily:null,lastDay:date(raw?.lastDay)?raw.lastDay:null,streak:count(raw?.streak)};
  for(let id=0;id<30;id++){
    if([1,2].includes(raw?.mastery?.[id]))result.mastery[id]=raw.mastery[id];
    if(typeof raw?.items?.[id]?.weak==="boolean")result.items[id]={weak:raw.items[id].weak};
  }
  const daily=raw?.daily;
  if(Number.isInteger(daily?.id) && daily.id>=0 && daily.id<30 && date(daily.day)){
    result.daily={id:daily.id,day:daily.day,complete:daily.complete===true};
  }
  result.extended=cleanExtended(raw?.extended);
  return result;
}

async function readProgress(db,userId){
  const row = await db.prepare(readSql).bind(userId).first();
  return row ? {...row,imported_guest:Boolean(row.imported_guest),progress:JSON.parse(row.progress)} : blankRow;
}

async function progress(request,db,userId,url){
  if(!userId)return json({error:"Sign in to sync progress."},401);
  if(request.method==="GET")return json(await readProgress(db,userId));
  if(request.method!=="PUT" && request.method!=="DELETE")return json({error:"Method not allowed."},405);
  if(request.headers.get("Origin")!==url.origin || request.headers.get("X-Learner")!==userId){
    return json({error:"This request does not match the signed-in learner."},403);
  }
  if(request.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase()!=="application/json")return json({error:"Expected JSON."},415);
  const reader=request.body?.getReader();
  const decoder=new TextDecoder();
  let input="",size=0;
  if(reader){try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>262144){await reader.cancel();return json({error:"Progress payload is too large."},413);}input+=decoder.decode(value,{stream:true});}input+=decoder.decode();}finally{reader.releaseLock();}}
  let body;
  try{body=JSON.parse(input);}catch{return json({error:"Invalid JSON."},400);}
  if(!Number.isSafeInteger(body?.revision) || body.revision<0 || typeof body.generation!=="string")return json({error:"Invalid progress version."},400);
  const current=await readProgress(db,userId);
  const operation=body.operation;
  if(operation!==undefined && (request.method!=="PUT" || body.reset===true || typeof operation!=="string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(operation)))return json({error:"Invalid operation identifier."},400);
  if(operation && current.progress?.syncOperations?.includes(operation))return json({...current,replayed:true});
  if(body.revision!==current.revision || body.generation!==current.generation)return json({error:"Progress changed on another device."},409);
  if(request.method==="DELETE"){
    if(!current.revision)return json(blankRow);
    const deleted={revision:current.revision+1,generation:crypto.randomUUID(),imported_guest:false,progress:null};
    const deletion=await db.prepare("UPDATE learner_progress SET revision=?,generation=?,imported_guest=0,progress=? WHERE user_id=? AND revision=? AND generation=?")
      .bind(deleted.revision,deleted.generation,"null",userId,current.revision,current.generation).run();
    return deletion.meta.changes===1?json(deleted):json({error:"Progress changed on another device."},409);
  }
  const generation = !current.revision || body.reset===true ? crypto.randomUUID() : current.generation;
  const imported = current.imported_guest || body.imported_guest===true;
  const data = sanitizeProgress(body.reset===true?null:body.progress);
  if(body.reset!==true){data.syncOperations=[...(current.progress?.syncOperations||[]).filter(x=>typeof x==="string").slice(-127),...(operation?[operation]:[])];}
  const next = {revision:current.revision+1,generation,imported_guest:imported,progress:data};
  const values = [next.revision,generation,Number(imported),JSON.stringify(data)];
  const write = current.revision
    ? db.prepare("UPDATE learner_progress SET revision=?,generation=?,imported_guest=?,progress=? WHERE user_id=? AND revision=? AND generation=?").bind(...values,userId,current.revision,current.generation)
    : db.prepare("INSERT OR IGNORE INTO learner_progress(revision,generation,imported_guest,progress,user_id) VALUES(?,?,?,?,?)").bind(...values,userId);
  const result=await write.run();
  return result.meta.changes===1?json(next):json({error:"Progress changed on another device."},409);
}

const authOrigin="https://frenchferal.srivastavaprisha29.workers.dev";
const authEnabled=(env,url)=>Boolean(env.DB&&env.GITHUB_CLIENT_ID&&env.GITHUB_CLIENT_SECRET&&url.origin===authOrigin);
const googleEnabled=(env,url)=>Boolean(env.DB&&env.GOOGLE_CLIENT_ID&&env.GOOGLE_CLIENT_SECRET&&url.origin===authOrigin);
const randomToken=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,"0")).join("");
async function tokenHash(s){return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,"0")).join("");}
function authCookie(request,name){return (request.headers.get("Cookie")||"").split(";").map(x=>x.trim()).find(x=>x.startsWith(name+"="))?.slice(name.length+1)||"";}
const validToken=s=>/^[a-f0-9]{64}$/.test(s);
const cookie=(name,value,age)=>name+"="+value+"; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age="+age;
function authRedirect(location,cookies=[]){const headers=new Headers({...apiHeaders,Location:location});for(const c of cookies)headers.append("Set-Cookie",c);return new Response(null,{status:303,headers});}
async function independentIdentity(request,env,url){
 if(url.origin!==authOrigin||!env.DB)return null;
 const token=authCookie(request,"__Host-ff_session");if(!validToken(token))return null;
 const row=await env.DB.prepare("SELECT user_id FROM auth_sessions WHERE token_hash=? AND expires>?").bind(await tokenHash(token),Date.now()).first();
 return row?.user_id||null;
}
async function oauthRoute(request,env,url){
 const google=url.pathname.startsWith("/api/auth/google/");
 const logout=url.pathname==="/api/auth/logout";
 if(logout?(!env.DB||url.origin!==authOrigin):!(google?googleEnabled(env,url):authEnabled(env,url)))return json({error:"Sign-in is not configured."},503);
 const db=env.DB,now=Date.now(),callback=authOrigin+(google?"/api/auth/google/callback":"/api/auth/callback");
 const stateCookie=google?"__Host-ff_google_state":"__Host-ff_state";
 const stateKey=async state=>tokenHash(google?"google:"+state:state);
 if((url.pathname==="/api/auth/login"||url.pathname==="/api/auth/google/login")&&request.method==="GET"){
  const state=randomToken(),verifier=randomToken();
  const challenge=btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(verifier))))).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"");
  await db.prepare("DELETE FROM oauth_states WHERE expires<=?").bind(now).run();
  await db.prepare("INSERT INTO oauth_states(state_hash,verifier,expires) VALUES(?,?,?)").bind(await stateKey(state),verifier,now+600000).run();
  const target=new URL(google?"https://accounts.google.com/o/oauth2/v2/auth":"https://github.com/login/oauth/authorize");target.search=new URLSearchParams({client_id:google?env.GOOGLE_CLIENT_ID:env.GITHUB_CLIENT_ID,redirect_uri:callback,state,code_challenge:challenge,code_challenge_method:"S256",...(google?{response_type:"code",scope:"openid"}:{})}).toString();
  return authRedirect(target.href,[cookie(stateCookie,state,600)]);
 }
 if((url.pathname==="/api/auth/callback"||url.pathname==="/api/auth/google/callback")&&request.method==="GET"){
  const state=url.searchParams.get("state")||"",code=url.searchParams.get("code")||"";
  if(!validToken(state)||state!==authCookie(request,stateCookie)||!code||code.length>1024)return json({error:"Invalid authorization response."},400);
  const row=await db.prepare("DELETE FROM oauth_states WHERE state_hash=? AND expires>? RETURNING verifier").bind(await stateKey(state),now).first();
  if(!row)return json({error:"Authorization expired or already used."},400);
  const linkingProof=row.verifier.startsWith("link:");
  if(linkingProof&&env.AUTH_LINKING_ENABLED!=="true")return json({error:"Linking unavailable."},403);
  const verifier=linkingProof?row.verifier.slice(5):row.verifier;
  const exchange=google?await fetch("https://oauth2.googleapis.com/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({client_id:env.GOOGLE_CLIENT_ID,client_secret:env.GOOGLE_CLIENT_SECRET,code,redirect_uri:callback,code_verifier:verifier,grant_type:"authorization_code"})}):await fetch("https://github.com/login/oauth/access_token",{method:"POST",headers:{Accept:"application/json","Content-Type":"application/json"},body:JSON.stringify({client_id:env.GITHUB_CLIENT_ID,client_secret:env.GITHUB_CLIENT_SECRET,code,redirect_uri:callback,code_verifier:verifier})});
  const result=await exchange.json();if(!exchange.ok||typeof result.access_token!=="string")return json({error:"Sign-in failed."},502);
  const profile=await fetch(google?"https://openidconnect.googleapis.com/v1/userinfo":"https://api.github.com/user",{headers:{Authorization:"Bearer "+result.access_token,Accept:"application/vnd.github+json","User-Agent":"FrenchFeral"}});
  const user=await profile.json();if(!profile.ok||(google?typeof user.sub!=="string"||! /^[0-9]{1,255}$/.test(user.sub):!Number.isSafeInteger(user.id)||user.id<=0))return json({error:"Sign-in failed."},502);
  if(linkingProof){
   const proof=await db.prepare("DELETE FROM auth_link_oauth_states WHERE state_hash=? RETURNING *").bind(await stateKey(state)).first();
   if(!proof)return json({error:"Linking proof expired or cancelled."},403);
   {
    const session=authCookie(request,"__Host-ff_session"),provider=google?"google":"github",subject=google?user.sub:String(user.id);
    if(!validToken(session)||await tokenHash(session)!==proof.session_hash||proof.expires<=now||proof.provider!==provider)return json({error:"Invalid linking proof."},403);
    const owner=await independentIdentity(request,env,url);
    if(!owner)return json({error:"Session expired."},401);
    const intent=await db.prepare("SELECT * FROM auth_link_intents WHERE token_hash=? AND session_hash=? AND canonical_user_id=? AND expires>?").bind(proof.intent_hash,proof.session_hash,owner,now).first();
    if(!intent)return json({error:"Expired linking request."},403);
    const canonical=await canonicalIdentity(db,provider,subject);
    if(proof.stage==="owner"){
     if(canonical!==owner)return json({error:"Wrong account."},403);
    }else if(!intent.current_proven||intent.candidate_provider!==provider||canonical!==nativeIdentity(provider,subject)||canonical===owner)return json({error:"Candidate not eligible."},409);
    if(!env.RESEND_API_KEY||!env.AUTH_FROM_EMAIL)return json({error:"Ownership verification unavailable."},503);
    let email;
    if(google){if(user.email_verified===true)email=normalizeEmail(user.email);}
    else{
     const emails=await fetch("https://api.github.com/user/emails",{headers:{Authorization:"Bearer "+result.access_token,Accept:"application/vnd.github+json","User-Agent":"FrenchFeral"}});
     if(emails.ok){const list=await emails.json();if(Array.isArray(list))email=normalizeEmail(list.find(e=>e.primary===true&&e.verified===true)?.email);}
    }
    if(!email)return json({error:"Verified provider email required."},403);
    if(!await emailRate(db,"link-delivery:"+await tokenHash(email),4,now))return json({error:"Try again later."},429);
    const code=randomToken(),codeHash=await tokenHash(code);
    await db.prepare("INSERT INTO auth_link_challenges(token_hash,intent_hash,session_hash,provider,subject,stage,expires) VALUES(?,?,?,?,?,?,?)").bind(codeHash,proof.intent_hash,proof.session_hash,provider,subject,proof.stage,Math.min(intent.expires,now+300000)).run();
    try{
     const sent=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+env.RESEND_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({from:env.AUTH_FROM_EMAIL,to:[email],subject:"FrenchFeral account linking verification",text:"Your account linking code: "+code+"\nExpires within five minutes. Do not share this code. Ignore if not requested."})});
     if(!sent.ok)throw Error("Delivery failed");
    }catch{await db.prepare("DELETE FROM auth_link_challenges WHERE token_hash=?").bind(codeHash).run();return json({error:"Verification delivery failed."},502);}
    return authRedirect("/?view=account",[cookie(stateCookie,"",0)]);
   }
  }
  const token=randomToken(),old=authCookie(request,"__Host-ff_session");
  if(validToken(old))await db.prepare("DELETE FROM auth_sessions WHERE token_hash=?").bind(await tokenHash(old)).run();
  await db.prepare("DELETE FROM auth_sessions WHERE expires<=?").bind(now).run();
  await db.prepare("INSERT INTO auth_sessions(token_hash,user_id,expires) VALUES(?,?,?)").bind(await tokenHash(token),((env.AUTH_IDENTITY_SCHEMA_READY==="true"||env.AUTH_LINKING_ENABLED==="true")?await canonicalIdentity(db,google?"google":"github",google?user.sub:String(user.id)):(google?"google:"+user.sub:"github:"+user.id)),now+604800000).run();
  return authRedirect("/?view=account",[cookie(stateCookie,"",0),cookie("__Host-ff_session",token,604800)]);
 }
 if(url.pathname==="/api/auth/logout"&&request.method==="POST"){
  if(request.headers.get("Origin")!==authOrigin)return json({error:"Invalid origin."},403);
  const token=authCookie(request,"__Host-ff_session");if(validToken(token))await db.prepare("DELETE FROM auth_sessions WHERE token_hash=?").bind(await tokenHash(token)).run();
  return new Response(JSON.stringify({ok:true}),{headers:{...apiHeaders,"Content-Type":"application/json","Set-Cookie":cookie("__Host-ff_session","",0)}});
 }
 return json({error:"Not found."},404);
}

export default {
  async fetch(request,env){
    const url=new URL(request.url);
    if(url.pathname.startsWith("/api/auth/link/")){try{return await linkEmailRoute(request,env,url);}catch{return json({error:"Linking temporarily unavailable."},503);}}
 if(url.pathname.startsWith("/api/auth/email/")){try{return await emailAuthRoute(request,env,url);}catch{return json({error:"Email authentication temporarily unavailable."},503);}}
    if(url.pathname.startsWith("/api/auth/")){try{return await oauthRoute(request,env,url);}catch{return json({error:"Sign-in temporarily unavailable."},503);}}
    let identity=null;
    if(url.pathname==="/api/session"||url.pathname==="/api/progress"){
      try{identity=url.origin!==authOrigin && env.TRUST_CHATGPT_IDENTITY==="true" ? (request.headers.get("oai-authenticated-user-email") && request.headers.get("oai-authenticated-user-id")) : await independentIdentity(request,env,url);}catch{return json({error:"Session temporarily unavailable."},503);}
    }
    if(url.pathname==="/api/session")return request.method==="GET"?json({user:identity?{id:identity}:null,...(url.origin===authOrigin?{authAvailable:authEnabled(env,url),...(env.AUTH_LINKING_ENABLED==="true"&&env.DB?{linkingAvailable:true}:{}),...(googleEnabled(env,url)?{googleAvailable:true}:{}),...(env.DB&&env.RESEND_API_KEY&&env.AUTH_FROM_EMAIL?{emailAvailable:true}:{})}:{})}):json({error:"Method not allowed."},405);
    if(url.pathname==="/api/progress"){
      try{return await progress(request,env.DB,identity,url);}
      catch{return json({error:"Progress storage is temporarily unavailable."},503);}
    }
    const pathname=url.pathname==="/"?"/index.html":url.pathname;
    const entry=Object.hasOwn(assets,pathname)?assets[pathname]:null;
    if(!entry || !["GET","HEAD"].includes(request.method))return new Response("Not found",{status:404,headers:securityHeaders});
    const type=pathname.endsWith(".webp")?"image/webp":/\.m?js$/.test(pathname)?"text/javascript; charset=utf-8":"text/html; charset=utf-8";
    return new Response(request.method==="HEAD"?null:Uint8Array.from(atob(entry),character=>character.charCodeAt(0)),{
      headers:{...(pathname==="/index.html"?await pageSecurityHeaders():securityHeaders),"Content-Type":type,"Cache-Control":"public, max-age=300"}
    });
  }
};
