import pg from "pg";
import { accountRoutes, sessionToken } from "../accounts.mjs";
import { reflect, send } from "../server.mjs";
import { createPostgresStore } from "./postgres.mjs";

let store;
function connect() {
  if(store) return store;
  if(!process.env.DATABASE_URL || !process.env.RULEBOOK_DATA_KEY) return null;
  const pool=new pg.Pool({connectionString:process.env.DATABASE_URL,max:3,connectionTimeoutMillis:5000});
  pool.on("error",()=>{});
  store=createPostgresStore(pool,process.env.RULEBOOK_DATA_KEY);
  return store;
}

const address=request=>(request.headers["x-vercel-forwarded-for"] || "").split(",")[0].trim() || request.socket.remoteAddress;
export function accountEndpoint(path) {
  let handle;
  return async (request,response)=>{
    try {
      const accountStore=connect();
      if(!accountStore) return send(response,503,{error:"Account storage is not configured yet."});
      const origin=process.env.RULEBOOK_PUBLIC_ORIGIN || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "");
      if(!origin || new URL(origin).protocol!=="https:") return send(response,503,{error:"The public HTTPS origin is not configured yet."});
      handle ||= accountRoutes({accountStore,accountOrigin:origin,accountBodyLimit:4*1024*1024,clientAddress:address},send);
      return await handle(request,response,path);
    } catch {return send(response,503,{error:"The account service is temporarily unavailable."});}
  };
}

export async function reflectionEndpoint(request,response) {
  if(request.method!=="POST") return send(response,405,{error:"Method not allowed."});
  const config={endpoint:process.env.RULEBOOK_AI_ENDPOINT,model:process.env.RULEBOOK_AI_MODEL,apiKey:process.env.RULEBOOK_AI_KEY};
  if(!config.endpoint || !config.model || !config.apiKey) return send(response,503,{error:"AI reflection needs a configured provider. You can explore patterns on this device in the meantime."});
  const origin=process.env.RULEBOOK_PUBLIC_ORIGIN || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "");
  if(request.headers.origin!==origin || !origin.startsWith("https://")) return send(response,403,{error:"Open the rulebook at its public address."});
  try {
    const limiter=connect();
    if(!limiter) return send(response,503,{error:"The reflection service is not configured yet."});
    const session=await limiter.session(sessionToken(request));
    const subject=session?.id || address(request);
    if(!await limiter.allow("reflection",subject,session?10:4,3600) ||
       !await limiter.allow("reflection-total","site",60,3600)) {
      return send(response,429,{error:"The reflection limit was reached. Try again later or explore patterns on this device."});
    }
    return await reflect(request,response,config);
  } catch {return send(response,503,{error:"The reflection service is temporarily unavailable."});}
}
