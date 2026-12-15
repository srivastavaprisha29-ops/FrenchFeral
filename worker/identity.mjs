export function nativeIdentity(provider,subject){
 if(!["github","google","email"].includes(provider)||typeof subject!=="string"||!subject||subject.length>255)throw Error("Invalid identity");
 return provider+":"+subject;
}
export async function canonicalIdentity(db,provider,subject){
 const native=nativeIdentity(provider,subject);
 const row=await db.prepare("SELECT user_id FROM auth_identities WHERE provider=? AND subject=?").bind(provider,subject).first();
 return row?.user_id||native;
}
// Only call after both fresh proofs have been bound to the same live session.
// A single conditional insert prevents overwriting existing identity mappings or progress.
export async function finalizeIdentityLink(db,intentHash,sessionHash,now){
 const insert=db.prepare(`INSERT INTO auth_identities(provider,subject,user_id)
 SELECT i.candidate_provider,i.candidate_subject,i.canonical_user_id FROM auth_link_intents i
 JOIN auth_sessions s ON s.token_hash=i.session_hash AND s.user_id=i.canonical_user_id
 WHERE i.token_hash=? AND i.session_hash=? AND i.expires>? AND s.expires>?
 AND i.current_proven=1 AND i.candidate_subject IS NOT NULL
 AND i.canonical_user_id<>i.candidate_provider||':'||i.candidate_subject
 AND NOT EXISTS(SELECT 1 FROM learner_progress p WHERE p.user_id=i.candidate_provider||':'||i.candidate_subject)
 AND NOT EXISTS(SELECT 1 FROM auth_identities a WHERE a.user_id=i.candidate_provider||':'||i.candidate_subject)
 ON CONFLICT(provider,subject) DO NOTHING`).bind(intentHash,sessionHash,now,now);
 const revoke=db.prepare(`DELETE FROM auth_sessions WHERE user_id=(SELECT i.candidate_provider||':'||i.candidate_subject FROM auth_link_intents i JOIN auth_identities a ON a.provider=i.candidate_provider AND a.subject=i.candidate_subject AND a.user_id=i.canonical_user_id WHERE i.token_hash=? AND i.session_hash=? AND i.expires>?)`).bind(intentHash,sessionHash,now);
 const consume=db.prepare("DELETE FROM auth_link_intents WHERE token_hash=? AND session_hash=?").bind(intentHash,sessionHash);
 const results=await db.batch([insert,revoke,consume]);
 return results[0].meta.changes===1;
}
