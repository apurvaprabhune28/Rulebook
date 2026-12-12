import {readFile,readdir} from "node:fs/promises";
import {join} from "node:path";
import pg from "pg";
import {decrypt} from "../accounts.mjs";
import {createPostgresStore} from "../db/postgres.mjs";

if(!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL before running this command.");
const pool=new pg.Pool({connectionString:process.env.DATABASE_URL,max:1,connectionTimeoutMillis:5000});
try {
  if(process.argv[2]==="import") {
    const directory=process.env.RULEBOOK_DATA_DIR;
    if(!directory) throw new Error("Set RULEBOOK_DATA_DIR to the directory containing backed-up account files.");
    const sourceKey=process.env.RULEBOOK_IMPORT_KEY ? Buffer.from(process.env.RULEBOOK_IMPORT_KEY,"base64") : await readFile(join(directory,"store.key"));
    if(sourceKey.length!==32) throw new Error("The source encryption key must contain 32 bytes.");
    const store=createPostgresStore(pool,process.env.RULEBOOK_DATA_KEY);
    const files=(await readdir(directory)).filter(file=>/^[a-f0-9]{64}\.bin$/.test(file));
    async function readRecord(file) {
      const key=file.slice(0,-4);
      return decrypt(await readFile(join(directory,file)),sourceKey,key);
    }
    // Validate the entire backup before importing any account.
    for(const file of files) {
      const record=await readRecord(file);
      if(Buffer.byteLength(JSON.stringify(record.data))>4*1024*1024-4096) {
        throw new Error("The backup contains an account larger than the hosted journal limit. No accounts were imported.");
      }
    }
    let imported=0, skipped=0;
    for(const file of files) {
      const key=file.slice(0,-4);
      const record=await readRecord(file);
      await store.transaction(key,async tx=>{
        if(await tx.read()) {skipped++;return;}
        await tx.write(record);
        imported++;
      });
    }
    console.log(`Accounts imported: ${imported}. Existing accounts skipped: ${skipped}.`);
  } else if(process.argv[2]==="prune") {
    await pool.query("DELETE FROM rulebook_sessions WHERE expires_at<=now()");
    await pool.query("DELETE FROM rulebook_rate_limits WHERE expires_at<=now()");
  } else {
    await pool.query(await readFile(new URL("../db/schema.sql",import.meta.url),"utf8"));
    console.log("Rulebook database schema is ready.");
  }
} finally {await pool.end();}
