import { createCipheriv, createDecipheriv, createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";

const derive = promisify(scrypt);
const cookieName = "rulebook_session";
const sessionAge = 60 * 60 * 24 * 30;
const passwordOptions = {N:131072,r:8,p:1,maxmem:160*1024*1024};
const plainObject = value => value && typeof value==="object" && !Array.isArray(value);
const hash = value => createHash("sha256").update(value).digest("hex");

function failure(status,message) {
  return Object.assign(new Error(message),{status});
}
async function jsonBody(request,limit) {
  if(request.headers["content-type"]?.split(";")[0]!=="application/json") throw failure(415,"Send a JSON request.");
  if(Number(request.headers["content-length"])>limit) throw failure(413,"This save is too large. Export a copy to keep your work.");
  const chunks=[];
  let size=0;
  for await(const chunk of request) {
    size+=chunk.length;
    if(size>limit) throw failure(413,"This save is too large. Export a copy to keep your work.");
    chunks.push(chunk);
  }
  try {
    const body=JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if(plainObject(body)) return body;
  } catch {}
  throw failure(400,"The request could not be read.");
}
export function encrypt(record,key,accountKey) {
  const iv=randomBytes(12);
  const cipher=createCipheriv("aes-256-gcm",key,iv);
  cipher.setAAD(Buffer.from(accountKey));
  const bytes=Buffer.concat([cipher.update(JSON.stringify(record),"utf8"),cipher.final()]);
  return Buffer.concat([iv,cipher.getAuthTag(),bytes]);
}
export function decrypt(bytes,key,accountKey) {
  const cipher=createDecipheriv("aes-256-gcm",key,bytes.subarray(0,12));
  cipher.setAAD(Buffer.from(accountKey));
  cipher.setAuthTag(bytes.subarray(12,28));
  return JSON.parse(Buffer.concat([cipher.update(bytes.subarray(28)),cipher.final()]).toString("utf8"));
}
function validState(data) {
  return plainObject(data) && typeof data.name==="string" && data.name.length<=60 &&
    typeof data.stage==="string" && data.stage.length<=120 && typeof data.started==="boolean" &&
    (data.last===null || (typeof data.last==="string" && data.last.length<=120 && data.last.startsWith("#"))) &&
    [data.audit,data.chapters,data.book,data.events].every(plainObject) && Array.isArray(data.versions);
}

export function sessionToken(request) {
  const cookie=request.headers.cookie?.split(";").map(value=>value.trim()).find(value=>value.startsWith(cookieName+"="));
  return cookie ? hash(cookie.slice(cookieName.length+1)) : null;
}

export function accountRoutes(config,send) {
  const store=config.accountStore;
  const sessions=new Map();
  const locks=new Map();
  const attempts=new Map();
  const scope=config.accountOrigin ? new URL(config.accountOrigin).origin : null;
  let storeKey;
  let passwordJobs=0;

  function keyForStore() {
    storeKey ||= (async()=>{
      await mkdir(config.accountDirectory,{recursive:true,mode:0o700});
      const path=join(config.accountDirectory,"store.key");
      if(config.accountKey) {
        const key=Buffer.from(config.accountKey,"base64");
        if(key.length!==32) throw new Error("Invalid account encryption key");
        return key;
      }
      try { await writeFile(path,randomBytes(32),{flag:"wx",mode:0o600}); }
      catch(error) { if(error.code!=="EEXIST") throw error; }
      const key=await readFile(path);
      if(key.length!==32) throw new Error("Invalid account encryption key");
      return key;
    })();
    return storeKey;
  }
  const recordPath = accountKey => join(config.accountDirectory,`${accountKey}.bin`);
  async function readRecord(accountKey) {
    const key=await keyForStore();
    try { return decrypt(await readFile(recordPath(accountKey)),key,accountKey); }
    catch(error) { if(error.code==="ENOENT") return null; throw error; }
  }
  async function writeRecord(accountKey,record) {
    const key=await keyForStore();
    const target=recordPath(accountKey);
    const temporary=`${target}.${randomUUID()}.tmp`;
    try {
      await writeFile(temporary,encrypt(record,key,accountKey),{flag:"wx",mode:0o600,flush:true});
      await rename(temporary,target);
    } finally {
      await unlink(temporary).catch(error=>{if(error.code!=="ENOENT") throw error;});
    }
  }
  async function locked(accountKey,operation) {
    const previous=locks.get(accountKey) || Promise.resolve();
    const current=previous.then(operation);
    const tail=current.catch(()=>{});
    locks.set(accountKey,tail);
    try {return await current;}
    finally {if(locks.get(accountKey)===tail) locks.delete(accountKey);}
  }
  function sessionCookie(response,token,maxAge) {
    const secure=scope?.startsWith("https:") ? "; Secure" : "";
    response.setHeader("Set-Cookie",`${cookieName}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`);
  }
  const lookup=store ? key=>store.read(key) : readRecord;
  const transaction=store ? (key,work)=>store.transaction(key,work) : (key,work)=>locked(key,()=>work({
    read:()=>readRecord(key),write:record=>writeRecord(key,record),
    remove:()=>unlink(recordPath(key))
  }));
  async function issueSession(request,response,key,id) {
    const old=sessionToken(request);
    const now=Date.now();
    const token=randomBytes(32).toString("base64url");
    const entry={key,id,expires:now+sessionAge*1000};
    if(store) await store.issueSession(old,hash(token),entry);
    else {
      if(old) sessions.delete(old);
      for(const [session,previous] of sessions) if(previous.expires<=now) sessions.delete(session);
      sessions.set(hash(token),entry);
    }
    sessionCookie(response,token,sessionAge);
  }
  function view(record) {
    const {id,email,name,revision,commit,data}=record;
    return {id,email,name,revision,commit,data};
  }
  async function passwordKey(password,salt) {
    if(passwordJobs>=3) throw failure(429,"The account service is busy. Try again shortly.");
    passwordJobs++;
    try {return await derive(password,salt,64,passwordOptions);}
    finally {passwordJobs--;}
  }
  async function checkPassword(record,password) {
    const key=await passwordKey(password,record?.salt || "rulebook-unknown-account");
    return Boolean(record && timingSafeEqual(key,Buffer.from(record.passwordHash,"hex")));
  }
  async function limitAuth(request) {
    if(store) {
      if(!await store.allow("auth",config.clientAddress(request),30,600)) throw failure(429,"Too many account attempts. Try again in a few minutes.");
      return;
    }
    const address=request.socket.remoteAddress;
    const now=Date.now();
    for(const [key,bucket] of attempts) if(bucket.expires<=now) attempts.delete(key);
    const entry=attempts.get(address) || {count:0,expires:now+10*60*1000};
    if(entry.count++>=30) throw failure(429,"Too many account attempts. Try again in a few minutes.");
    attempts.set(address,entry);
  }
  function checkOrigin(request) {
    const origin=request.headers.origin;
    const insecureHost=scope || `http://${request.headers.host}`;
    if(request.headers["sec-fetch-site"]==="cross-site" || (origin && origin!==insecureHost)) {
      throw failure(403,"Open the rulebook at its account server address.");
    }
  }
  function sameAccount(request,session) {
    if(request.headers["x-rulebook-account"]!==session.id) {
      throw failure(409,"The signed-in account changed. Sign in again before syncing this draft.");
    }
  }
  return async function handle(request,response,path) {
    try {
      if(!store && !config.accountDirectory) throw failure(503,"Account storage is unavailable on this server.");
      checkOrigin(request);
      const token=sessionToken(request);
      const session=token && (store ? await store.session(token) : sessions.get(token));
      if(request.method==="POST" && path==="/api/auth/logout") {
        if(session) sameAccount(request,session);
        if(token) {if(store) await store.revoke(token);else sessions.delete(token);}
        sessionCookie(response,"",0);
        return send(response,200,{});
      }
      if(request.method==="POST" && ["/api/auth/register","/api/auth/login"].includes(path)) {
        await limitAuth(request);
        const body=await jsonBody(request,4096);
        const email=typeof body.email==="string" ? body.email.trim().toLowerCase() : "";
        const name=typeof body.name==="string" ? body.name.trim() : "";
        const password=body.password;
        const registering=path.endsWith("/register");
        if(email.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof password!=="string" || password.length>128 ||
           (registering && (password.length<12 || !name || name.length>60))) {
          throw failure(400,registering ? "Enter a display name, a valid email address and a password of at least 12 characters." : "Enter your email and password.");
        }
        const accountKey=hash(email);
        let record=await lookup(accountKey);
        if(registering) {
          const salt=randomBytes(16).toString("hex");
          const passwordHash=(await passwordKey(password,salt)).toString("hex");
          record=await transaction(accountKey,async tx=>{
            if(await tx.read()) throw failure(409,"An account already uses this email. Sign in instead.");
            const created={id:randomUUID(),email,name,salt,passwordHash,revision:0,commit:null,data:null};
            await tx.write(created);
            return created;
          });
        } else if(!await checkPassword(record,password)) {
          throw failure(401,"The email or password did not match.");
        }
        await issueSession(request,response,accountKey,record.id);
        return send(response,registering ? 201 : 200,view(record));
      }
      if(path!=="/api/account") throw failure(404,"Page not found.");
      if(!session || session.expires<=Date.now()) {
        if(token) sessions.delete(token);
        throw failure(401,"Sign in to access your account.");
      }
      if(request.method==="GET") {
        const record=await lookup(session.key);
        if(!record || record.id!==session.id) throw failure(401,"Sign in to access your account.");
        return send(response,200,view(record));
      }
      sameAccount(request,session);
      if(request.method==="PUT") {
        const {revision,commit,data}=await jsonBody(request,config.accountBodyLimit || 16*1024*1024);
        if(!Number.isSafeInteger(revision) || revision<0 || !/^[0-9a-f-]{36}$/i.test(commit || "") || !validState(data)) {
          throw failure(400,"The journal save could not be read.");
        }
        const result=await transaction(session.key,async tx=>{
          const record=await tx.read();
          if(!record || record.id!==session.id) throw failure(401,"Sign in to access your account.");
          if(record.commit===commit) return {revision:record.revision,commit};
          if(record.revision!==revision) return {error:"This account has a newer saved draft.",revision:record.revision};
          record.revision++;
          record.commit=commit;
          record.name=data.name.trim() || record.name;
          record.data={...data,name:record.name};
          await tx.write(record);
          return {revision:record.revision,commit};
        });
        return send(response,result.error ? 409 : 200,result);
      }
      if(request.method==="DELETE") {
        await limitAuth(request);
        const {password}=await jsonBody(request,4096);
        const record=await lookup(session.key);
        if(record?.id!==session.id || typeof password!=="string" || password.length>128 || !await checkPassword(record,password)) {
          throw failure(401,"The password did not match.");
        }
        await transaction(session.key,async tx=>{
          if((await tx.read())?.id!==session.id) throw failure(401,"Sign in to access your account.");
          await tx.remove();
        });
        if(!store) {
          for(const [key,entry] of sessions) if(entry.id===session.id) sessions.delete(key);
        }
        sessionCookie(response,"",0);
        return send(response,200,{});
      }
      throw failure(405,"Method not allowed.");
    } catch(error) {
      return send(response,error.status || 500,{error:error.status ? error.message : "The account store is temporarily unavailable."});
    }
  };
}
