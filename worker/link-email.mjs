// Email-to-email linking is deliberately unavailable: one email credential per canonical account.
// OAuth ownership proof requires a separate provider callback flow.
async function linkEmailRoute(request,env,url){
 if(env.AUTH_LINKING_ENABLED!=="true"||!env.DB||url.origin!==authOrigin)return json({error:"Linking unavailable."},503);
 if(request.method!=="POST"||request.headers.get("Origin")!==authOrigin)return json({error:"Invalid request."},403);
 const db=env.DB,now=Date.now(),session=authCookie(request,"__Host-ff_session");
 if(!validToken(session))return json({error:"Sign in first."},401);
 const sessionHash=await tokenHash(session);
 const owner=await independentIdentity(request,env,url);
 if(!owner)return json({error:"Sign in first."},401);
 // Fail closed until fresh OAuth proof has been implemented.
 return json({error:"Fresh provider verification is required before linking."},409);
}
