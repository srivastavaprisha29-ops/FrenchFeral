async function linkEmailRoute(request,env,url){
 if(env.AUTH_LINKING_ENABLED!=="true"||!env.DB||url.origin!==authOrigin)return json({error:"Linking unavailable."},503);
 if(request.method!=="POST"||request.headers.get("Origin")!==authOrigin)return json({error:"Invalid request."},403);
 const db=env.DB,now=Date.now(),session=authCookie(request,"__Host-ff_session");
 if(!validToken(session))return json({error:"Sign in first."},401);
 const sessionHash=await tokenHash(session),owner=await independentIdentity(request,env,url);
 if(!owner)return json({error:"Sign in first."},401);
 if(!await emailRate(db,"link:"+sessionHash,12,now))return json({error:"Try again later."},429);
 if(request.headers.get("Content-Type")?.split(";")[0]!=="application/json")return json({error:"Expected JSON."},415);
 const reader=request.body?.getReader();if(!reader)return json({error:"Invalid request."},400);
 let bytes=0,raw="";const decoder=new TextDecoder();
 try{for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>4096){await reader.cancel();return json({error:"Request too large."},413);}raw+=decoder.decode(value,{stream:true});}raw+=decoder.decode();}finally{reader.releaseLock();}
 let body;try{body=JSON.parse(raw);}catch{return json({error:"Invalid request."},400);}
 if(!body||typeof body!=="object")return json({error:"Invalid request."},400);
 const action=url.pathname.split("/").pop();
 if(action==="start"){
  if(!["github","google","email"].includes(body.provider))return json({error:"Invalid provider."},400);
  const token=randomToken();
  await db.prepare("INSERT INTO auth_link_intents(token_hash,session_hash,canonical_user_id,candidate_provider,expires) VALUES(?,?,?,?,?)").bind(await tokenHash(token),sessionHash,owner,body.provider,now+600000).run();
  return json({token});
 }
 if(!validToken(body.token))return json({error:"Invalid intent."},400);
 const hash=await tokenHash(body.token);
 const intent=await db.prepare("SELECT * FROM auth_link_intents WHERE token_hash=? AND session_hash=? AND canonical_user_id=? AND expires>?").bind(hash,sessionHash,owner,now).first();
 if(!intent)return json({error:"Expired intent."},400);
 if(action==="status")return json({ownerProven:Boolean(intent.current_proven),candidateProven:Boolean(intent.candidate_subject)});
 if(action==="confirm")return await finalizeIdentityLink(db,hash,sessionHash,now)?json({ok:true}):json({error:"Link rejected or proofs incomplete."},409);
 if(action!=="email-proof"||!["owner","candidate"].includes(body.stage))return json({error:"Invalid action."},400);
 const email=normalizeEmail(body.email);
 if(!email)return json({error:"Invalid credentials."},401);
 const record=await db.prepare("SELECT * FROM email_credentials WHERE email=? AND verified=1").bind(email).first();
 if(!record||!await verifyPassword(body.password,record))return json({error:"Invalid credentials."},401);
 const subject=record.user_id.slice(6),canonical=await canonicalIdentity(db,"email",subject);
 if(body.stage==="owner"){
  if(canonical!==owner)return json({error:"Wrong account."},403);
  await db.prepare("UPDATE auth_link_intents SET current_proven=1 WHERE token_hash=? AND session_hash=?").bind(hash,sessionHash).run();
 }else{
  if(intent.candidate_provider!=="email"||!intent.current_proven||canonical!==record.user_id)return json({error:"Candidate not eligible."},409);
  await db.prepare("UPDATE auth_link_intents SET candidate_subject=? WHERE token_hash=? AND session_hash=? AND candidate_subject IS NULL").bind(subject,hash,sessionHash).run();
 }
 return json({ok:true});
}
