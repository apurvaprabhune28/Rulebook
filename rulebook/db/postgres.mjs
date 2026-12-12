import { createHash } from "node:crypto";
import { decrypt, encrypt } from "../accounts.mjs";

export function createPostgresStore(pool,encodedKey) {
  const key=Buffer.from(encodedKey || "","base64");
  if(key.length!==32) throw new Error("Set RULEBOOK_DATA_KEY to a base64-encoded 32-byte key.");

  async function read(client,lookup) {
    const {rows}=await client.query("SELECT record FROM rulebook_accounts WHERE lookup_key=$1",[lookup]);
    return rows.length ? decrypt(rows[0].record,key,lookup) : null;
  }
  async function transact(work) {
    const client=await pool.connect();
    try {
      await client.query("BEGIN");
      const result=await work(client);
      await client.query("COMMIT");
      return result;
    } catch(error) {
      await client.query("ROLLBACK").catch(()=>{});
      throw error;
    } finally {client.release();}
  }
  return {
    read:lookup=>read(pool,lookup),
    transaction(lookup,work) {
      return transact(async client=>{
        // The advisory lock also serializes creation before the row exists.
        await client.query("SELECT pg_advisory_xact_lock(hashtextextended($1,0))",[lookup]);
        return work({
          read:()=>read(client,lookup),
          write:record=>client.query(
            `INSERT INTO rulebook_accounts (lookup_key,account_id,record) VALUES ($1,$2,$3)
             ON CONFLICT (lookup_key) DO UPDATE SET record=EXCLUDED.record`,
            [lookup,record.id,encrypt(record,key,lookup)]
          ),
          remove:()=>client.query("DELETE FROM rulebook_accounts WHERE lookup_key=$1",[lookup])
        });
      });
    },
    async session(token) {
      if(!token) return null;
      const {rows}=await pool.query(
        `SELECT lookup_key AS key, account_id AS id, expires_at
         FROM rulebook_sessions WHERE token_hash=$1 AND expires_at>now()`,[token]
      );
      return rows.length ? {...rows[0],expires:rows[0].expires_at.getTime()} : null;
    },
    issueSession(old,token,entry) {
      return transact(async client=>{
        if(old) await client.query("DELETE FROM rulebook_sessions WHERE token_hash=$1",[old]);
        await client.query(
          "INSERT INTO rulebook_sessions (token_hash,lookup_key,account_id,expires_at) VALUES ($1,$2,$3,$4)",
          [token,entry.key,entry.id,new Date(entry.expires)]
        );
      });
    },
    revoke:token=>pool.query("DELETE FROM rulebook_sessions WHERE token_hash=$1",[token]),
    async allow(bucket,subject,limit,seconds) {
      const period=Math.floor(Date.now()/1000/seconds);
      const digest=createHash("sha256").update(subject || "unknown").digest("hex");
      const {rowCount}=await pool.query(
        `INSERT INTO rulebook_rate_limits (bucket,subject,period,hits,expires_at) VALUES ($1,$2,$3,1,$4)
         ON CONFLICT (bucket,subject,period) DO UPDATE SET hits=rulebook_rate_limits.hits+1
         WHERE rulebook_rate_limits.hits<$5 RETURNING hits`,
        [bucket,digest,period,new Date((period+1)*seconds*1000),limit]
      );
      return rowCount===1;
    }
  };
}
