async function linkEmailRoute(request,env,url){
 if(env.AUTH_LINKING_ENABLED!=="true"||!env.DB||url.origin!==authOrigin)return json({error:"Linking unavailable."},503);
 if(request.method!=="POST"||request.headers.get("Origin")!==authOrigin)return json({error:"Invalid request."},403);
 const db=env.DB,now=Date.now(),session=authCookie(request,"__Host-ff_session");
 if(!validToken(session))return json({error:"Sign in first."},401);
 const sessionHash=await tokenHash(session),owner=await independentIdentity(request,env,url);
 if(!owner)return json({error:"Sign in first."},401);
 
 if(request.headers.get("Content-Type")?.split(";")[0]!=="application/json")return json({error:"Expected JSON."},415);
 const reader=request.body?.getReader();if(!reader)return json({error:"Invalid request."},400);
 let bytes=0,raw="";const decoder=new TextDecoder();
 try{for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>4096){await reader.cancel();return json({error:"Request too large."},413);}raw+=decoder.decode(value,{stream:true});}raw+=decoder.decode();}finally{reader.releaseLock();}
 let body;try{body=JSON.parse(raw);}catch{return json({error:"Invalid request."},400);}
 if(!body||typeof body!=="object")return json({error:"Invalid request."},400);
 const action=url.pathname.split("/").pop();
 const bucket=action==="challenge"?"challenge":action==="status"?"status":"link";
 if(!await emailRate(db,bucket+":"+sessionHash,bucket==="challenge"?8:bucket==="status"?30:12,now))return json({error:"Try again later."},429);
 if(action==="start"){
  if(!["github","google","email"].includes(body.provider))return json({error:"Invalid provider."},400);
  await db.batch([db.prepare("DELETE FROM auth_link_challenges WHERE expires<=?").bind(now),db.prepare("DELETE FROM auth_link_oauth_states WHERE expires<=?").bind(now),db.prepare("DELETE FROM auth_link_intents WHERE expires<=?").bind(now)]);
  const token=randomToken();
  await db.prepare("INSERT INTO auth_link_intents(token_hash,session_hash,canonical_user_id,candidate_provider,expires) VALUES(?,?,?,?,?)").bind(await tokenHash(token),sessionHash,owner,body.provider,now+600000).run();
  return json({token});
 }
 if(!validToken(body.token))return json({error:"Invalid intent."},400);
 const hash=await tokenHash(body.token);
 const intent=await db.prepare("SELECT * FROM auth_link_intents WHERE token_hash=? AND session_hash=? AND canonical_user_id=? AND expires>?").bind(hash,sessionHash,owner,now).first();
 if(!intent)return json({error:"Expired intent."},400);
 if(action==="oauth-proof"){
  const {provider,stage}=body;
  if(!["github","google"].includes(provider)||!["owner","candidate"].includes(stage))return json({error:"Invalid proof."},400);
  if(stage==="candidate"&&(!intent.current_proven||intent.candidate_provider!==provider||intent.candidate_subject))return json({error:"Candidate not eligible."},409);
  const google=provider==="google";
  if(!(google?googleEnabled(env,url):authEnabled(env,url)))return json({error:"Provider unavailable."},503);
  const state=randomToken(),verifier=randomToken(),stateHash=await tokenHash(google?"google:"+state:state);
  const challenge=btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(verifier))))).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"");
  await db.batch([db.prepare("INSERT INTO oauth_states(state_hash,verifier,expires) VALUES(?,?,?)").bind(stateHash,"link:"+verifier,intent.expires),db.prepare("INSERT INTO auth_link_oauth_states(state_hash,intent_hash,session_hash,provider,stage,expires) VALUES(?,?,?,?,?,?)").bind(stateHash,hash,sessionHash,provider,stage,intent.expires)]);
  const target=new URL(google?"https://accounts.google.com/o/oauth2/v2/auth":"https://github.com/login/oauth/authorize");
  target.search=new URLSearchParams({client_id:google?env.GOOGLE_CLIENT_ID:env.GITHUB_CLIENT_ID,redirect_uri:authOrigin+(google?"/api/auth/google/callback":"/api/auth/callback"),state,code_challenge:challenge,code_challenge_method:"S256",...(google?{response_type:"code",scope:"openid email",prompt:"select_account"}:{prompt:"select_account",scope:"user:email"})}).toString();
  return new Response(JSON.stringify({url:target.href}),{headers:{...apiHeaders,"Content-Type":"application/json","Set-Cookie":cookie(google?"__Host-ff_google_state":"__Host-ff_state",state,600)}});
 }
 if(action==="cancel"){await db.batch([db.prepare("DELETE FROM auth_link_challenges WHERE intent_hash=? AND session_hash=?").bind(hash,sessionHash),db.prepare("DELETE FROM oauth_states WHERE state_hash IN (SELECT state_hash FROM auth_link_oauth_states WHERE intent_hash=? AND session_hash=?)").bind(hash,sessionHash),db.prepare("DELETE FROM auth_link_oauth_states WHERE intent_hash=? AND session_hash=?").bind(hash,sessionHash),db.prepare("DELETE FROM auth_link_intents WHERE token_hash=? AND session_hash=?").bind(hash,sessionHash)]);return json({ok:true});}
 if(action==="challenge"){
  if(!validToken(body.code)||typeof body.code!=="string")return json({error:"Invalid code."},400);
  const proof=await db.prepare("DELETE FROM auth_link_challenges WHERE token_hash=? AND intent_hash=? AND session_hash=? AND expires>? RETURNING *").bind(await tokenHash(body.code),hash,sessionHash,now).first();
  if(!proof)return json({error:"Invalid or expired code."},400);
  const canonical=await canonicalIdentity(db,proof.provider,proof.subject);
  let updated;
  if(proof.stage==="owner"&&canonical===owner)updated=await db.prepare("UPDATE auth_link_intents SET current_proven=1 WHERE token_hash=? AND session_hash=? AND expires>?").bind(hash,sessionHash,now).run();
  else if(proof.stage==="candidate"&&intent.current_proven&&intent.candidate_provider===proof.provider&&canonical===nativeIdentity(proof.provider,proof.subject)&&canonical!==owner)updated=await db.prepare("UPDATE auth_link_intents SET candidate_subject=? WHERE token_hash=? AND session_hash=? AND expires>? AND candidate_subject IS NULL").bind(proof.subject,hash,sessionHash,now).run();
  else return json({error:"Proof no longer eligible."},409);
  if(updated.meta.changes!==1)return json({error:"Proof expired or already completed."},409);
  return json({ok:true});
 }
 if(action==="status")return json({ownerProven:Boolean(intent.current_proven),candidateProven:Boolean(intent.candidate_subject)});
 if(action==="confirm")return await finalizeIdentityLink(db,hash,sessionHash,now)?json({ok:true}):json({error:"Link rejected or proofs incomplete."},409);
 if(action!=="email-proof"||!["owner","candidate"].includes(body.stage))return json({error:"Invalid action."},400);
 const email=normalizeEmail(body.email);
 if(!email)return json({error:"Invalid credentials."},401);
 if(!await emailRate(db,"link-email:"+await tokenHash(email),8,now)||!await emailRate(db,"link-ip:"+await tokenHash(request.headers.get("CF-Connecting-IP")||"unknown"),30,now))return json({error:"Try again later."},429);
 const record=await db.prepare("SELECT * FROM email_credentials WHERE email=? AND verified=1").bind(email).first();
 const dummy={salt:"00000000000000000000000000000000",password_hash:"pbkdf2-sha256:600000:"+"0".repeat(64)};
 const correct=await verifyPassword(body.password,record||dummy);
 if(!correct||!record)return json({error:"Invalid credentials."},401);
 const subject=record.user_id.slice(6),canonical=await canonicalIdentity(db,"email",subject);
 if(body.stage==="owner"){
  if(canonical!==owner)return json({error:"Wrong account."},403);
  await db.prepare("UPDATE auth_link_intents SET current_proven=1 WHERE token_hash=? AND session_hash=?").bind(hash,sessionHash).run();
 }else{
  if(intent.candidate_provider!=="email"||!intent.current_proven||canonical!==record.user_id||canonical===owner)return json({error:"Candidate not eligible."},409);
  await db.prepare("UPDATE auth_link_intents SET candidate_subject=? WHERE token_hash=? AND session_hash=? AND candidate_subject IS NULL").bind(subject,hash,sessionHash).run();
 }
 return json({ok:true});
}
