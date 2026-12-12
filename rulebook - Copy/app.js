"use strict";

const main = document.querySelector("main");
const dialog = document.querySelector("dialog");
const storageKey = "personal-rulebook-v1";
const fresh = () => ({ name:"", stage:"", started:false, audit:{}, chapters:{}, last:null, versions:[], book:{}, events:{} });
let state = fresh();
let storageAvailable = true;
try { state = { ...state, ...JSON.parse(localStorage.getItem(storageKey) || "{}") }; }
catch { storageAvailable = false; }
let noticeTimer;
let renderCount = 0;
const symbols = ["✳","◐","◷","↗","◇","✧","❦","⌂","◎","✿","⌖","☀"];
const palettes = ["iris","indigo","aqua","orange","green","lemon","rose","peach","mint","orchid","sky","jade"];
const stages = ["Notice","Trace","Discover","Examine","Define","Apply"];
const clarity = ["I have never thought about this.","I feel confused.","I have some opinions but am unsure.","I mostly know what I want.","I feel confident about my position.","I don’t want to explore this right now."];
const lifeStages = ["Just beginning to figure things out.","Starting my career.","Building financial independence.","Navigating relationships.","Thinking about marriage or family.","Reconsidering my priorities.","I don’t know yet."];
const values = ["Autonomy","Stability","Creativity","Family","Love","Security","Achievement","Adventure","Belonging","Contribution","Learning","Peace","Recognition","Freedom"];
const universal = [
  "I want ______.","I need ______.","I prefer ______, but I can compromise on ______.","I will not ______ even if ______.",
  "I am willing to sacrifice ______ for ______.","I am not willing to sacrifice ______ for ______.",
  "I currently don’t know ______, and I give myself permission not to decide yet.",
  "What is the one thing you understand about yourself now that you didn’t understand before starting this chapter?"
];
const decisions = [
  "What do I actually want?","What am I afraid will happen if I choose it?","Whose voice is influencing me?",
  "Would I make the same choice if nobody knew about it?","Am I compromising or abandoning myself?",
  "Is this a temporary discomfort or a fundamental incompatibility?","What choice would make me respect myself afterward?",
  "What does my future self need from me right now?","What information am I missing?",
  "Is this something I need to decide now, or am I being pressured to decide before I’m ready?"
];
const bookTitles = ["My internal compass","My rules about myself","My rules about work and ambition","My rules about love","My rules about family","My rules about the future","My non-negotiables","My decision-making framework","My open questions","A letter to my future self"];
const bookDomains = [[1],[2,3],[4,5,6],[7],[8,9],[10,11,12]];
const closing = "These are not commandments. They are the principles I choose to live by today.\n\nI reserve the right to change my mind when I genuinely grow, learn and evolve.\n\nI do not need to have everything figured out.\n\nI only need to remain conscious of the decisions I make and the life I am building.";
const escape = (value = "") => String(value).replace(/[&<>"']/g, character => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[character]);
const pad = number => String(number).padStart(2,"0");
const button = (label, href, secondary = false) => `<a class="button${secondary ? " secondary" : ""}" href="${href}">${label}</a>`;
const action = (label, name, secondary = false) => `<button class="button${secondary ? " secondary" : ""}" type="button" data-action="${name}">${label}</button>`;
const heading = (label,title,description = "") => `<div class="page-top"><p class="eyebrow">${label}</p><h1>${title}</h1>${description ? `<p class="lead">${description}</p>` : ""}</div>`;
const chapter = id => state.chapters[id] ||= {answers:{}, skipped:{}, synthesis:{}, rules:[], insights:[], ranked:[]};
const progress = (done,total) => `<div class="progress" role="progressbar" aria-label="Chapter progress" aria-valuenow="${done}" aria-valuemin="0" aria-valuemax="${total}"><span style="width:${100 * done / total}%"></span></div>`;
const entryText = entry => entry?.text || "";
const count = domain => {
  const data = state.chapters[domain.id];
  return domain.questions.filter((_,i) => entryText(data?.answers[i]).trim() || data?.skipped[i]).length;
};
function save() {
  if(account) return queueAccountSave();
  try { localStorage.setItem(storageKey, JSON.stringify(state)); storageAvailable = true; return true; }
  catch { storageAvailable = false; return false; }
}
function track(event) {
  state.events[event] = (state.events[event] || 0) + 1;
  save();
}
function notify(message) {
  const area = document.querySelector("#notice");
  area.textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { area.textContent = ""; }, 4500);
}
function write(collection, key, text) {
  const now = new Date().toISOString();
  collection[key] = {text,created:collection[key]?.created || now,updated:now};
}
function download(content, name, type) {
  const url = URL.createObjectURL(new Blob([content],{type}));
  const link = Object.assign(document.createElement("a"),{href:url,download:name});
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function openDialog(content) {
  dialog.innerHTML = content + '<form method="dialog"><button class="button secondary">Close</button></form>';
  if (!dialog.open) dialog.showModal();
}

function landing() {
  const steps = [
    ["Choose one area","Start where the same doubt or pressure keeps coming up. Pick a topic below, from work and money to marriage and caregiving."],
    ["Write what’s yours","Work through short questions about what you want, whose expectations are in the room, and what you’d be willing to trade."],
    ["Make a rule you can use","Turn one answer into a principle for your next real decision. Add it to your book and revise it as you learn."]
  ];
  return `<div class="home-page"><section class="home-landscape"><div class="wrap hero">
    <div><p class="eyebrow">A guided journal for a life of your own</p>
      <h1>Make decisions<br> that feel like <em>yours.</em></h1>
      <p class="lead">The Personal Rulebook helps you figure out what you want from work, relationships, family and the rest of your life. Start with one decision that keeps coming up.</p>
      <div class="actions">${button("Find my starting point ↓","#areas")}${state.started ? button("Continue writing ↗",state.last || "#chapters",true) : '<a class="text-link" href="#experience">See how it works ↓</a>'}</div>
      <p class="local-note">Private by default · Go at your own pace</p>
    </div>
    <figure class="visual home-visual">
      <div class="scene">
        <div class="mockbook" aria-label="Sample cover of The Personal Rulebook"><small>A life of your own</small><strong>The<br>Personal<br><i>Rulebook.</i></strong><span class="compass" aria-hidden="true">✳</span><small>Written by you</small></div>
      </div>
    </figure>
  </div></section>
  <div class="home-manifesto"><div class="wrap"><span aria-hidden="true">✳</span><p>When you’re unsure what you want, the strongest opinion in the room can start to sound like your own.</p></div></div>
  <section class="wrap section" id="experience"><div class="section-head"><div><p class="eyebrow">How it works</p><h2>Build your own <em>compass.</em></h2></div><p>A personal rulebook is a living collection of principles, boundaries, and open questions. It gives you a starting point when there’s pressure to agree, even as your views change.</p></div>
    <div class="steps">${steps.map(([title,description],i) => `<article><p class="index">${pad(i+1)}</p><h3>${title}</h3><p>${description}</p></article>`).join("")}</div>
  </section>
  <section class="home-topics" id="areas"><div class="wrap section"><div class="section-head"><div><p class="eyebrow">12 areas to explore</p><h2>Where do you feel <em>pulled?</em></h2></div><p>Pick a topic that feels unresolved. Each one opens a short writing exercise with three questions and space for a first principle.</p></div>
    <div class="home-area-grid">${domains.map((domain,i)=>`<a class="card domain ${palettes[i]}" href="#starter/${domain.id}"><span class="glyph" aria-hidden="true">${symbols[i]}</span><h3>${domain.name}</h3><span aria-hidden="true">↗</span></a>`).join("")}</div><div class="actions field">${button("Explore the full chapters ↗","#chapters",true)}${button("Take the life audit ↗","#audit",true)}</div></div></section>
  <section class="wrap section split home-example"><div><p class="eyebrow">From reflection to rule</p><h2>Have something <em>to return to.</em></h2><p class="lead">A principle gives you a way to act on what matters even when guilt or disagreement shows up. The more often you make a decision you can stand behind, the more you learn to trust yourself.</p>${button("Open my rulebook ↗","#book",true)}</div>
    <div class="sample"><p class="meta">Example · Family &amp; caregiving</p><h3>What can I offer sustainably?</h3><p>I want to help my family and I need time for my own commitments.</p><blockquote>“Before I agree to help, I’ll say what I can offer and when.”</blockquote></div>
  </section>
  <section class="home-reading" id="reading"><div class="wrap section"><div class="section-head"><div><p class="eyebrow">The reading shelf</p><h2>Ideas worth <em>thinking with.</em></h2></div><p>These books informed the original starter exercises. Choose the one that speaks to the decision you’re facing.</p></div>
  <div class="cards">${readingList.map(book=>`<article class="card domain ${book.color}"><p class="meta">${book.lens}</p><h3>${book.title}</h3><p class="reading-author">${book.author}</p><p>${book.note}</p><a class="text-link" href="${book.url}">About <em>${book.title}</em> ↗</a></article>`).join("")}</div></div></section>
  <section class="wrap section center"><h2>Start with one <em>honest answer.</em></h2>${button("Choose a topic ↑","#areas")}</section></div>`;
}
function starter(domain) {
  const guide=starterGuides[domain.id-1], book=readingList[guide.book];
  const data=state.chapters[domain.id];
  const saved=data?.starter || {};
  const fullQuestion=`#write/${domain.id}/${data?.cursor ?? 0}`;
  return `<section class="page narrow domain ${palettes[domain.id-1]}" data-domain="${domain.id}">
  <div class="toolbar"><a class="text-link" href="#areas">← All starting points</a><span class="meta" id="save-status">${storageAvailable ? "Saved on this device" : "Storage unavailable"}</span></div>
  ${heading("Starter exercise",domain.name,"Think about a real choice or recurring pressure as you answer. Start with whichever question feels most relevant.")}
  <form id="starter-form">
  ${guide.prompts.map((prompt,i)=>`<div class="panel field"><label for="starter-${i}"><span class="meta">${pad(i+1)}</span> ${escape(prompt)}</label><textarea id="starter-${i}" data-starter="${i}" maxlength="4000">${escape(entryText(saved[i]))}</textarea></div>`).join("")}
  <div class="panel field"><h3>Write a principle to try</h3><p>Choose a situation that might come up soon and write what you want to do when it happens.</p><label for="starter-rule">When _____, I’ll _____, because _____.</label><textarea id="starter-rule" data-starter="rule" name="principle" maxlength="2000" required>${escape(entryText(saved.rule))}</textarea></div>
  <div class="actions"><button class="button">Review my principle →</button>${button("Continue to the full chapter ↗",fullQuestion,true)}</div></form>
  <p class="local-note">Reading inspiration · ${book.author}. <a class="text-link" href="${book.url}">${book.title} ↗</a></p>
  </section>`;
}
function intro() {
  return `<section class="page narrow">${heading("Before you begin","You don’t have to know all the answers.")}
  <p>Some questions will feel easy. Some will make you uncomfortable. Some might reveal that you have never actually thought about something before.</p><p>That is okay.</p>
  <p>This isn’t an examination. There are no right or wrong answers. Write honestly. Take your time. Skip anything that doesn’t apply. Change your mind whenever you need to.</p>
  <p>The purpose isn’t to become certain about everything. It’s to become more conscious about the decisions you make.</p>
  <div class="panel"><h3>Whose belief is it?</h3><p>Notice the difference between what you were taught, what you currently believe, what you’re questioning, what you genuinely want, and what you’re still figuring out.</p></div>
  <form id="intro-form"><div class="field"><label for="display-name">What should we call you? <small>(optional)</small></label><input id="display-name" name="displayName" maxlength="60" value="${escape(state.name)}" autocomplete="off"></div>
  <div class="field"><label for="life-stage">How would you describe where you are in life right now?</label><select id="life-stage" name="stage"><option value="">Choose if you’d like</option>${lifeStages.map(item=>`<option ${state.stage === item ? "selected" : ""}>${item}</option>`).join("")}</select></div>
  <p class="muted">${account ? "Your journal autosaves to your account." : "Guest mode saves your journal in this browser. Sign in to save it to your account and continue on another device."}</p><div class="actions"><button class="button">${account ? "Continue →" : "Continue as a guest →"}</button>${account ? "" : button("Log in or create an account","#account",true)}</div></form></section>`;
}
function audit() {
  return `<section class="page wrap">${heading("The life audit","What’s on your mind?","Which areas of your life do you find yourself thinking about, feeling confused about, or experiencing pressure around? Choose as many as you want.")}
  <div class="cards">${domains.map(domain => {
    const item=state.audit[domain.id] || {};
    return `<article class="card domain ${palettes[domain.id-1]}"><div class="card-top"><span class="index">${pad(domain.id)}</span><span class="glyph" aria-hidden="true">${symbols[domain.id-1]}</span></div><label class="check"><input type="checkbox" data-audit="${domain.id}" ${item.selected ? "checked" : ""}> ${domain.name}</label><p>${domain.title}</p>
    <select class="audit-select" aria-label="Clarity for ${domain.name}" data-clarity="${domain.id}" ${item.selected ? "" : "hidden"}><option value="">How clear do you feel?</option>${clarity.map((label,i)=>`<option value="${i+1}" ${item.clarity===i+1 ? "selected" : ""}>${i<5 ? (i+1)+". " : ""}${label}</option>`).join("")}</select></article>`;
  }).join("")}</div><div class="question-nav">${button("Back","#intro",true)}${action("See my chapters →","audit-done")}</div></section>`;
}
function explorer() {
  const score = domain => {
    const item = state.audit[domain.id];
    return item?.selected && item.clarity !== 6 ? (item.clarity || 5) : 7;
  };
  const ordered = [...domains].sort((a,b) => score(a)-score(b));
  const finished = domains.filter(domain => state.chapters[domain.id]?.complete).length;
  return `<section class="page wrap">${heading("The chapter explorer",state.name ? `${escape(state.name)}, find your direction.` : "Twelve ways into your story.","Start with whatever is on your mind. Every chapter is open, and you can make a rulebook at any point.")}
  <div class="toolbar"><span class="meta">${finished} of 12 chapters reflected on</span><div class="actions">${button("Life audit","#audit",true)}${button("One question a day","#challenge",true)}${state.last ? button("Continue writing →",state.last) : ""}</div></div>
  ${livePreview()}
  <div class="cards">${ordered.map(domain => {
    const done=count(domain), current=state.chapters[domain.id];
    const status=current?.complete ? "Reflected on" : done ? `${done} of ${domain.questions.length} explored` : score(domain)<7 ? "Selected in your audit" : "Ready to explore";
    return `<a class="card domain ${palettes[domain.id-1]}" href="#write/${domain.id}/${current?.cursor ?? 0}"><div class="card-top"><span class="index">Chapter ${pad(domain.id)}</span><span class="glyph" aria-hidden="true">${symbols[domain.id-1]}</span></div><h3>${domain.name}</h3><p>${domain.title}</p>${progress(done,domain.questions.length)}<span class="meta">${status} ↗</span></a>`;
  }).join("")}</div></section>`;
}

// Assign the source questions to editorial stages without changing their wording.
const questionStages = [
  "3 3 3 3 1 1 4 4 4 4 3 2 5 6 6",
  "1 1 2 2 5 4 3 3 5 5 5 4 4 6 6",
  "3 3 4 4 3 3 3 3 3 6 4 5 5 2 1",
  "1 1 3 3 3 3 3 3 2 4 4 5 6 6 5 5 4",
  "3 3 3 2 2 2 4 3 3 5 4 5 6 6 4 4 5 5",
  "3 3 5 3 6 2 3 6 4 5 6 1",
  "3 2 2 2 4 3 3 3 5 5 5 4 3 3 3 3 3 6 3 6 6 6 6 5 5 5 6 4 1 4 5 5 4 2 2 4",
  "3 3 5 4 5 4 4 4 6 5 5 2 2 1 6 5 2 2",
  "3 3 4 1 4 5 3 3 6 3 5",
  "3 3 2 3 1 5 4 6 5 4 2 6 5 2 4 6 5",
  "3 3 4 4 3 3 3 3 3 3 4 2 5",
  "3 3 3 3 2 4 5 1 5 6"
].map(row=>row.split(" ").map(Number));
function stageFor(domain,index) {
  return stages[(questionStages[domain.id-1]?.[index] || (index===0 ? 1 : index===domain.questions.length-1 ? 6 : 3))-1];
}
function promptFor(answer) {
  if (/parent|family|expect|should|judg/i.test(answer)) return "Whose expectation is this, and which part of it would you choose for yourself?";
  if (/but |although|however/i.test(answer)) return "What does each side of that trade-off protect for you?";
  if (/unsure|don.t know|maybe/i.test(answer)) return "What information or experience would help you feel more ready to decide?";
  return "What is one specific moment when you felt this? What did it tell you?";
}
function writing(domain,index) {
  const data=chapter(domain.id), total=domain.questions.length;
  index=Math.max(0,Math.min(index,total));
  if(!data.started) { data.started=new Date().toISOString(); track(`chapter_started_${domain.id}`); }
  state.started=true; data.cursor=index; state.last=`#write/${domain.id}/${index}`; save();
  if(index===total) return synthesis(domain,data);
  const answer=entryText(data.answers[index]);
  const choices=/^Do I actually want |^Do I want |^Would I /i.test(domain.questions[index]) ? ["Yes","No","It depends","I’m not sure"] : [];
  return `<section class="page narrow writing domain ${palettes[domain.id-1]}" data-domain="${domain.id}" data-index="${index}">
    <div class="toolbar"><a class="text-link" href="#chapters">← All chapters</a><span class="meta" id="save-status">${storageAvailable ? "Saved on this device" : "Storage unavailable"}</span></div>
    <p class="eyebrow">Chapter ${pad(domain.id)} · ${domain.name}</p>
    <div class="toolbar"><span>${stageFor(domain,index)}</span><label><span class="meta">Question </span><select id="jump-question" aria-label="Jump to question">${domain.questions.map((_,i)=>`<option value="${i}" ${index===i ? "selected" : ""}>${i+1} / ${total}</option>`).join("")}<option value="${total}">Synthesis</option></select></label></div>
    <div id="question-progress">${progress(count(domain),total)}</div>
    <div class="question-banner"><label class="question" for="answer">${escape(domain.questions[index])}</label>${action("Share this question ↗","share-question",true)}</div>
    ${choices.length ? `<div class="actions field">${choices.map((choice,i)=>action(choice,`choice-${i}`,true)).join("")}</div>` : ""}
    <textarea class="journal" id="answer" maxlength="16000" placeholder="Start wherever your mind goes…">${escape(answer)}</textarea>
    <details><summary>Need somewhere to start?</summary><p id="follow-up">${promptFor(answer)}</p></details>
    <p class="local-note">You can skip this question, take a break, or come back later.</p>
    <div class="question-nav">${button("← Back",index ? `#write/${domain.id}/${index-1}` : "#chapters",true)}<div class="actions">${action("Skip","skip",true)}${button(index+1===total ? "Review my answers →" : "Continue →",`#write/${domain.id}/${index+1}`)}</div></div>
  </section>`;
}
function synthesis(domain,data) {
  const prompts=[...domain.synthesis,domain.rule,...universal];
  return `<section class="page narrow domain ${palettes[domain.id-1]}" data-domain="${domain.id}">
  <div class="toolbar"><a class="text-link" href="#chapters">← All chapters</a><span class="meta" id="save-status">Saved on this device</span></div>
  ${heading("Define & apply","Put it in your own words.",domain.purpose)}
  <details><summary>Review or edit your ${domain.questions.length} answers</summary>${domain.questions.map((q,i)=>`<div class="field"><a class="text-link" href="#write/${domain.id}/${i}">${i+1}. ${escape(q)}</a><div class="book-copy">${escape(entryText(data.answers[i]) || (data.skipped[i] ? "Skipped" : "Open question"))}</div></div>`).join("")}</details>
  ${prompts.map((prompt,i)=>`<div class="field"><label for="synthesis-${i}">${escape(prompt)}</label><textarea id="synthesis-${i}" data-synthesis="${i}" maxlength="16000">${escape(entryText(data.synthesis[i]))}</textarea></div>`).join("")}
  <div class="field"><label for="application">When could you put one of these principles into practice?</label><textarea id="application" data-synthesis="${prompts.length}">${escape(entryText(data.synthesis[prompts.length]))}</textarea></div>
  ${button("Continue to reflection →",`#reflect/${domain.id}`)}
  </section>`;
}

function sourcesOf(domain) {
  const data=chapter(domain.id);
  const synthesisPrompts=[...domain.synthesis,domain.rule,...universal,"When could you put one of these principles into practice?"];
  return [
    ...domain.questions.map((prompt,i)=>({id:`q${i}`,prompt,text:entryText(data.answers[i])})),
    ...synthesisPrompts.map((prompt,i)=>({id:`s${i}`,prompt,text:entryText(data.synthesis[i])}))
  ].filter(source => source.text.trim());
}
function renderSources(sources) {
  return sources.length ? `<details><summary>Supporting answers (${sources.length})</summary>${sources.map(source=>`<p><strong>${escape(source.prompt)}</strong><br>${escape(source.text)}</p>`).join("")}</details>` : "";
}
function reflectionMinimum(domain) {
  return domain.id===4 ? 15 : Math.max(8,Math.ceil(domain.questions.length*0.75));
}
function reviewReady(data) {
  return Boolean(data.review?.followUps.length && data.review.followUps.every((_,i)=>data.review.replies[i]?.trim() || data.review.skipped[i]) &&
    data.insights.filter(item=>item.round===data.review.round).every(item=>item.status!=="pending"));
}
function reviewRevision(data) {
  return JSON.stringify([data.review,data.insights.filter(item=>item.round===data.review?.round)]);
}
function reviewPanel(domain,data,sources) {
  const minimum=reflectionMinimum(domain);
  const written=sources.filter(source=>source.id.startsWith("q")).length;
  if(written<minimum) return `<div class="panel"><h3>Give the themes time to emerge</h3><p>${written} of ${minimum} written answers needed for guided synthesis. You can skip any prompt and write your own principles anytime.</p>${progress(written,minimum)}${button("Return to questions",`#write/${domain.id}/0`,true)}</div>`;
  const review=data.review;
  if(!review) return `<div class="panel"><h3>Find emerging themes</h3><p>Review possible themes and follow-up questions before drafting a chapter.</p><label class="check"><input type="checkbox" id="ai-consent"> Send this chapter’s written answers to the configured AI provider.</label><div class="actions field">${action("Explore themes with AI","generate-themes")}${action("Explore on this device","local-reflect",true)}</div><p id="ai-status" role="status"></p></div>`;
  return `<div class="panel"><h3>Explore what’s still unresolved</h3><p>Respond or skip each question. Review each theme above, and add any corrections you want the draft to reflect.</p>
  ${review.followUps.map((question,i)=>`<div class="field"><label for="follow-${i}">${escape(question)}</label><textarea id="follow-${i}" data-review-reply="${i}" maxlength="4000">${escape(review.replies[i] || "")}</textarea><label class="check"><input type="checkbox" data-review-skip="${i}" ${review.skipped[i]?"checked":""}> Skip this follow-up</label></div>`).join("")}
  <label class="check"><input type="checkbox" id="confirm-review" ${review.confirmed?"checked":""}> I’ve reviewed the themes, follow-ups and any corrections.</label>
  <label class="check"><input type="checkbox" id="ai-consent"> Send my chapter answers, follow-ups and reviewed interpretations to the configured AI provider.</label>
  <div class="actions field">${action("Draft my chapter with AI","generate-chapter")}${action("Write my own rule","add-rule",true)}</div><p id="ai-status" role="status"></p></div>`;
}
function reflection(domain) {
  const data=chapter(domain.id), sources=sourcesOf(domain);
  return `<section class="page narrow domain ${palettes[domain.id-1]}" data-domain="${domain.id}">
    <div class="toolbar"><a class="text-link" href="#write/${domain.id}/${domain.questions.length}">← Back to synthesis</a><a class="text-link" href="#chapters">All chapters</a></div>
    ${heading(`Reflection · Chapter ${pad(domain.id)}`,"Make sense of what you wrote.","Explore themes, sit with the follow-up questions, and decide what feels true before you draft this chapter.")}
    ${data.insights.map((item,i)=>`<article class="panel"><span class="meta">${escape(item.type)} · ${escape(item.origin || "AI suggestion")}</span><div class="field"><label for="insight-${i}">Observation</label><textarea id="insight-${i}" data-insight="${i}">${escape(item.text)}</textarea></div>
      ${renderSources(item.sources)}<label>Does this sound like you? <select data-insight-status="${i}">${Object.entries({pending:"Review",approved:"Yes, this feels accurate.",refine:"Partly. I want to refine it.",rejected:"No, that’s not what I meant.",uncertain:"I’m still figuring it out."}).map(([value,label])=>`<option value="${value}" ${item.status===value ? "selected" : ""}>${label}</option>`).join("")}</select></label><details><summary>Add a correction</summary><textarea aria-label="Correction" data-correction="${i}">${escape(item.correction || "")}</textarea></details>${action("Make an insight card",`share-insight-${i}`,true)}</article>`).join("")}
    ${reviewPanel(domain,data,sources)}
    ${data.draftOutline?.length ? `<div class="panel"><h3>Chapter draft notes</h3>${data.draftOutline.map(item=>`<div class="field"><label for="outline-${item.kind}">${escape(item.kind)}</label><textarea id="outline-${item.kind}" data-outline="${escape(item.kind)}">${escape(item.text)}</textarea>${renderSources(item.sources)}</div>`).join("")}${action("Approve notes for my book","approve-outline")}${data.outlineApproved ? "<p>Added to your book.</p>" : ""}</div>` : ""}
    ${data.rules.map((rule,i)=>ruleEditor(rule,i)).join("")}
    ${data.rules.filter(rule=>rule.status==="approved").length>1 ? action("Share selected chapter rules","share-chapter",true) : ""}
    <div class="panel"><h3>Rank the values that matter here</h3><p class="muted">Add values, then drag them into order or use the arrow buttons.</p>
      <div class="actions"><select id="values" aria-label="Value to add">${values.filter(value=>!data.ranked.includes(value)).map(value=>`<option>${value}</option>`).join("")}</select>${action("Add value","add-value",true)}</div>
      <ol class="rules">${data.ranked.map((value,i)=>`<li draggable="true" data-rank="${i}">${i+1}. ${escape(value)} <span class="actions">${i ? action("↑",`rank-up-${i}`,true) : ""}${i<data.ranked.length-1 ? action("↓",`rank-down-${i}`,true) : ""}${action("Remove",`rank-remove-${i}`,true)}</span></li>`).join("")}</ol></div>
    <div class="question-nav">${action("Write my own rule","add-rule",true)}${action("Finish reflection →","finish")}</div>
  </section>`;
}
function ruleEditor(rule,i) {
  return `<article class="panel"><p class="meta">${escape(rule.origin)} · ${escape(rule.status)}</p>
  <div class="field"><label for="rule-title-${i}">Title</label><input id="rule-title-${i}" data-rule="${i}" data-key="title" value="${escape(rule.title)}"></div>
  <div class="field"><label for="rule-text-${i}">My rule</label><textarea id="rule-text-${i}" data-rule="${i}" data-key="text">${escape(rule.text)}</textarea></div>
    ${rule.why ? `<p><strong>Why this rule</strong><br>${escape(rule.why)}</p>` : ""}${rule.apply ? `<p><strong>How I could apply it</strong><br>${escape(rule.apply)}</p>` : ""}
  ${renderSources(rule.sources)}<div class="actions">${action("Approve",`approve-${i}`)}${action("Reject",`reject-${i}`,true)}${action("Delete",`delete-rule-${i}`,true)}${rule.status==="approved" ? action("Make a share card",`share-${i}`,true) : ""}</div></article>`;
}
function localReflection(domain) {
  const data=chapter(domain.id), sources=sourcesOf(domain), insights=[];
  for(const value of values) {
    const matches=sources.filter(source=>new RegExp(`\\b${value}\\b`,"i").test(source.text));
    if(matches.length>=2) insights.push({type:"Recurring theme",text:`You mentioned ${value.toLowerCase()} in ${matches.length} answers. What place does it have in the decisions you’re making?`,sources:matches});
  }
  const inherited=sources.filter(source=>/my parents (want|think|expect)|everyone my age|supposed to|people will judge|expected to/i.test(source.text));
  if(inherited.length) insights.push({type:"Possible inherited expectation",text:"Does this reflect something you genuinely believe, or something you have learned to expect from yourself?",sources:inherited});
  const tension=sources.find(source=>/\b(but|however|although)\b/i.test(source.text));
  if(tension) insights.push({type:"A possible trade-off",text:"You described more than one side of a choice. What matters to you on each side?",sources:[tension]});
  if(!insights.length) insights.push({type:"A question worth exploring",text:"There isn’t enough repeated language to suggest a theme. Which sentence would you most want to keep thinking about?",sources:sources.slice(0,3)});
  const followUps=[...new Set([...insights.map(item=>promptFor(item.sources[0].text)), "Which priority would you protect if two of these needs conflicted?"] )].slice(0,3);
  setReview(data,insights.slice(0,5).map(item=>({...item,origin:"On-device prompt"})),followUps);
  save(); render(false);
}
function setReview(data,insights,followUps) {
  const round=crypto.randomUUID?.() || String(Date.now());
  data.review={round,followUps,replies:{},skipped:{},confirmed:false};
  data.insights=data.insights.filter(item=>!item.round || item.status==="approved").concat(insights.map(item=>({...item,round,status:"pending"})));
}
async function generateAI(domain,phase,control) {
  const status=document.querySelector("#ai-status");
  const data=chapter(domain.id), sources=sourcesOf(domain), generation=renderCount;
  if(phase==="draft" && (!data.review?.confirmed || !reviewReady(data))) { status.textContent="Review each theme, answer or skip each follow-up, then confirm your review."; return; }
  if(!document.querySelector("#ai-consent")?.checked) { status.textContent="Confirm that you want to send this chapter’s writing for this request."; return; }
  const reviewed=phase==="draft" ? data.insights.filter(item=>item.round===data.review.round).map(({text,status,correction})=>({text,status,correction:correction || ""})) : [];
  const followUps=phase==="draft" ? data.review.followUps.map((prompt,i)=>({id:`f${i}`,prompt,text:data.review.replies[i]?.trim() || ""})) : [];
  const evidence=sources.concat(followUps.filter(item=>item.text));
  const revision=phase==="draft" ? reviewRevision(data) : "";
  const payloadBody=JSON.stringify({chapter:domain.name,phase,sources,reviewed,followUps,confirmed:phase==="draft" && data.review.confirmed});
  control.disabled=true; status.textContent="Reading your responses…";
  try {
    if(location.protocol==="file:") throw new Error("Start the optional AI server to enable AI reflection.");
    const response=await fetch(new URL("api/reflect",location.href),{method:"POST",headers:{"Content-Type":"application/json"},body:payloadBody,signal:AbortSignal.timeout(90000)});
    if(!response.headers.get("content-type")?.includes("application/json")) throw new Error("Start the optional AI server to enable AI reflection.");
    const payload=await response.json();
    if(!response.ok) throw new Error(payload.error || "The reflection could not be generated. Try again.");
    if(generation!==renderCount) return;
    if(phase==="draft" && reviewRevision(data)!==revision) { status.textContent="Your review changed while the draft was running. Confirm it and try again."; return; }
    const records = ids => evidence.filter(source=>Array.isArray(ids) && ids.includes(source.id));
    if(phase==="themes") {
      const suggestions=payload.insights.map(item=>({type:item.type,text:item.text,sources:records(item.sourceIds),origin:"AI suggestion"})).filter(item=>item.sources.length);
      setReview(data,suggestions,payload.followUps.length ? payload.followUps : ["Which part of your answers would you like to understand better?"]);
    } else {
      const drafts=payload.rules.map(item=>({title:item.title,text:item.text,why:item.why,apply:item.apply,sources:records(item.sourceIds),status:"pending",origin:"AI suggestion",history:[]})).filter(item=>item.sources.length);
      data.rules=data.rules.filter(item=>item.status!=="pending" || item.origin!=="AI suggestion").concat(drafts);
      data.draftOutline=payload.outline.map(item=>({...item,sources:records(item.sourceIds)})).filter(item=>item.sources.length);
      data.outlineApproved=false;
    }
    save(); render(false);
    notify(phase==="themes" ? "Your follow-up questions are ready." : "Review your chapter draft before adding it to your book.");
  } catch(error) { status.textContent=error.message; }
  finally { control.disabled=false; }
}

function approvedRules() {
  return domains.flatMap(domain => (state.chapters[domain.id]?.rules || []).filter(rule=>rule.status==="approved" && rule.text.trim()).map(rule=>({rule,domain})));
}
function livePreview() {
  const rules=approvedRules();
  const explored=domains.filter(domain=>count(domain)>0 || state.chapters[domain.id]?.complete).length;
  return `<article class="live-preview"><div><p class="eyebrow">Your rulebook · In progress</p><h2>A life of <em>my own.</em></h2><p>${explored} of 12 chapters explored · ${rules.length} approved ${rules.length===1 ? "principle" : "principles"}</p>${button("Open my rulebook ↗","#book")}</div><div class="preview-principles">${rules.length ? rules.slice(0,3).map(({rule,domain})=>`<div><p class="meta">${escape(rule.title || domain.name)}</p><blockquote>“${escape(rule.text)}”</blockquote></div>`).join("") : "<p>Each principle you approve appears here. Your book will evolve as you explore more chapters.</p>"}</div></article>`;
}
function quoteRule(rule) {
  return `<li><strong>${escape(rule.title || "My principle")}</strong><p class="book-copy">${escape(rule.text)}</p><small>${escape(rule.origin)}</small><div class="no-print">${renderSources(rule.sources)}</div></li>`;
}
function bookPage(snapshot) {
  const settings=snapshot?.settings || state.book;
  const order=settings.order || bookTitles.map((_,i)=>i);
  const style=`${["sage","clay"].includes(settings.theme) ? settings.theme : ""} ${settings.font==="modern" ? "modern" : ""}`;
  const all=snapshot?.rules || approvedRules();
  const name=snapshot?.name ?? state.name;
  const ranks=snapshot?.ranks || [...new Set(domains.flatMap(domain=>state.chapters[domain.id]?.ranked || []))];
  const aspects=snapshot?.aspects || allAspects();
  const outlines=snapshot ? snapshot.outlines || [] : approvedOutlines();
  const bySection = i => all.filter(({domain})=>(bookDomains[i] || []).includes(domain.id));
  const textFor = entries => entries.map(entry=>`<p class="book-copy">${escape(entry)}</p>`).join("");
  const sections=order.map((i,position)=>{
    const rules=bySection(i);
    const extras=[
      ranks.length ? `<p><strong>Values I chose</strong><br>${ranks.map(escape).join(" · ")}</p>` : "",
      "", "", "", "", "",
      textFor(aspects.limits),
      `<ol>${decisions.map(question=>`<li>${question}</li>`).join("")}</ol>${all.length ? `<p>Which of my principles applies here? Start with “${escape(all[0].rule.title || all[0].rule.text)}”.</p>` : ""}`,
      textFor(aspects.open),
      all.length ? `<p>Dear future me,</p><p>These are principles I chose to keep close:</p>${textFor(all.slice(0,4).map(({rule})=>rule.text))}${textFor(aspects.open.slice(0,1))}<p>${escape(name || "My earlier self")}</p>` : ""
    ][i];
    const custom=settings.notes?.[i];
    const notes=outlines.filter(item=>(bookDomains[i] || []).includes(item.domain));
    return `<article class="book-paper ${style}"><p class="meta">Chapter ${pad(position+1)}</p><h2>${escape(settings.titles?.[i] || bookTitles[i])}</h2>
    ${custom !== undefined ? `<p class="book-copy">${escape(custom)}</p>` : `${extras || ""}${rules.length ? `<ul class="rules">${rules.map(({rule})=>quoteRule(rule)).join("")}</ul>` : !extras && !notes.length ? "<p class='muted'>Space for what you discover next.</p>" : ""}${notes.map(item=>`<div><strong>${escape(item.kind)}</strong><p class="book-copy">${escape(item.text)}</p></div>`).join("")}`}
    ${!snapshot ? `<div class="actions no-print">${action("Edit chapter",`edit-book-${i}`,true)}${custom!==undefined ? action("Rebuild from approved content",`rebuild-${i}`,true) : ""}${position ? action("Move earlier",`book-up-${position}`,true) : ""}${position<order.length-1 ? action("Move later",`book-down-${position}`,true) : ""}</div>` : ""}</article>`;
  }).join("");
  return `<section class="page wrap book-page">
  <div class="no-print">${heading("Your personal rulebook",snapshot ? "A saved edition." : "Your thoughts have become your principles.",snapshot ? escape(snapshot.date.slice(0,10)) : "Build a partial edition anytime. Your approved rules appear in the book as you write them.")}
  <div class="toolbar"><div class="actions">${action("Print / Save as PDF","print")}${snapshot ? button("Back to current edition","#book",true) : action("Save a version","version",true)}${!snapshot ? action("Customize cover","cover",true) : ""}${!snapshot ? button("Keep reflecting","#chapters",true) : ""}</div>
  ${!snapshot ? `<label>Theme <select id="book-theme">${["ivory","sage","clay"].map(item=>`<option ${(settings.theme||"ivory")===item?"selected":""}>${item}</option>`).join("")}</select></label><label>Typography <select id="book-font"><option value="editorial">Editorial</option><option value="modern" ${settings.font==="modern"?"selected":""}>Modern</option></select></label>` : ""}</div>
  ${!snapshot && state.versions.length ? `<p>Saved editions · ${state.versions.map((version,i)=>`<a class="text-link" href="#book/${i}">${i+1} (${escape(version.date.slice(0,10))})</a>`).join(" · ")}</p>` : ""}
  ${!snapshot && all.length ? `<details><summary>Manage approved rules and sharing</summary><ul>${all.map(({rule,domain})=>`<li>${escape(rule.title || rule.text)} · <a class="text-link" href="#reflect/${domain.id}">Review, delete or share</a></li>`).join("")}</ul></details>` : ""}</div>
  <article class="book-paper book-cover ${style}"><span class="glyph" aria-hidden="true">✳</span><p class="meta">${name ? `Written by ${escape(name)}` : "Written by me"}</p><h2>${escape(settings.cover || "My Personal Rulebook")}</h2><p>${escape(settings.subtitle || "A collection of principles, priorities and decisions that reflect the life I want to build.")}</p></article>
  <article class="book-paper ${style}"><p class="meta">Introduction</p><h2>What I choose to live by</h2>${settings.intro !== undefined ? textFor([settings.intro]) : all.length ? textFor(all.slice(0,3).map(({rule})=>rule.text)) : "<p>A place to put my personal philosophy into words as I reflect.</p>"}</article>
  ${sections}
  <article class="book-paper ${style}"><p class="meta">A living document</p><p class="book-copy">${closing}</p><p>Your rulebook is not a rulebook for the rest of your life.</p><p>It is a reflection of the person you are today, the things you believe in, and the life you are choosing to build.</p><p>You can change it. You can challenge it. You can rewrite it.</p><p>But from this point forward, try not to live entirely by someone else’s rules.</p><h2>This is your life. <em>Write your own rules.</em></h2></article></section>`;
}
function approvedOutlines() {
  return domains.flatMap(domain=>{
    const data=state.chapters[domain.id];
    if(!data?.outlineApproved) return [];
    return data.draftOutline.filter(item=>item.text.trim()).map(item=>({domain:domain.id,kind:item.kind,text:item.text}));
  });
}
function allAspects() {
  const limits=[],open=[];
  for(const domain of domains) {
    const synthesis=state.chapters[domain.id]?.synthesis;
    if(!synthesis) continue;
    const offset=domain.synthesis.length+1;
    for(const index of [2,3,4,5]) {
      const entry=entryText(synthesis[offset+index]).trim();
      if(entry) limits.push(entry);
    }
    const uncertain=entryText(synthesis[offset+6]).trim();
    if(uncertain) open.push(uncertain);
  }
  return {limits,open};
}
function privacy() {
  return `<section class="page narrow">${heading("Privacy & data","Your writing belongs to you.")}
  <p>${account ? "Your journal is saved to this account. Unsynced changes can be stored temporarily in this browser so that you can recover them after signing in again. People with access to this browser profile may be able to read those drafts." : "Guest work, saved editions and activity counts are stored in this browser. Anyone with access to this browser profile may be able to read them. Export a copy before clearing browser data or switching devices."}</p>
  <p>Each AI request asks for consent. Theme exploration sends written chapter answers. Chapter drafting also sends the reviewed observations, corrections and follow-up responses. The configured provider’s handling and retention terms apply.</p>
  <p>Share cards include a question, an approved rule, or the reflection text you choose to enter, plus optional attribution. Your private source answers stay in your workspace. Anyone who receives a card or link can keep a copy.</p>
  <div class="actions">${action("Export my data","export")}${account ? action("Delete my account","account-delete",true) : action("Delete local data","delete-data",true)}</div>
  <details class="panel"><summary>Activity counts on this device</summary><p>These counts contain event names and totals. They are included in your export.</p><ul>${Object.entries(state.events).map(([key,value])=>`<li>${escape(key)} · ${value}</li>`).join("")}</ul></details></section>`;
}
let sharedRule;
function shareDialog(item,kind="rule") {
  sharedRule={text:kind==="insight" ? "" : item.text,kind};
  openDialog(`<h2>Make a ${kind==="insight" ? "reflection" : kind} card</h2><p>Review the text before exporting or copying a link. Anyone who receives the card or link can keep a copy.</p>
  ${kind==="insight" ? '<div class="field"><label for="share-text">What would you like to share?</label><textarea id="share-text" maxlength="1200" placeholder="Write the part you’re comfortable sharing in your own words."></textarea></div>' : ""}
  <div class="share-preview"></div>
  <div class="actions"><label>Color <select id="share-color"><option value="ivory">Ivory</option><option value="sage">Sage</option><option value="clay">Clay</option></select></label><label>Typography <select id="share-font"><option value="serif">Serif</option><option value="sans">Sans serif</option></select></label><label>Layout <select id="share-layout"><option value="square">Square post</option><option value="story">Story</option></select></label></div>
  <label class="check"><input type="checkbox" id="share-brand" checked> Include product branding</label><label class="check"><input type="checkbox" id="share-name"> Include my display name</label>
  <div class="actions field">${action("Download PNG","share-image")}${action("Copy card link","share-link",true)}</div>`);
  updatePreview();
}
const colors={ivory:"#f6f0df",sage:"#dce4d0",clay:"#eed0bf"};
function shareSettings() {
  const opt=id=>dialog.querySelector(id);
  return {color:colors[opt("#share-color").value],font:opt("#share-font").value,story:opt("#share-layout").value==="story",brand:opt("#share-brand").checked,name:opt("#share-name").checked ? state.name : ""};
}
function updatePreview() {
  const preview=dialog.querySelector(".share-preview");
  if(!preview) return;
  const options=shareSettings();
  preview.style.background=options.color;
  preview.style.fontFamily=options.font==="serif" ? "var(--serif)" : "var(--sans)";
  preview.innerHTML=`<span>${escape(sharedRule.text || "Your card preview")}</span><small>${escape(options.name)}${options.name && options.brand ? " · " : ""}${options.brand ? "Created with The Personal Rulebook." : ""}</small>`;
}
function cardImage() {
  if(!sharedRule.text.trim()) { notify("Add the text you want to share first."); return; }
  const options=shareSettings();
  const canvas=document.createElement("canvas");
  canvas.width=1080; canvas.height=options.story ? 1920 : 1080;
  const ctx=canvas.getContext("2d");
  const gradient=ctx.createLinearGradient(0,0,canvas.width,canvas.height);
  gradient.addColorStop(0,options.color);
  gradient.addColorStop(1,"#e7dcff");
  ctx.fillStyle=gradient; ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle="#232451"; ctx.textAlign="center";
  const text=sharedRule.text.trim();
  let size=66, lines=[];
  do {
    ctx.font=`${size}px ${options.font==="serif" ? "Georgia" : "sans-serif"}`;
    lines=[];
    let line="";
    for(const word of text.split(/\s+/)) {
      if(ctx.measureText(line ? line+" "+word : word).width>850 && line) { lines.push(line); line=word; }
      else line=line ? line+" "+word : word;
    }
    if(line) lines.push(line);
    if(lines.length * size * 1.24 < canvas.height-260 || size<=16) break;
    size-=2;
  } while(true);
  const spacing=size*1.24;
  lines.forEach((line,i)=>ctx.fillText(line,540,(canvas.height-(lines.length-1)*spacing)/2+i*spacing,880));
  ctx.font="24px sans-serif";
  ctx.fillText([options.name, options.brand ? "Created with The Personal Rulebook." : ""].filter(Boolean).join(" · "),540,canvas.height-80,900);
  canvas.toBlob(blob=>{if(blob) download(blob,"personal-rulebook-card.png","image/png");},"image/png");
  track("share_card_exported");
}
async function copyLink() {
  if(!sharedRule.text.trim()) { notify("Add the text you want to share first."); return; }
  const options=shareSettings();
  if(!/^https?:$/.test(location.protocol) || ["localhost","127.0.0.1","[::1]"].includes(location.hostname)) {
    notify("Host the site at a shared web address to create a link.");
    return;
  }
  const link=new URL(location.href);
  link.hash="shared/"+encodeURIComponent(JSON.stringify({text:sharedRule.text,name:options.name,brand:options.brand}));
  try { await navigator.clipboard.writeText(link.href); notify("Card link copied."); track("share_link_copied"); }
  catch { openDialog(`<h2>Copy your rule link</h2><textarea aria-label="Share link" readonly>${escape(link.href)}</textarea>`); }
}
function shareChapter(domain) {
  const items=chapter(domain.id).rules.filter(rule=>rule.status==="approved" && rule.text.trim());
  openDialog(`<h2>Share chapter rules</h2><p>Choose the approved principles you want to include in the link. Anyone who has the link can copy them.</p>
  <form id="share-chapter-form" data-id="${domain.id}">${items.map((rule,i)=>`<label class="check field"><input type="checkbox" name="rule" value="${i}"> ${escape(rule.title || rule.text)}</label>`).join("")}
  <label class="check"><input type="checkbox" name="attribution"> Include my display name</label>
  <div class="field"><button class="button">Copy chapter link</button></div></form>`);
}
function dailyQuestion() {
  const day=Math.floor(Date.now()/86400000);
  const domain=domains[day%domains.length];
  const index=Math.floor(day/domains.length)%domain.questions.length;
  return {domain,index,text:domain.questions[index]};
}
function challenge() {
  const {domain,index,text}=dailyQuestion();
  return `<section class="page narrow">${heading("The rulebook challenge","One question a day.","One principle at a time. Come back whenever a question sounds worth sitting with.")}
  <div class="panel"><p class="meta">${domain.name}</p><h2>${escape(text)}</h2><div class="actions field">${button("Reflect on this question →",`#write/${domain.id}/${index}`)}${action("Copy the question","challenge-copy",true)}</div></div>
  <p>Know someone who is figuring life out? Send them an invitation to start their own rulebook.</p>${action("Copy an invitation","invite",true)}</section>`;
}
async function copyText(value, message) {
  try { await navigator.clipboard.writeText(value); notify(message); }
  catch { openDialog(`<h2>Copy this text</h2><textarea aria-label="Text to copy" readonly>${escape(value)}</textarea>`); }
}
function sharedPage(fragment) {
  try {
    const item=JSON.parse(decodeURIComponent(fragment));
    if(Array.isArray(item.rules) && typeof item.chapter==="string" && item.rules.length && item.rules.every(rule=>typeof rule==="string")) {
      return `<section class="page narrow"><article class="book-paper"><p class="eyebrow">Shared chapter</p><h1>${escape(item.chapter)}</h1><p>${escape(item.name || "")}</p><ul class="rules">${item.rules.map(rule=>`<li class="book-copy">${escape(rule)}</li>`).join("")}</ul><small>Created with The Personal Rulebook.</small></article>${button("Write your own rulebook →","#intro")}</section>`;
    }
    if(typeof item.text!=="string") throw new Error("Missing rule");
    return `<section class="page narrow center"><article class="book-paper"><span class="glyph" aria-hidden="true">✳</span><h1>${escape(item.text)}</h1><p>${escape(item.name || "")}</p>${item.brand ? "<p>Created with The Personal Rulebook.</p>" : ""}</article>${button("Write your own rulebook →","#intro")}</section>`;
  } catch { return `<section class="page narrow">${heading("Shared principle","This rule link is incomplete.")}${button("Go home","#home")}</section>`; }
}
function render(resetScroll=true) {
  renderCount++;
  const route=location.hash.slice(1)||"home";
  const [page,key,step]=route.split("/");
  const domain=domains.find(item=>item.id===Number(key));
  switch(page) {
    case "intro":main.innerHTML=intro();break;
    case "account":main.innerHTML=accountPage(key);break;
    case "audit":main.innerHTML=audit();break;
    case "chapters":main.innerHTML=explorer();break;
    case "write":main.innerHTML=domain ? writing(domain,/^\d+$/.test(step) ? Number(step) : 0) : explorer();break;
    case "starter":main.innerHTML=domain ? starter(domain) : explorer();break;
    case "reflect":main.innerHTML=domain ? reflection(domain) : explorer();break;
    case "book":main.innerHTML=bookPage(state.versions[key]);break;
    case "privacy":main.innerHTML=privacy();break;
    case "challenge":main.innerHTML=challenge();break;
    case "shared":main.innerHTML=sharedPage(route.slice(7));break;
    default:main.innerHTML=landing();
  }
  updateAccountUI();
  if(resetScroll) {
    if(["experience","areas","reading"].includes(page)) {
      requestAnimationFrame(()=>document.getElementById(page)?.scrollIntoView());
    } else if(page==="reflect" && step==="starter" && domain) {
      const index=state.chapters[domain.id]?.rules.findIndex(rule=>rule.fromStarter);
      requestAnimationFrame(()=>document.getElementById(`rule-text-${index}`)?.focus());
    }
    else { window.scrollTo({top:0,behavior:"instant"}); main.focus({preventScroll:true}); }
  }
}
function activeDomain() {
  return domains.find(domain=>domain.id===Number(main.querySelector("[data-domain]")?.dataset.domain));
}
function refreshSave() {
  const status=document.querySelector("#save-status");
  const saved=save();
  if(status) status.textContent=account ? accountStatus() : saved ? "Saved on this device" : "Couldn’t save · export to keep a copy";
}
main.addEventListener("input",event=>{
  const field=event.target, domain=activeDomain();
  if(!domain) return;
  const data=chapter(domain.id);
  if(field.dataset.starter!==undefined) {
    write(data.starter ||= {},field.dataset.starter,field.value);
    state.started=true;
    state.last=`#starter/${domain.id}`;
  } else if(field.id==="answer") {
    const index=Number(field.closest("[data-index]").dataset.index);
    if(entryText(data.answers[index])!==field.value) delete data.review;
    write(data.answers,index,field.value);
    if(field.value.trim()) delete data.skipped[index];
    document.querySelector("#follow-up").textContent=promptFor(field.value);
    document.querySelector("#question-progress").innerHTML=progress(count(domain),domain.questions.length);
  } else if(field.dataset.synthesis!==undefined) {
    if(entryText(data.synthesis[field.dataset.synthesis])!==field.value) delete data.review;
    write(data.synthesis,field.dataset.synthesis,field.value);
  }
  else if(field.dataset.insight!==undefined) {
    const item=data.insights[field.dataset.insight];
    item.text=field.value;
    if(item.status==="approved") {
      item.status="pending";
      main.querySelector(`[data-insight-status="${field.dataset.insight}"]`).value="pending";
    }
  }
  else if(field.dataset.correction!==undefined) data.insights[field.dataset.correction].correction=field.value;
  else if(field.dataset.reviewReply!==undefined) data.review.replies[field.dataset.reviewReply]=field.value;
  else if(field.dataset.outline!==undefined) {
    data.draftOutline.find(item=>item.kind===field.dataset.outline).text=field.value;
    data.outlineApproved=false;
  }
  else if(field.dataset.rule!==undefined) {
    const rule=data.rules[field.dataset.rule];
    const key=field.dataset.key;
    if(rule[key]!==field.value && (rule.status==="approved" || rule.status==="rejected")) rule.history.push({key,text:rule[key],date:new Date().toISOString()});
    rule[key]=field.value;
    if(key==="text" && rule.fromStarter) write(data.starter ||= {},"rule",field.value);
    rule.status="pending";
    field.closest("article").querySelector(".meta").textContent=`${rule.origin} · ${rule.status}`;
    const share=field.closest("article").querySelector('[data-action^="share-"]');
    if(share) share.hidden=true;
  } else return;
  if(data.review && (field.dataset.insight!==undefined || field.dataset.correction!==undefined || field.dataset.reviewReply!==undefined)) {
    data.review.confirmed=false;
    document.querySelector("#confirm-review").checked=false;
  }
  refreshSave();
});
main.addEventListener("change",event=>{
  const field=event.target;
  if(field.dataset.audit) {
    const item=state.audit[field.dataset.audit] ||= {};
    item.selected=field.checked;
    main.querySelector(`[data-clarity="${field.dataset.audit}"]`).hidden=!field.checked;
  } else if(field.dataset.clarity) {
    (state.audit[field.dataset.clarity] ||= {}).clarity=Number(field.value);
  } else if(field.id==="jump-question") location.hash=`write/${activeDomain().id}/${field.value}`;
  else if(field.id==="confirm-review") chapter(activeDomain().id).review.confirmed=field.checked;
  else if(field.dataset.reviewSkip!==undefined) {
    const review=chapter(activeDomain().id).review;
    review.skipped[field.dataset.reviewSkip]=field.checked;
    review.confirmed=false;
    document.querySelector("#confirm-review").checked=false;
  }
  else if(field.dataset.insightStatus!==undefined) {
    const data=chapter(activeDomain().id);
    data.insights[field.dataset.insightStatus].status=field.value;
    if(data.review) {
      data.review.confirmed=false;
      document.querySelector("#confirm-review").checked=false;
    }
    track(`insight_${field.value}`);
  } else if(field.id==="book-theme" || field.id==="book-font") {
    state.book[field.id.slice(5)]=field.value;
    save(); render(false); document.getElementById(field.id).focus();
  }
  save();
});
document.addEventListener("submit",event=>{
  const form=event.target;
  if(["account-auth","account-profile","account-delete"].includes(form.id)) {
    event.preventDefault();
    submitAccountForm(form);
  } else if(form.id==="intro-form") {
    event.preventDefault();
    const fields=new FormData(form);
    state.name=fields.get("displayName").trim() || (account ? state.name : ""); state.stage=fields.get("stage"); state.started=true;
    track("onboarding_completed"); location.hash="audit";
  } else if(form.id==="starter-form") {
    event.preventDefault();
    const domain=activeDomain();
    const text=String(new FormData(form).get("principle") || "").trim();
    if(!text) {
      document.getElementById("starter-rule").focus();
      notify("Write a principle before reviewing it.");
      return;
    }
    const data=chapter(domain.id);
    const guide=starterGuides[domain.id-1];
    const sources=guide.prompts.flatMap((prompt,i)=>{
      const answer=entryText(data.starter?.[i]).trim();
      return answer ? [{id:`starter-${i}`,prompt,text:answer}] : [];
    });
    const existing=data.rules.find(rule=>rule.fromStarter);
    if(existing) {
      if(existing.text!==text) {
        existing.history.push({key:"text",text:existing.text,date:new Date().toISOString()});
        existing.text=text;
        existing.status="pending";
      }
      existing.sources=sources;
    } else {
      data.rules.push({title:domain.name,text,sources,origin:"Written by you",status:"pending",history:[],fromStarter:true});
    }
    write(data.starter ||= {},"rule",text);
    state.started=true;
    state.last=`#reflect/${domain.id}/starter`;
    save();
    location.hash=state.last;
  } else if(form.id==="share-chapter-form") {
    event.preventDefault();
    const domain=domains.find(item=>item.id===Number(form.dataset.id));
    const items=chapter(domain.id).rules.filter(rule=>rule.status==="approved" && rule.text.trim());
    const fields=new FormData(form);
    const rules=fields.getAll("rule").map(index=>items[Number(index)]?.text).filter(Boolean);
    if(!rules.length) { notify("Select a rule to share."); return; }
    const link=new URL(location.href);
    if(!/^https?:$/.test(link.protocol) || ["localhost","127.0.0.1","[::1]"].includes(link.hostname)) {
      notify("Host the site at a shared web address to create a link.");
      return;
    }
    link.hash="shared/"+encodeURIComponent(JSON.stringify({chapter:domain.name,rules,name:fields.has("attribution") ? state.name : ""}));
    copyText(link.href,"Chapter link copied.");
    track("share_chapter_link_created");
  } else if(form.id==="book-edit") {
    event.preventDefault();
    const fields=new FormData(form), index=form.dataset.index;
    if(index==="cover") {
      state.book.cover=fields.get("title").trim();
      state.book.subtitle=fields.get("subtitle").trim();
      state.book.intro=fields.get("content").trim();
    } else {
      (state.book.notes ||= {})[index]=fields.get("content");
      (state.book.titles ||= {})[index]=fields.get("title").trim();
    }
    save(); dialog.close(); render(false);
  }
});
function move(list,from,to) {
  if(from<0 || to<0 || from>=list.length || to>=list.length) return;
  list.splice(to,0,list.splice(from,1)[0]); save(); render(false);
}
main.addEventListener("dragstart",event=>{
  const item=event.target.closest("[data-rank]");
  if(item) event.dataTransfer.setData("text/plain",item.dataset.rank);
});
main.addEventListener("dragover",event=>{if(event.target.closest("[data-rank]")) event.preventDefault();});
main.addEventListener("drop",event=>{
  const item=event.target.closest("[data-rank]");
  const from=event.dataTransfer.getData("text/plain");
  if(item && /^\d+$/.test(from)) {event.preventDefault(); move(chapter(activeDomain().id).ranked,Number(from),Number(item.dataset.rank));}
});
function editBook(index) {
  const cover=index==="cover", settings=state.book;
  const ruleText=approvedRules().filter(({domain})=>(bookDomains[index] || []).includes(domain.id)).map(({rule})=>[rule.title,rule.text].filter(Boolean).join("\n")).join("\n\n");
  const rendered=main.querySelectorAll(".book-paper h2");
  const current=Array.from(rendered).find(heading=>heading.textContent===(settings.titles?.[index] || bookTitles[index]));
  const generated=current?.parentElement.querySelector("ol")?.innerText || "";
  openDialog(`<h2>${cover ? "Customize your cover" : "Edit chapter"}</h2><form id="book-edit" data-index="${index}">
  <div class="field"><label for="edit-title">Title</label><input id="edit-title" name="title" value="${escape(cover ? settings.cover || "My Personal Rulebook" : settings.titles?.[index] || bookTitles[index])}"></div>
  ${cover ? `<div class="field"><label for="edit-subtitle">Subtitle</label><input id="edit-subtitle" name="subtitle" value="${escape(settings.subtitle || "")}" placeholder="A collection of principles, priorities and decisions"></div>` : ""}
  <div class="field"><label for="edit-content">${cover ? "Introduction" : "Chapter text"}</label><textarea id="edit-content" name="content">${escape(cover ? settings.intro ?? approvedRules().slice(0,3).map(({rule})=>rule.text).join("\n\n") : settings.notes?.[index] ?? (ruleText || generated || Array.from(current?.parentElement.querySelectorAll("p.book-copy") || [],p=>p.textContent).join("\n\n")))}</textarea></div>
  <button class="button">Save changes</button></form>`);
}
document.addEventListener("click",event=>{
  const control=event.target.closest("[data-action]");
  if(!control) {
    if(event.target.closest('a[href="#intro"]')) track("onboarding_started");
    return;
  }
  const cmd=control.dataset.action, domain=activeDomain(), data=domain ? chapter(domain.id) : null;
  const index=Number(cmd.split("-").at(-1));
  if(cmd.startsWith("account-")) accountAction(cmd);
  else if(cmd==="audit-done") {
    state.started=true;
    for(const [id,item] of Object.entries(state.audit)) if(item.selected) track(`audit_selected_${id}`);
    track("audit_completed"); location.hash="chapters";
  } else if(cmd==="skip") {
    const i=Number(control.closest("[data-index]").dataset.index);
    if(!entryText(data.answers[i]).trim()) data.skipped[i]=true;
    save(); location.hash=`write/${domain.id}/${i+1}`;
  } else if(cmd.startsWith("choice-")) {
    const answer=document.querySelector("#answer");
    answer.value=answer.value.trim() ? answer.value+"\n"+control.textContent : control.textContent;
    answer.dispatchEvent(new Event("input",{bubbles:true})); answer.focus();
  } else if(cmd==="generate-themes" || cmd==="generate-chapter") generateAI(domain,cmd==="generate-themes" ? "themes" : "draft",control);
  else if(cmd==="local-reflect") localReflection(domain);
  else if(cmd==="approve-outline") {
    data.outlineApproved=true; save(); render(false); notify("Chapter notes added to your book.");
  }
  else if(cmd==="finish") {
    data.complete=true; state.last=null; track(`chapter_completed_${domain.id}`); location.hash="chapters"; notify("Reflection saved.");
  } else if(cmd==="add-rule") {
    data.rules.push({title:"",text:"",sources:[],origin:"Written by you",status:"pending",history:[]});
    save(); render(false); document.querySelector(`#rule-title-${data.rules.length-1}`).focus();
  } else if(cmd.startsWith("approve-") || cmd.startsWith("reject-") || cmd.startsWith("delete-rule-")) {
    if(cmd.startsWith("delete-rule-")) {
      if(!window.confirm("Delete this rule?")) return;
      data.rules.splice(index,1);
    } else if(cmd.startsWith("reject-")) data.rules[index].status="rejected";
    else {
      if(!data.rules[index].text.trim()) { notify("Write a principle before approving it."); return; }
      if(data.rules[index].status!=="approved") track("rule_approved");
      data.rules[index].status="approved";
    }
    save(); render(false);
  } else if(cmd==="add-value") {
    const value=document.querySelector("#values").value;
    if(value) data.ranked.push(value);
    save(); render(false);
  } else if(cmd.startsWith("rank-up-")) move(data.ranked,index,index-1);
  else if(cmd.startsWith("rank-down-")) move(data.ranked,index,index+1);
  else if(cmd.startsWith("rank-remove-")) {data.ranked.splice(index,1);save();render(false);}
  else if(cmd==="share-image") cardImage();
  else if(cmd==="share-link") copyLink();
  else if(cmd==="share-question") {
    const question=domain.questions[Number(control.closest("[data-index]").dataset.index)];
    shareDialog({text:question},"question");
  }
  else if(cmd.startsWith("share-insight-")) shareDialog(data.insights[index],"insight");
  else if(cmd==="share-chapter") shareChapter(domain);
  else if(cmd==="challenge-copy") copyText(dailyQuestion().text+"\n\nCreated with The Personal Rulebook.","Question copied.");
  else if(cmd==="invite") {
    const link=new URL(location.href); link.hash="intro";
    const available=/^https?:$/.test(link.protocol) && !["localhost","127.0.0.1","[::1]"].includes(link.hostname);
    copyText("One question at a time, build a rulebook for a life of your own."+ (available ? "\n"+link.href : "\nThe Personal Rulebook"),"Invitation copied.");
  }
  else if(cmd.startsWith("share-") && data?.rules[index]?.status==="approved") shareDialog(data.rules[index]);
  else if(cmd==="print") {track("print_or_pdf_opened"); window.print();}
  else if(cmd==="version") {
    const rules=approvedRules();
    const edition={settings:state.book,name:state.name,rules,aspects:allAspects(),outlines:approvedOutlines(),ranks:[...new Set(domains.flatMap(domain=>state.chapters[domain.id]?.ranked || []))],date:new Date().toISOString()};
    state.versions.push(JSON.parse(JSON.stringify(edition)));
    track(rules.length>=5 ? "edition_saved_with_five_rules" : "edition_saved");
    render(false); notify("Edition saved.");
  } else if(cmd==="cover") editBook("cover");
  else if(cmd.startsWith("edit-book-")) editBook(index);
  else if(cmd.startsWith("rebuild-")) {
    if(!window.confirm("Replace your edited chapter text with its current generated content?")) return;
    delete state.book.notes[index]; save(); render(false);
  } else if(cmd.startsWith("book-up-") || cmd.startsWith("book-down-")) {
    move(state.book.order ||= bookTitles.map((_,i)=>i),index,index+(cmd.startsWith("book-up-")?-1:1));
  } else if(cmd==="export") download(JSON.stringify(state,null,2),"personal-rulebook-data.json","application/json");
  else if(cmd==="delete-data") {
    openDialog(`<h2>Delete local data?</h2><p>This removes journal answers, drafts, approved rules, activity counts and saved editions from this browser.</p><div class="field">${action("Delete permanently","confirm-delete")}</div>`);
  } else if(cmd==="confirm-delete") {
    try {localStorage.removeItem(storageKey);}
    catch {notify("Browser storage could not be cleared.");return;}
    state=fresh(); dialog.close(); location.hash="home"; notify("Local data deleted.");
  }
});
dialog.addEventListener("change",updatePreview);
dialog.addEventListener("input",event=>{
  if(event.target.id==="share-text") { sharedRule.text=event.target.value; updatePreview(); }
});
async function initialize() {
  if(accountServer) {
    main.innerHTML='<p class="wrap page" role="status">Opening your rulebook…</p>';
    await startAccountSession();
  }
  window.addEventListener("hashchange",()=>render());
  render(["#experience","#areas","#reading"].includes(location.hash));
}
initialize();
