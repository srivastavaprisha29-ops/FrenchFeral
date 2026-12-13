async function emailRate(db,bucket,limit,now){
 const row=await db.prepare("INSERT INTO auth_rate_limits(bucket,attempts,expires) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=CASE WHEN expires<=? THEN 1 ELSE attempts+1 END,expires=CASE WHEN expires<=? THEN excluded.expires ELSE expires END RETURNING attempts").bind(bucket,now+900000,now,now).first();
 return row.attempts<=limit;
}
async function emailDelivery(env,email,purpose,token){
 const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+env.RESEND_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({from:env.AUTH_FROM_EMAIL,to:[email],subject:purpose==="verify"?"Verify your FrenchFeral account":"Reset your FrenchFeral password",text:"Your one-time "+purpose+" code is: "+token+"\nExpires in 30 minutes. Ignore if you did not request it."})});
 if(!response.ok)throw Error("Email delivery unavailable");
}
async function emailIssue(env,email,purpose,now){
 const token=randomToken();
 await env.DB.prepare("INSERT INTO email_auth_tokens(token_hash,email,purpose,expires) VALUES(?,?,?,?)").bind(await tokenHash(token),email,purpose,now+1800000).run();
 await emailDelivery(env,email,purpose,token);
}
async function emailAuthRoute(request,env,url){
 if(url.origin!==authOrigin||!env.DB||!env.RESEND_API_KEY||!env.AUTH_FROM_EMAIL)return json({error:"Email authentication unavailable."},503);
 if(request.method!=="POST")return json({error:"Method not allowed."},405);
 if(request.headers.get("Origin")!==authOrigin)return json({error:"Invalid origin."},403);
 if(request.headers.get("Content-Type")?.split(";")[0]!=="application/json")return json({error:"Expected JSON."},415);
 const reader=request.body?.getReader();let bytes=0,parts=[];
 if(!reader)return json({error:"Invalid request."},400);
 try{for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>4096){await reader.cancel();return json({error:"Request too large."},413);}parts.push(value);}}finally{reader.releaseLock();}
 let body;try{const data=new Uint8Array(bytes);let offset=0;for(const part of parts){data.set(part,offset);offset+=part.length;}body=JSON.parse(new TextDecoder().decode(data));}catch{return json({error:"Invalid JSON."},400);}
 const email=normalizeEmail(body?.email),action=url.pathname.split("/").pop(),db=env.DB,now=Date.now();
 if(!email||!["register","login","verify","forgot","reset"].includes(action))return json({error:"Invalid request."},400);
 const ip=request.headers.get("CF-Connecting-IP")||"unknown";
 if(!await emailRate(db,"ip:"+await tokenHash(ip),30,now)||!await emailRate(db,"email:"+await tokenHash(email),8,now))return json({error:"Try again later."},429);
 const record=await db.prepare("SELECT * FROM email_credentials WHERE email=?").bind(email).first();
 const accepted=()=>json({ok:true,message:"If eligible, check your email."});
 if(action==="register"){
  if(!validPassword(body.password))return json({error:"Password must contain at least 15 characters and at most 256 UTF-8 bytes."},400);
  if(!record){const credentials=await hashPassword(body.password);const inserted=await db.prepare("INSERT OR IGNORE INTO email_credentials(email,user_id,password_hash,salt,verified) VALUES(?,?,?,?,0)").bind(email,"email:"+crypto.randomUUID(),credentials.password_hash,credentials.salt).run();if(inserted.meta.changes===1)await emailIssue(env,email,"verify",now);}
  return accepted();
 }
 if(action==="forgot"){if(record)await emailIssue(env,email,record.verified?"reset":"verify",now);return accepted();}
 if(action==="verify"||action==="reset"){
  if(!validToken(body.token)||!record||!validPassword(body.password)||(action==="verify"&&record.verified)||(action==="reset"&&!record.verified))return json({error:"Invalid or expired code."},400);
  const credentials=action==="reset"?await hashPassword(body.password):null;
  const token=await db.prepare("DELETE FROM email_auth_tokens WHERE token_hash=? AND email=? AND purpose=? AND expires>? RETURNING email").bind(await tokenHash(body.token),email,action,now).first();
  if(!token)return json({error:"Invalid or expired code."},400);
  if(action==="verify"){
   if(!validPassword(body.password))return json({error:"Choose a password and request a new verification code."},400);
   const fresh=await hashPassword(body.password);
   await db.batch([db.prepare("UPDATE email_credentials SET verified=1,password_hash=?,salt=? WHERE email=? AND verified=0").bind(fresh.password_hash,fresh.salt,email),db.prepare("DELETE FROM email_auth_tokens WHERE email=? AND purpose=\'verify\'").bind(email)]);
  }
  else await db.batch([db.prepare("UPDATE email_credentials SET password_hash=?,salt=? WHERE email=?").bind(credentials.password_hash,credentials.salt,email),db.prepare("DELETE FROM auth_sessions WHERE user_id=? OR user_id=?").bind(record.user_id,(env.AUTH_IDENTITY_SCHEMA_READY==="true"||env.AUTH_LINKING_ENABLED==="true")?await canonicalIdentity(db,"email",record.user_id.slice(6)):record.user_id),db.prepare("DELETE FROM email_auth_tokens WHERE email=?").bind(email)]);
  return json({ok:true});
 }
 const dummy={salt:"00000000000000000000000000000000",password_hash:"pbkdf2-sha256:600000:"+"0".repeat(64)};
 const correct=await verifyPassword(body.password,record||dummy);
 if(!correct||!record?.verified)return json({error:"Invalid credentials or unverified email."},401);
 const userId=(env.AUTH_IDENTITY_SCHEMA_READY==="true"||env.AUTH_LINKING_ENABLED==="true")?await canonicalIdentity(db,"email",record.user_id.slice(6)):record.user_id;
 const token=randomToken(),old=authCookie(request,"__Host-ff_session");
 if(validToken(old))await db.prepare("DELETE FROM auth_sessions WHERE token_hash=?").bind(await tokenHash(old)).run();
 await db.prepare("INSERT INTO auth_sessions(token_hash,user_id,expires) VALUES(?,?,?)").bind(await tokenHash(token),userId,now+604800000).run();
 return new Response(JSON.stringify({ok:true}),{headers:{...apiHeaders,"Content-Type":"application/json","Set-Cookie":cookie("__Host-ff_session",token,604800)}});
}
