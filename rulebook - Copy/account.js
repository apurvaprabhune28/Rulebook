"use strict";

const accountServer = /^https?:$/.test(location.protocol) && window.isSecureContext;
const draftPrefix = "rulebook-pending:";
let account = null;
let pendingSave = null;
let saving = null;
let syncTimer;
let syncConflict = false;
let syncMessage = "";
let needsLogin = false;
let draftKey = null;
let signOutPending = false;

function guestJournal() {
  try { return {...fresh(),...JSON.parse(localStorage.getItem(storageKey) || "{}")}; }
  catch { return fresh(); }
}
function journalHasWriting(journal) {
  return Object.keys(journal.chapters).length>0 || Object.keys(journal.audit).length>0 ||
    Object.keys(journal.book).length>0 || journal.versions.length>0;
}
async function accountRequest(path,options={}) {
  const headers=options.body ? {"Content-Type":"application/json"} : {};
  if(account) headers["X-Rulebook-Account"]=account.id;
  const response=await fetch(new URL(path,location.href),{
    ...options,headers,credentials:"same-origin",cache:"no-store",
    signal:options.keepalive ? undefined : AbortSignal.timeout(12000)
  });
  if(!response.headers.get("Content-Type")?.includes("application/json")) {
    throw new Error("Open the site through the Rulebook account server to use accounts.");
  }
  const result=await response.json();
  if(!response.ok) throw Object.assign(new Error(result.error || "The account request failed."),{status:response.status,result});
  return result;
}
function accountStatus() {
  if(syncConflict) return "Sync paused · resolve in Account";
  if(needsLogin) return "Sign in again to sync";
  if(syncMessage) return syncMessage;
  if(pendingSave) return storageAvailable ? "Saved on this device · syncing" : "Syncing to your account…";
  return "Saved to your account";
}
function updateAccountUI() {
  const link=document.querySelector("#account-link");
  if(link) link.textContent=account ? "My account" : "Log in";
  if(!account) return;
  for(const selector of ["#save-status","#account-sync"]) {
    const status=document.querySelector(selector);
    if(status) status.textContent=accountStatus();
  }
}
function clearDraft(key) {
  try {localStorage.removeItem(key);}
  catch {}
}
function cacheDraft() {
  try {
    localStorage.setItem(draftKey,JSON.stringify({...pendingSave,revision:account.revision}));
    storageAvailable=true;
  } catch {storageAvailable=false;}
}
function recoverDraft(id,serverCommit) {
  const prefix=`${draftPrefix}${id}:`;
  const candidates=[];
  try {
    for(const key of Object.keys(localStorage)) {
      if(!key.startsWith(prefix)) continue;
      const entry=JSON.parse(localStorage.getItem(key));
      if(entry?.commit===serverCommit) clearDraft(key);
      else if(entry?.data && typeof entry.commit==="string") candidates.push({...entry,key});
    }
  } catch {}
  return candidates.sort((a,b)=>b.updated-a.updated)[0];
}
function activateAccount(record,recover=true) {
  clearTimeout(syncTimer);
  account=record;
  pendingSave=null;
  syncConflict=false;
  syncMessage="";
  needsLogin=false;
  const recovered=recover ? recoverDraft(record.id,record.commit) : null;
  draftKey=recovered?.key || `${draftPrefix}${record.id}:${crypto.randomUUID()}`;
  state={...fresh(),...record.data,name:record.name,started:true};
  if(recovered) {
    state=JSON.parse(JSON.stringify(recovered.data));
    pendingSave={commit:recovered.commit,data:recovered.data,updated:recovered.updated};
    syncConflict=recovered.revision!==record.revision;
    // Preserve the original base until the writer chooses which copy to keep.
    if(!syncConflict) scheduleSync(0);
  }
  updateAccountUI();
}
function deactivateAccount() {
  clearTimeout(syncTimer);
  account=null;
  pendingSave=null;
  syncConflict=false;
  syncMessage="";
  needsLogin=false;
  draftKey=null;
  state=guestJournal();
  storageAvailable=true;
  updateAccountUI();
}
function scheduleSync(delay=350) {
  clearTimeout(syncTimer);
  if(!signOutPending && !syncConflict && !needsLogin) syncTimer=setTimeout(()=>flushAccount(),delay);
}
function queueAccountSave() {
  const snapshot=JSON.stringify(state);
  if(snapshot===JSON.stringify(pendingSave?.data || account.data)) return storageAvailable || !pendingSave;
  pendingSave={commit:crypto.randomUUID(),data:JSON.parse(snapshot),updated:Date.now()};
  if(!syncConflict) cacheDraft();
  else {
    // Keep the draft against its last-known base if another device wrote first.
    try {
      const base=JSON.parse(localStorage.getItem(draftKey))?.revision;
      localStorage.setItem(draftKey,JSON.stringify({...pendingSave,revision:base ?? -1}));
      storageAvailable=true;
    } catch {storageAvailable=false;}
  }
  updateAccountUI();
  scheduleSync();
  return storageAvailable;
}
async function flushAccount(keepalive=false) {
  clearTimeout(syncTimer);
  if(saving) return saving;
  if(!pendingSave || !account || syncConflict || needsLogin) return !pendingSave;
  const active=account, job=pendingSave, key=draftKey;
  const body=JSON.stringify({commit:job.commit,revision:active.revision,data:job.data});
  if(keepalive && new Blob([body]).size>60000) return false;
  saving=(async()=>{
    try {
      const result=await accountRequest("api/account",{method:"PUT",body,keepalive});
      if(account!==active) return false;
      active.revision=result.revision;
      active.commit=result.commit;
      active.data=job.data;
      active.name=job.data.name || active.name;
      if(pendingSave===job) {
        pendingSave=null;
        clearDraft(key);
      } else if(pendingSave) {
        cacheDraft();
        scheduleSync(0);
      }
      syncMessage="";
      return true;
    } catch(error) {
      if(account!==active) return false;
      syncConflict=error.status===409 && Number.isSafeInteger(error.result?.revision);
      needsLogin=error.status===401 || (error.status===409 && !syncConflict);
      syncMessage=storageAvailable ? "Draft saved on this device · sync pending" : "Changes are unsaved · export a copy";
      if(!syncConflict && !needsLogin && (!error.status || error.status>=500 || error.status===429)) scheduleSync(4000);
      return false;
    } finally {
      saving=null;
      updateAccountUI();
      const tools=document.querySelector("#sync-resolution");
      if(tools) tools.hidden=!syncConflict;
      const retry=document.querySelector("#retry-account");
      if(retry) retry.hidden=!needsLogin;
    }
  })();
  return saving;
}
function accountPage(mode) {
  if(!accountServer) return `<section class="page narrow">${heading("Your account","Keep your rulebook close.")}
    <p>Account sign-in needs the Rulebook server. Open its web address to create an account and sync your writing across devices.</p>${button("Continue on this device","\x23chapters",true)}</section>`;
  if(account && !needsLogin) {
    return `<section class="page narrow">${heading("Your account",`Welcome, ${escape(state.name)}.`)}
      <p>${escape(account.email)}</p><p class="meta" id="account-sync" role="status">${accountStatus()}</p>
      <div class="actions">${button("Continue writing →",state.last || "#chapters")}${action("Sync now","account-sync",true)}${action("Log out","account-logout",true)}</div>
      <p id="retry-account" ${needsLogin?"":"hidden"}>${button("Sign in again","#account/login",true)}</p>
      <div class="panel" id="sync-resolution" ${syncConflict?"":"hidden"}><h3>Two versions of your journal</h3><p>Another device saved a newer copy. You can export this draft before choosing which version to keep.</p><div class="actions">${action("Export this draft","export",true)}${action("Use account version","account-use-server",true)}${action("Keep this draft","account-keep-local")}</div></div>
      ${!journalHasWriting(state) && journalHasWriting(guestJournal()) ? `<div class="panel"><h3>Bring your earlier writing with you</h3><p>This browser has a guest journal. You can copy its answers, rules and editions into this account.</p>${action("Copy my guest journal","account-import")}</div>` : ""}
      <form id="account-profile" class="panel"><h3>Personalize your rulebook</h3><div class="field"><label for="account-name">Display name</label><input id="account-name" name="name" value="${escape(state.name)}" autocomplete="nickname" required maxlength="60"></div><button class="button">Save display name</button></form>
      ${button("Privacy & data","#privacy",true)}</section>`;
  }
  const register=mode==="register";
  return `<section class="page narrow">${heading("Your account",register ? "Create your account." : "Welcome back.","Save your writing to your account and return to it on another device. Your display name appears on your rulebook.")}
    ${needsLogin ? '<p role="status">Sign in again to sync any writing saved on this device.</p>' : ""}
    <form class="panel" id="account-auth" data-mode="${register?"register":"login"}">
      ${register ? '<div class="field"><label for="auth-name">Display name</label><input id="auth-name" name="name" required maxlength="60" autocomplete="nickname"></div>' : ""}
      <div class="field"><label for="auth-email">Email</label><input id="auth-email" name="email" type="email" required maxlength="254" autocomplete="username"></div>
      <div class="field"><label for="auth-password">Password</label><input id="auth-password" name="password" type="password" required maxlength="128" ${register?'minlength="12"':''} autocomplete="${register?"new-password":"current-password"}">${register?"<small>Use at least 12 characters.</small>":""}</div>
      <div class="actions"><button class="button">${register?"Create account":"Log in"} →</button>${button(register?"Already have an account?":"Create an account",register?"#account/login":"#account/register",true)}</div>
      <p id="account-form-status" role="status"></p>
    </form></section>`;
}
async function submitAccountForm(form) {
  const fields=new FormData(form);
  if(form.id==="account-profile") {
    const name=fields.get("name").trim();
    if(!name) {notify("Enter the name you want on your rulebook.");return;}
    state.name=name;
    save();
    render(false);
    await flushAccount();
    return;
  }
  const status=document.querySelector("#account-form-status");
  const button=form.querySelector("button");
  button.disabled=true;
  status.textContent=form.id==="account-delete" ? "Deleting your account…" : "Opening your account…";
  try {
    if(form.id==="account-delete") {
      signOutPending=true;
      await saving;
      await accountRequest("api/account",{method:"DELETE",body:JSON.stringify({password:fields.get("password")})});
      const prefix=`${draftPrefix}${account.id}:`;
      try { for(const key of Object.keys(localStorage)) if(key.startsWith(prefix)) clearDraft(key); }
      catch {}
      deactivateAccount();
      dialog.close();
      location.hash="home";
      notify("Your account and its saved journal were deleted.");
    } else {
      if(account && !needsLogin) throw new Error("Log out of your current account first.");
      const record=await accountRequest(`api/auth/${form.dataset.mode}`,{method:"POST",body:JSON.stringify(Object.fromEntries(fields))});
      activateAccount(record);
      if(location.hash==="#account") render(false);
      else location.hash="account";
    }
  } catch(error) {status.textContent=error.message;}
  finally {signOutPending=false;button.disabled=false;}
}
async function accountAction(command) {
  if(!account) return;
  if(command==="account-sync") {
    if(await flushAccount()) notify("Your account is up to date.");
    return;
  }
  if(command==="account-import") {
    if(journalHasWriting(state)) return;
    state={...guestJournal(),name:state.name,started:true};
    save(); render(false); await flushAccount();
    return;
  }
  if(command==="account-delete") {
    openDialog('<h2>Delete your account?</h2><p>This permanently deletes the account and its saved journal. Enter your password to confirm.</p><form id="account-delete"><div class="field"><label for="delete-password">Password</label><input id="delete-password" name="password" type="password" required maxlength="128" autocomplete="current-password"></div><button class="button">Delete account permanently</button><p id="account-form-status" role="status"></p></form>');
    return;
  }
  if(command==="account-logout") {
    if(signOutPending) return;
    signOutPending=true;
    try {
      await saving;
      await flushAccount();
      if(pendingSave && (!storageAvailable || !window.confirm("Some writing is waiting to sync. Keep the draft on this device and log out?"))) {
        notify("Your account is still open. Sync or export this draft before logging out.");
        return;
      }
      await accountRequest("api/auth/logout",{method:"POST"});
      deactivateAccount();
      render(false);
    } catch(error) {notify(error.message);}
    finally {signOutPending=false;}
    return;
  }
  if(command==="account-keep-local" || command==="account-use-server") {
    if(!syncConflict) return;
    const keep=command==="account-keep-local";
    if(!window.confirm(keep ? "Replace the account copy with this draft?" : "Discard this device’s unsynced draft and open the account copy?")) return;
    try {
      const record=await accountRequest("api/account");
      if(record.id!==account.id) throw new Error("Sign back into the account that owns this draft first.");
      if(keep) {
        account=record;
        syncConflict=false;
        cacheDraft();
        await flushAccount();
      } else {
        const key=draftKey;
        clearDraft(key);
        activateAccount(record,false);
      }
      render(false);
    } catch(error) {notify(error.message);}
  }
}
function startAccountSession() {
  if(!accountServer) return Promise.resolve();
  return accountRequest("api/account")
    .then(record=>activateAccount(record))
    .catch(()=>{});
}
window.addEventListener("online",()=>scheduleSync(0));
window.addEventListener("pagehide",()=>{if(account && pendingSave) flushAccount(true);});
document.addEventListener("visibilitychange",()=>{
  if(document.visibilityState==="hidden" && account && pendingSave) flushAccount(true);
  else if(document.visibilityState==="visible" && pendingSave) scheduleSync(0);
});
