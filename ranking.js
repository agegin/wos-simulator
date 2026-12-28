/* ---- 配布版シンプルモード: 標準相手に対する英雄ランキング ----
   標準相手の前提: 比率と代表英雄だけ型ごとに固定し、総兵数・兵種Lv・FC・
   ステータス水準 (A/D/L/H) は自分の入力と同一にする。実在の相手の再現では
   なく、同じ強さ水準での相対比較のための物差し。候補英雄のステータスは
   本体の buildCandidateSide (遠征差分 + 専用武器差分) で作る。 */
const STD_OPPONENTS=[
  {name:"盾弓型",ratio:[48,2,50],heroes:["Magnus","Mia","Hendrik"]},
  {name:"壁型",ratio:[60,10,30],heroes:["Gatot","Fred","Blanchette"]},
  {name:"槍寄せ型",ratio:[50,40,10],heroes:["Gatot","Freya","Bradley"]},
  {name:"均等型",ratio:[34,33,33],heroes:["Magnus","Fred","Xura"]},
  {name:"弓寄せ型",ratio:[43,1,56],heroes:["Gregory","Fred","Blanchette"]}
];
let rankSlot=0;
const RANK_GEN_KEY="wosSimDistRankGenV1";
let rankGenRestored=false;
function rankGenCap(){
  const sel=document.getElementById("rankGenMax");
  if(sel&&!rankGenRestored){
    rankGenRestored=true;
    try{
      const saved=localStorage.getItem(RANK_GEN_KEY);
      if(saved!==null&&[...sel.options].some(o=>o.value===saved))sel.value=saved;
    }catch(e){}
  }
  const cap=sel?parseInt(sel.value,10)||0:0;
  return cap>0?cap:0;
}
let genCapAdjustNote="";
function heroesWithinGenCap(k,cap){
  return HERO_SLOTS[k].filter(h=>!cap||(HERO_GEN_ALL[h]||99)<=cap);
}
function applyGenCapToCurrentHeroes(cap){
  const changes=[];
  for(let k=0;k<3;k++){
    const sel=document.getElementById("h0"+SLOT_KEY[k]);
    if(sel&&sel.options){
      for(const o of sel.options)o.disabled=!!cap&&(HERO_GEN_ALL[o.value]||99)>cap;
    }
    const cur=heroState[0][k];
    if(!cap||(HERO_GEN_ALL[cur]||99)<=cap)continue;
    const allowed=heroesWithinGenCap(k,cap);
    if(!allowed.length)continue;
    const newest=Math.max(...allowed.map(h=>HERO_GEN_ALL[h]||0));
    const next=allowed.find(h=>(HERO_GEN_ALL[h]||0)===newest);
    if(sel)sel.value=next;
    onHeroChange(0,k);
    changes.push(TROOP_LABEL[k]+"枠: "+(HERO_JA[cur]||cur)+" → "+(HERO_JA[next]||next));
  }
  if(changes.length){
    genCapAdjustNote="世代フィルターに合わせて現在の英雄を自動で寄せたよ（"+changes.join("、")+"）。世代を戻しても元の英雄には自動では戻らないので、必要なら選び直してね。";
    if(typeof refreshHeroCards==="function")refreshHeroCards();
  }
  const note=document.getElementById("genCapNote");
  if(note){
    note.textContent=genCapAdjustNote||
      "世代フィルターは現在の英雄選びにも候補ランキングにも効くよ。世代を下げて現在の英雄が世代外になったら、その枠で選べる一番新しい世代の英雄へ自動で寄せるね。";
  }
  return changes;
}
function onRankGenChange(){
  const sel=document.getElementById("rankGenMax");
  try{ if(sel)localStorage.setItem(RANK_GEN_KEY,sel.value); }catch(e){}
  genCapAdjustNote="";
  applyGenCapToCurrentHeroes(rankGenCap());
  renderHeroRanking();
}
/* 現在の英雄ピッカーにも世代フィルターを効かせる（配布版は自分側だけ） */
function openPicker(s,k){
  pickerTarget=[s,k];
  const cur=document.getElementById("h"+s+SLOT_KEY[k]).value;
  const cap=s===0?rankGenCap():0;
  if(s===0)applyGenCapToCurrentHeroes(cap);
  const heroes=s===0?heroesWithinGenCap(k,cap):HERO_SLOTS[k];
  document.getElementById("pickerTitle").textContent=(s===0?"自分":"相手")+"の"+TROOP_LABEL[k]+"英雄を選ぶ"+(cap?"（第"+cap+"世代まで）":"");
  document.getElementById("pickerGrid").innerHTML=heroes.map(h=>
    `<button type="button" class="pick${h===cur?" on":""}" onclick="pickHero('${h}')">${heroIconHTML(h)}<div class="hname">${esc(HERO_JA[h]||h)}</div>${heroBadgesHTML(h,k)}</button>`).join("");
  document.getElementById("picker").style.display="flex";
}
function stdOpponentSide(own,preset){
  const total=own.N.reduce((a,x)=>a+x,0);
  return {N:countsFromRatio(total,preset.ratio),
    A:own.A.slice(),D:own.D.slice(),L:own.L.slice(),H:own.H.slice(),
    tier:own.tier.slice(),fc:own.fc.slice(),
    heroes:preset.heroes.slice(),stars:[5,5,5]};
}
function setRankSlot(k){rankSlot=k;renderHeroRanking();}
const RANK_STAR_KEY="wosSimDistRankStarV1";
const RANK_EXCL_KEY="wosSimDistRankExclV1";
let rankPremiseRestored=false;
function restoreRankPremise(){
  if(rankPremiseRestored)return;
  rankPremiseRestored=true;
  const starSel=document.getElementById("rankStarTier");
  const exclSel=document.getElementById("rankExclLv");
  try{
    const savedStar=localStorage.getItem(RANK_STAR_KEY);
    if(starSel&&savedStar!==null&&[...starSel.options].some(o=>o.value===savedStar))starSel.value=savedStar;
    const savedExcl=localStorage.getItem(RANK_EXCL_KEY);
    if(exclSel&&savedExcl!==null&&[...exclSel.options].some(o=>o.value===savedExcl))exclSel.value=savedExcl;
  }catch(e){}
}
function saveRankPremise(){
  const starSel=document.getElementById("rankStarTier");
  const exclSel=document.getElementById("rankExclLv");
  try{
    if(starSel)localStorage.setItem(RANK_STAR_KEY,starSel.value);
    if(exclSel)localStorage.setItem(RANK_EXCL_KEY,exclSel.value);
  }catch(e){}
}
function onRankPremiseChange(){saveRankPremise();renderHeroRanking();}
function matchCurrentPremise(){
  const starSel=document.getElementById("rankStarTier");
  const exclSel=document.getElementById("rankExclLv");
  /* 星の選択肢は4★(tier24)〜5★(tier30)。現在が4★未満なら4★に寄せる */
  if(starSel)starSel.value=String(Math.min(30,Math.max(24,starTier[0][rankSlot])));
  if(exclSel)exclSel.value=String(Math.min(10,Math.max(0,exclLevel[0][rankSlot])));
  onRankPremiseChange();
}
function rankPremiseTierExcl(k){
  restoreRankPremise();
  const tier=parseInt((document.getElementById("rankStarTier")||{}).value,10);
  const excl=parseInt((document.getElementById("rankExclLv")||{}).value,10);
  const t=isNaN(tier)?30:Math.min(30,Math.max(24,tier));
  const x=isNaN(excl)?6:Math.min(10,Math.max(0,excl));
  return {tier:t,excl:x,label:starLabel(t)+"・専用Lv"+x+"前提"};
}
/* ---- 「持ってない」英雄の除外（端末に保存、解除可） ---- */
const NOT_OWNED_KEY="wosSimDistNotOwnedV1";
let notOwnedSet=null;
function loadNotOwned(){
  if(notOwnedSet)return notOwnedSet;
  notOwnedSet=new Set();
  try{
    const raw=localStorage.getItem(NOT_OWNED_KEY);
    if(raw)JSON.parse(raw).forEach(h=>{if(typeof h==="string")notOwnedSet.add(h);});
  }catch(e){}
  return notOwnedSet;
}
function saveNotOwned(){
  try{localStorage.setItem(NOT_OWNED_KEY,JSON.stringify([...loadNotOwned()]));}catch(e){}
}
function isNotOwned(hero){return loadNotOwned().has(hero);}
function renderExcludedBox(){
  const el=document.getElementById("excludedBox");
  if(!el)return;
  const list=[...loadNotOwned()];
  if(!list.length){el.innerHTML="";return;}
  el.innerHTML=`<p class="note" style="text-align:left">🚫 持ってない設定で候補から除外中（${list.length}人）。解除するとランキングと最強編成探索に戻るよ。</p>`
    +`<div class="excluded-chips">`
    +list.map(h=>`<span class="excluded-chip">${esc(HERO_JA[h]||h)}（${HERO_GEN_ALL[h]||"?"}世代）`
      +`<button type="button" onclick="unmarkNotOwned('${h}')">解除</button></span>`).join("")
    +`<span class="excluded-chip"><button type="button" onclick="clearNotOwned()">全部解除</button></span>`
    +`</div>`;
}
function markNotOwned(hero,fromBest){
  loadNotOwned().add(hero);
  saveNotOwned();
  renderExcludedBox();
  renderHeroRanking();
  if(fromBest)searchBestCombo();
}
function unmarkNotOwned(hero){
  loadNotOwned().delete(hero);
  saveNotOwned();
  renderExcludedBox();
  renderHeroRanking();
}
function clearNotOwned(){
  loadNotOwned().clear();
  saveNotOwned();
  renderExcludedBox();
  renderHeroRanking();
}
/* ---- 手持ち英雄リスト（英雄ごとの星・専用Lvを端末保存） ---- */
const MY_ROSTER_KEY="wosSimDistRosterV1";
const ROSTER_MODE_KEY="wosSimDistRosterModeV1";
let myRosterCache=null;
let rosterMode=false;
let rosterTab=0;
function loadRoster(){
  if(myRosterCache)return myRosterCache;
  myRosterCache={};
  try{
    const raw=localStorage.getItem(MY_ROSTER_KEY);
    if(raw){
      const obj=JSON.parse(raw);
      if(obj&&typeof obj==="object")myRosterCache=obj;
    }
  }catch(e){}
  return myRosterCache;
}
function saveRoster(){
  try{localStorage.setItem(MY_ROSTER_KEY,JSON.stringify(loadRoster()));}catch(e){}
}
function restoreRosterMode(){
  try{rosterMode=localStorage.getItem(ROSTER_MODE_KEY)==="1";}catch(e){rosterMode=false;}
}
function rosterOwnedCount(){
  const r=loadRoster();
  return Object.keys(r).filter(h=>r[h]&&r[h].owned).length;
}
function updateRosterUI(){
  const uBtn=document.getElementById("modeUniformBtn");
  const rBtn=document.getElementById("modeRosterBtn");
  const eBtn=document.getElementById("rosterEditBtn");
  const uRow=document.getElementById("uniformPremiseRow");
  if(uBtn)uBtn.classList.toggle("on",!rosterMode);
  if(rBtn)rBtn.classList.toggle("on",rosterMode);
  if(eBtn)eBtn.textContent=`📋 手持ち登録（${rosterOwnedCount()}人）`;
  if(uRow)uRow.style.display=rosterMode?"none":"";
}
function setRosterMode(on){
  rosterMode=!!on;
  try{localStorage.setItem(ROSTER_MODE_KEY,rosterMode?"1":"0");}catch(e){}
  updateRosterUI();
  if(rosterMode&&rosterOwnedCount()===0){
    importCurrentHeroesToRoster(true);
    openRosterModal();
    return;
  }
  renderHeroRanking();
}
function fmtHeroBuild(hero,tier,excl){
  return hasExclusive(hero)?`${starLabel(tier)}/専${excl}`:starLabel(tier);
}
function heroPremiseFor(hero,fallbackPremise){
  if(rosterMode){
    const rec=loadRoster()[hero];
    if(rec&&rec.owned){
      const t=Math.min(30,Math.max(0,parseInt(rec.tier,10)||0));
      const x=hasExclusive(hero)?Math.min(10,Math.max(0,parseInt(rec.excl,10)||0)):0;
      return {tier:t,excl:x,label:fmtHeroBuild(hero,t,x)};
    }
  }
  const x=hasExclusive(hero)?fallbackPremise.excl:0;
  return {tier:fallbackPremise.tier,excl:x,label:fmtHeroBuild(hero,fallbackPremise.tier,x)};
}
function candidateHeroesForSlot(k,genCap){
  const list=heroesWithinGenCap(k,genCap).filter(h=>!isNotOwned(h));
  if(!rosterMode)return list;
  const r=loadRoster();
  return list.filter(h=>r[h]&&r[h].owned);
}
function openRosterModal(){
  rosterTab=rankSlot;
  renderRosterModal();
  const m=document.getElementById("rosterModal");
  if(m)m.style.display="flex";
}
function closeRosterModal(){
  const m=document.getElementById("rosterModal");
  if(m)m.style.display="none";
  updateRosterUI();
  renderHeroRanking();
}
function setRosterTab(k){rosterTab=k;renderRosterModal();}
function importCurrentHeroesToRoster(silent){
  const r=loadRoster();
  for(let k=0;k<3;k++){
    const h=heroState[0][k];
    r[h]={owned:true,tier:starTier[0][k],excl:exclLevel[0][k]};
  }
  saveRoster();
  updateRosterUI();
  if(!silent)renderRosterModal();
}
function toggleRosterHero(hero,checked){
  const r=loadRoster();
  if(!r[hero]){
    const p=rankPremiseTierExcl(rosterTab);
    r[hero]={owned:!!checked,tier:p.tier,excl:p.excl};
  }else{
    r[hero].owned=!!checked;
  }
  saveRoster();
  updateRosterUI();
  renderRosterModal();
}
function setRosterHeroTier(hero,val){
  const r=loadRoster();
  const t=Math.min(30,Math.max(0,parseInt(val,10)||0));
  if(!r[hero])r[hero]={owned:true,tier:t,excl:0};
  else{r[hero].tier=t;r[hero].owned=true;}
  saveRoster();
  updateRosterUI();
}
function setRosterHeroExcl(hero,val){
  const r=loadRoster();
  const x=Math.min(10,Math.max(0,parseInt(val,10)||0));
  if(!r[hero])r[hero]={owned:true,tier:30,excl:x};
  else{r[hero].excl=x;r[hero].owned=true;}
  saveRoster();
  updateRosterUI();
}
function renderRosterModal(){
  for(let k=0;k<3;k++){
    const b=document.getElementById("rosterTab"+k);
    if(b)b.classList.toggle("on",k===rosterTab);
  }
  const el=document.getElementById("rosterList");
  if(!el)return;
  const r=loadRoster();
  const defP=rankPremiseTierExcl(rosterTab);
  const list=heroesWithinGenCap(rosterTab,rankGenCap());
  const starOpts=Array.from({length:31},(_,t)=>({t,l:starLabel(t)}));
  el.innerHTML=list.map(h=>{
    const rec=r[h]||{owned:false,tier:defP.tier,excl:defP.excl};
    const owned=!!rec.owned;
    const t=Math.min(30,Math.max(0,parseInt(rec.tier,10)||0));
    const x=Math.min(10,Math.max(0,parseInt(rec.excl,10)||0));
    const sHtml=starOpts.map(o=>`<option value="${o.t}"${o.t===t?" selected":""}>${o.l}</option>`).join("");
    const xCell=hasExclusive(h)
      ?`<select aria-label="専用Lv" onchange="setRosterHeroExcl('${h}',this.value)">`
        +Array.from({length:11},(_,v)=>`<option value="${v}"${v===x?" selected":""}>専${v}</option>`).join("")
        +`</select>`
      :`<span class="roster-no-excl">−</span>`;
    return `<div class="roster-row${owned?" owned":""}">`
      +`<input type="checkbox" ${owned?"checked":""} aria-label="${esc(HERO_JA[h]||h)}を所持" onchange="toggleRosterHero('${h}',this.checked)">`
      +`<div class="roster-hero" onclick="toggleRosterHero('${h}',${!owned})">${heroIconHTML(h)}<div class="rank-hero-meta"><span class="rank-hero-name">${esc(HERO_JA[h]||h)}</span><span class="rank-gen-tag">G${HERO_GEN_ALL[h]||"?"}${HERO_RARITY[h]?"・"+HERO_RARITY[h]:""}</span></div></div>`
      +`<select aria-label="星" onchange="setRosterHeroTier('${h}',this.value)">${sHtml}</select>`
      +xCell
      +`</div>`;
  }).join("");
}
/* ---- 世代内の最強組み合わせ探索 ----
   盾・槍・弓の全組み合わせを標準相手5種で評価するのが本線。ただし
   全世代だと18×19×19=6,498組み合わせ×5相手でスマホでは重いので、
   組み合わせが729通りを超える場合は、まず1枠だけ差し替えた評価
   （他枠は現在の英雄を候補前提にそろえた状態）で各枠上位8人に
   現在の英雄を加えた範囲に絞って全組み合わせを評価する。
   上位8人外の英雄が組み合わせの相性で逆転する可能性は残る。 */
let bestCombo=null;
let bestComboSig="";
let bestSearchToken=0;
let optimalRatio=null;
let optimalRatioToken=0;
function bestComboSignature(own,premise,genCap){
  return JSON.stringify({own:own,tier:premise.tier,excl:premise.excl,genCap:genCap,
    rosterMode:rosterMode,roster:rosterMode?loadRoster():null,
    excluded:[...loadNotOwned()].sort(),
    cur:[heroState[0],starTier[0],exclLevel[0]]});
}
function comboCandidateSide(own,k,hero,premise){
  return buildCandidateSide(
    {hero:heroState[0][k],tier:starTier[0][k],excl:exclLevel[0][k],side:own},
    k,hero,premise.tier,premise.excl);
}
function mergeComboSide(own,cs){
  return Object.assign({},own,{
    A:[cs[0].A[0],cs[1].A[1],cs[2].A[2]],
    D:[cs[0].D[0],cs[1].D[1],cs[2].D[2]],
    L:[cs[0].L[0],cs[1].L[1],cs[2].L[2]],
    H:[cs[0].H[0],cs[1].H[1],cs[2].H[2]],
    heroes:[cs[0].heroes[0],cs[1].heroes[1],cs[2].heroes[2]],
    stars:[cs[0].stars[0],cs[1].stars[1],cs[2].stars[2]]});
}
/* ---- 一番良い比率の自動探索（0〜100%全域・2段階探索） ----
   現在の編成用ボタンと、最強編成の結果からその編成専用に探すボタンの
   両方を用意する。盾・槍・弓それぞれ0〜100%（合計100%）を5%刻みで
   全体探索（231通り）したあと、上位6候補＋現在比率の周辺（±4%）を
   1%刻みで精密探索する。標準相手5種の平均生存差が最大の比率を選び、
   同点に近い場合は今の比率に近いものを優先する。 */
function optimalRatioSignature(target,own){
  if(target==="best"){
    return JSON.stringify({target:target,bestSig:bestComboSig,
      heroes:bestCombo?bestCombo.heroes:null,
      tier:bestCombo?bestCombo.tier:null,excl:bestCombo?bestCombo.excl:null,
      own:own,cur:[heroState[0],starTier[0],exclLevel[0]]});
  }
  return JSON.stringify({target:target,own:own,
    cur:[heroState[0],starTier[0],exclLevel[0]]});
}
function optimalRatioHeroLabel(target){
  const isBest=target==="best"&&bestCombo;
  const heroes=isBest?bestCombo.heroes:heroState[0];
  const tiers=isBest?(bestCombo.tiers||[bestCombo.tier,bestCombo.tier,bestCombo.tier]):starTier[0];
  const excls=isBest?(bestCombo.excls||[bestCombo.excl,bestCombo.excl,bestCombo.excl]):exclLevel[0];
  return heroes.map((h,k)=>`${HERO_JA[h]||h}(${fmtHeroBuild(h,tiers[k],excls[k])})`).join(" / ");
}
function oppChipsHTML(margins,avg){
  let h=`<div class="note" style="text-align:left;margin-top:6px">相手タイプ別の結果（＋なら自分の勝ち読み）：</div><div class="rank-chips">`;
  h+=STD_OPPONENTS.map((p,i)=>{
    const c=margins[i]>0.5?" pos":(margins[i]<-0.5?" neg":"");
    return `<span class="rank-chip${c}">vs ${p.name}(${p.ratio.join("/")})：${fmtDiffCompact(margins[i])}人</span>`;
  }).join("");
  if(typeof avg==="number")h+=`<span class="rank-chip avg">平均 ${fmtDiffCompact(avg)}人</span>`;
  return h+`</div>`;
}
function renderOptimalRatio(){
  const currentEl=document.getElementById("rankRatio");
  const bestEl=document.getElementById("bestRatioResult");
  if(currentEl&&(!optimalRatio||optimalRatio.target!=="current"))currentEl.innerHTML="";
  if(bestEl&&(!optimalRatio||optimalRatio.target!=="best"))bestEl.innerHTML="";
  if(!optimalRatio)return;
  const r=optimalRatio;
  const el=r.target==="best"?bestEl:currentEl;
  if(!el)return;
  const same=r.ratio.join("/")===r.currentRatio.join("/");
  const applyLabel=r.target==="best"
    ?(r.applied?"✅ 最強編成と比率を反映済み":"この最強編成と比率を反映する")
    :(r.applied||same?"✅ すでにこの比率だよ":"この比率を現在の編成に反映する");
  const applyFn=r.target==="best"?"applyBestCombo(true)":"applyOptimalRatio()";
  let html=`<div class="ratio-box">`;
  html+=`<p class="note" style="text-align:left"><b>⭐ ${r.target==="best"?"最強編成":"現在の編成"}の一番良い比率</b>`
    +`（${esc(r.heroLabel)}）</p>`;
  html+=`<div class="ratio-big">盾${r.ratio[0]}％ / 槍${r.ratio[1]}％ / 弓${r.ratio[2]}％</div>`;
  html+=`<p class="note" style="text-align:left">標準相手5種の平均生存差 <b>${fmtDiffCompact(r.avg)}人</b>`
    +`（探した時点の比率 ${r.currentRatio.join("/")} より <b>${fmtDiffCompact(r.diff)}人</b>、勝ち読み ${r.wins}/5）。</p>`;
  html+=oppChipsHTML(r.margins);
  const spearHeavy=r.ratio[1]>=20;
  html+=`<p class="note" style="text-align:left">盾・槍・弓それぞれ0〜100％の全範囲を5％刻みで網羅したあと、上位候補の周辺を1％刻みで精密探索した結果だよ（計${r.evaluated}通り評価・盾槍や均等編成も対象）。`
    +(spearHeavy?`※槍20％以上は奇襲などの確率要素で実戦のブレがやや大きめだよ。`:"")
    +`最適比率は尖った山になりやすく、差が数千人程度なら誤差の範囲だから、数％ずらした所でも大差ないことが多いよ。</p>`;
  html+=`<button type="button" class="ratio-apply" onclick="${applyFn}"${r.applied||same?" disabled":""}>${applyLabel}</button>`;
  html+=`</div>`;
  el.innerHTML=html;
}
async function searchOptimalRatio(target){
  target=target==="best"?"best":"current";
  if(target==="best"&&!bestCombo)return;
  const token=++optimalRatioToken;
  const btn=document.getElementById("optimalRatioBtn");
  const bestBtn=document.getElementById("bestRatioBtn");
  if(btn)btn.disabled=true;
  if(bestBtn)bestBtn.disabled=true;
  const progressEl=document.getElementById(target==="best"?"bestRatioResult":"rankRatio");
  const progress=(msg)=>{
    if(progressEl)progressEl.innerHTML=
      `<div class="ratio-box"><p class="note" style="text-align:left">⭐ ${msg}</p></div>`;
  };
  progress("一番良い比率を探しているよ…");
  let lastYield=Date.now();
  const maybeYield=async(msg)=>{
    if(Date.now()-lastYield<40)return token===optimalRatioToken;
    progress(msg);
    await new Promise(r=>setTimeout(r,0));
    lastYield=Date.now();
    return token===optimalRatioToken;
  };
  try{
    applyGenCapToCurrentHeroes(rankGenCap());
    const own=readSide(0);
    const total=own.N.reduce((a,x)=>a+x,0);
    if(total<=0){
      if(progressEl)progressEl.innerHTML=
        `<div class="ratio-box"><p class="note" style="text-align:left">兵士総数を入れてから探してね。</p></div>`;
      return;
    }
    const signature=optimalRatioSignature(target,own);
    const heroLabel=optimalRatioHeroLabel(target);
    const baseSide=target==="best"
      ?mergeComboSide(own,[0,1,2].map(k=>comboCandidateSide(
          own,k,bestCombo.heroes[k],{tier:(bestCombo.tiers?bestCombo.tiers[k]:bestCombo.tier),excl:(bestCombo.excls?bestCombo.excls[k]:bestCombo.excl)})))
      :own;
    const opps=STD_OPPONENTS.map(p=>stdOpponentSide(baseSide,p));
    const marginsOf=side=>opps.map(o=>evalSideMargin(side,o));
    const currentMargins=marginsOf(baseSide);
    const currentAvg=currentMargins.reduce((a,x)=>a+x,0)/opps.length;
    const currentRatio=ratioState[0].slice();
    const seen=new Set();
    let best=null, evaluated=0;
    const evalCandidate=(ratio)=>{
      const key=ratio[0]+","+ratio[1];
      if(seen.has(key))return null;
      seen.add(key);
      evaluated++;
      const side=Object.assign({},baseSide,{N:countsFromRatio(total,ratio)});
      const margins=marginsOf(side);
      const avg=margins.reduce((a,x)=>a+x,0)/opps.length;
      const dist=ratio.reduce((a,x,k)=>a+Math.abs(x-currentRatio[k]),0);
      if(!best||avg>best.avg+1e-9||
         (Math.abs(avg-best.avg)<=1e-9&&dist<best.dist)){
        best={ratio:ratio,avg:avg,margins:margins,dist:dist};
      }
      return {ratio:ratio,avg:avg};
    };
    /* 第1段階: 0〜100%全域を5%刻みで粗探索（231通り） */
    const coarseList=[];
    for(let shield=0;shield<=100;shield+=5){
      for(let spear=0;spear<=100-shield;spear+=5){
        coarseList.push([shield,spear,100-shield-spear]);
      }
    }
    const coarseRes=[];
    for(let i=0;i<coarseList.length;i++){
      const r=evalCandidate(coarseList[i]);
      if(r)coarseRes.push(r);
      if(!(await maybeYield(
        `全体を探索中（0〜100％・5％刻み）… ${Math.round((i+1)/coarseList.length*50)}％`)))return;
    }
    /* 第2段階: 上位6ピーク＋現在比率の周辺（±4%）を1%刻みで精密探索 */
    coarseRes.sort((a,b)=>b.avg-a.avg);
    const fineList=[];
    const seeds=coarseRes.slice(0,6).map(x=>x.ratio).concat([currentRatio]);
    for(let sIdx=0;sIdx<seeds.length;sIdx++){
      const cs=seeds[sIdx][0], cp=seeds[sIdx][1];
      for(let ds=-4;ds<=4;ds++){
        for(let dp=-4;dp<=4;dp++){
          const sh=cs+ds, sp=cp+dp, bw=100-sh-sp;
          if(sh<0||sp<0||bw<0||sh>100||sp>100||bw>100)continue;
          const key=sh+","+sp;
          if(!seen.has(key))fineList.push([sh,sp,bw]);
        }
      }
    }
    for(let i=0;i<fineList.length;i++){
      evalCandidate(fineList[i]);
      if(!(await maybeYield(
        `上位候補を1％刻みで精密探索中… ${50+Math.round((i+1)/Math.max(1,fineList.length)*50)}％`)))return;
    }
    /* 探索中に入力が変わっていたら、古い条件の結果は出さない */
    if(signature!==optimalRatioSignature(target,readSide(0))){
      if(progressEl)progressEl.innerHTML=
        `<div class="ratio-box"><p class="note" style="text-align:left">入力が変わったので、もう一度探してね。</p></div>`;
      return;
    }
    optimalRatio={target:target,ratio:best.ratio,avg:best.avg,
      currentAvg:currentAvg,diff:best.avg-currentAvg,
      margins:best.margins,wins:best.margins.filter(m=>m>0).length,
      currentRatio:currentRatio,evaluated:evaluated,
      heroLabel:heroLabel,signature:signature,applied:false};
    renderOptimalRatio();
  }finally{
    if(token===optimalRatioToken){
      if(btn)btn.disabled=false;
      const bb=document.getElementById("bestRatioBtn");
      if(bb)bb.disabled=false;
    }
  }
}
function applyOptimalRatio(){
  if(!optimalRatio||optimalRatio.target!=="current")return;
  const r=optimalRatio;
  if(setRatio(0,r.ratio,"none")===null)return;
  saveOwnData();
  /* 比率が変わると、旧比率で探した最強編成は前提がずれるので消す */
  if(bestCombo){
    bestCombo=null;
    const bestEl=document.getElementById("bestComboResult");
    if(bestEl)bestEl.innerHTML="";
  }
  r.applied=true;
  r.currentRatio=r.ratio.slice();
  renderHeroRanking();
  optimalRatio=r;
  optimalRatio.signature=optimalRatioSignature("current",readSide(0));
  renderOptimalRatio();
}
function renderBestCombo(){
  const el=document.getElementById("bestComboResult");
  if(!el||!bestCombo)return;
  const b=bestCombo;
  const scope=b.exact
    ?`世代内の候補 ${b.counts.join("×")}＝${b.totalCombos.toLocaleString("ja-JP")}組み合わせを全部、標準相手5種で評価したよ。`
    :`候補が多いので、まず1枠差し替えの評価で各枠上位8人（＋現在の英雄）に絞り、${b.evaluated.toLocaleString("ja-JP")}組み合わせを標準相手5種で評価したよ。全${b.totalCombos.toLocaleString("ja-JP")}組み合わせの完全探索ではないので、上位8人外の英雄が組み合わせの相性で逆転する可能性は残るよ。`;
  const exclNote=b.excludedCount?`持ってない設定の${b.excludedCount}人は候補から外して探したよ。`:"";
  let html=`<div class="best-box">`;
  html+=`<p class="note" style="text-align:left"><b>👑 ${b.genCap?"第"+b.genCap+"世代まで":"全世代"}の最強編成（${b.premiseLabel}）</b></p>`;
  html+=`<div class="best-heroes">`+b.heroes.map((h,k)=>{
    const t=b.tiers?b.tiers[k]:b.tier, x=b.excls?b.excls[k]:b.excl;
    return `<div class="best-hero"><div class="note">${TROOP_LABEL[k]}枠</div>${heroIconHTML(h)}`
    +`<div class="hname">${esc(HERO_JA[h]||h)}</div><div class="note">G${HERO_GEN_ALL[h]||"?"}・${fmtHeroBuild(h,t,x)}</div>`
    +`<button type="button" class="not-owned-btn" onclick="markNotOwned('${h}',true)">持ってない</button></div>`;
  }).join("")+`</div>`;
  html+=`<p class="note" style="text-align:left">標準相手5種の平均生存差 <b>${fmtDiffCompact(b.avg)}人</b>`
    +`（探した時点の編成より <b>${fmtDiffCompact(b.diff)}人</b>、勝ち読み ${b.wins}/5）。</p>`;
  html+=oppChipsHTML(b.margins);
  html+=`<p class="note" style="text-align:left">${scope}${exclNote}`
    +`現在の編成との差が数千人程度なら誤差の範囲だよ。持っていない英雄が入っていたら「持ってない」を押すと、外して探し直すね。</p>`;
  html+=`<button type="button" class="best-apply" onclick="applyBestCombo()"${b.applied?" disabled":""}>`
    +(b.applied?"✅ 現在の編成に反映済み":"この編成を現在の編成に反映する")+"</button>";
  html+=`<div id="bestRatioResult"></div>`;
  if(!optimalRatio||optimalRatio.target!=="best"){
    html+=`<button type="button" class="ratio-search-inline" id="bestRatioBtn" `
      +`onclick="searchOptimalRatio('best')">⭐ この最強編成の一番良い比率も探す</button>`;
  }
  html+=`</div>`;
  el.innerHTML=html;
  renderOptimalRatio();
  updateGuideCard();
}
async function searchBestCombo(){
  const btn=document.getElementById("bestComboBtn");
  const el=document.getElementById("bestComboResult");
  if(!el)return;
  const token=++bestSearchToken;
  if(optimalRatio&&optimalRatio.target==="best"){
    optimalRatio=null;
    optimalRatioToken++;
  }
  if(btn)btn.disabled=true;
  const progress=(msg)=>{el.innerHTML=`<div class="best-box"><p class="note" style="text-align:left">👑 ${msg}</p></div>`;};
  progress("最強編成を探しているよ…");
  let lastYield=Date.now();
  const maybeYield=async(msg)=>{
    if(Date.now()-lastYield<40)return token===bestSearchToken;
    progress(msg);
    await new Promise(r=>setTimeout(r,0));
    lastYield=Date.now();
    return token===bestSearchToken;
  };
  try{
    applyGenCapToCurrentHeroes(rankGenCap());
    const own=readSide(0);
    const opps=STD_OPPONENTS.map(p=>stdOpponentSide(own,p));
    const baseMargins=opps.map(o=>evalSideMargin(own,o));
    const baseAvg=baseMargins.reduce((a,x)=>a+x,0)/opps.length;
    const premise=rankPremiseTierExcl(0);
    const genCap=rankGenCap();
    const lists=[0,1,2].map(k=>candidateHeroesForSlot(k,genCap));
    if(lists.some(l=>!l.length)){
      bestCombo=null;
      const msg=rosterMode
        ?`手持ち登録が空の枠があるよ。「📋 手持ち登録」から盾・槍・弓それぞれ1人以上チェックしてね。`
        :`候補が空の枠があるよ。世代フィルターを広げるか、「持ってない」の除外を解除してね。`;
      el.innerHTML=`<div class="best-box"><p class="note" style="text-align:left">${msg}</p></div>`;
      return;
    }
    const candCache=[new Map(),new Map(),new Map()];
    const candSide=(k,hero)=>{
      if(!candCache[k].has(hero))candCache[k].set(hero,comboCandidateSide(own,k,hero,heroPremiseFor(hero,premise)));
      return candCache[k].get(hero);
    };
    const avgOf=side=>opps.reduce((a,o)=>a+evalSideMargin(side,o),0)/opps.length;
    const totalCombos=lists[0].length*lists[1].length*lists[2].length;
    const exact=totalCombos<=729;
    let pools=lists;
    if(!exact){
      const baseCand=[0,1,2].map(k=>candSide(k,heroState[0][k]));
      pools=[];
      for(let k=0;k<3;k++){
        const scored=[];
        for(const hero of lists[k]){
          const cs=baseCand.slice();
          cs[k]=candSide(k,hero);
          scored.push({hero:hero,score:avgOf(mergeComboSide(own,cs))});
          if(!(await maybeYield("候補を絞っているよ…")))return;
        }
        scored.sort((a,b)=>b.score-a.score);
        const pool=scored.slice(0,8).map(x=>x.hero);
        if(lists[k].includes(heroState[0][k])&&!pool.includes(heroState[0][k]))
          pool.push(heroState[0][k]);
        pools.push(pool);
      }
    }
    const combos=[];
    for(const a of pools[0])for(const b of pools[1])for(const c of pools[2])combos.push([a,b,c]);
    let best=null;
    for(let i=0;i<combos.length;i++){
      const heroes=combos[i];
      const side=mergeComboSide(own,[candSide(0,heroes[0]),candSide(1,heroes[1]),candSide(2,heroes[2])]);
      const avg=avgOf(side);
      if(!best||avg>best.avg)best={heroes:heroes.slice(),avg:avg};
      if(!(await maybeYield(`組み合わせを評価中… ${i+1}/${combos.length}（${Math.round((i+1)/combos.length*100)}%）`)))return;
    }
    const bestSide=mergeComboSide(own,[candSide(0,best.heroes[0]),candSide(1,best.heroes[1]),candSide(2,best.heroes[2])]);
    const margins=opps.map(o=>evalSideMargin(bestSide,o));
    const bestTiers=best.heroes.map(h=>heroPremiseFor(h,premise).tier);
    const bestExcls=best.heroes.map(h=>heroPremiseFor(h,premise).excl);
    bestCombo={heroes:best.heroes,avg:best.avg,diff:best.avg-baseAvg,
      margins:margins,wins:margins.filter(m=>m>0).length,
      tier:bestTiers[0],excl:bestExcls[0],tiers:bestTiers,excls:bestExcls,
      premiseLabel:rosterMode?"自分の手持ち":"候補は"+premise.label,
      genCap:genCap,counts:lists.map(l=>l.length),
      totalCombos:totalCombos,evaluated:combos.length,exact:exact,
      excludedCount:loadNotOwned().size,applied:false};
    bestComboSig=bestComboSignature(own,premise,genCap);
    renderBestCombo();
  }finally{
    if(btn&&token===bestSearchToken)btn.disabled=false;
  }
}
function applyBestCombo(withRatio){
  if(!bestCombo)return;
  const b=bestCombo;
  const ratioResult=withRatio&&optimalRatio&&optimalRatio.target==="best"
    ?optimalRatio:null;
  for(let k=0;k<3;k++){
    document.getElementById("h0"+SLOT_KEY[k]).value=b.heroes[k];
    onHeroChange(0,k);
  }
  for(let k=0;k<3;k++){
    const t=b.tiers?b.tiers[k]:b.tier;
    const x=b.excls?b.excls[k]:b.excl;
    document.getElementById("st0"+SLOT_KEY[k]).value=String(t/6);
    onStarChange(0,k);
    document.getElementById("x0"+SLOT_KEY[k]).value=String(x);
    onExclChange(0,k);
  }
  if(ratioResult)setRatio(0,ratioResult.ratio,"none");
  if(typeof refreshHeroCards==="function")refreshHeroCards();
  saveOwnData();
  b.applied=true;
  renderHeroRanking();
  bestCombo=b;
  bestComboSig=bestComboSignature(readSide(0),rankPremiseTierExcl(0),rankGenCap());
  if(ratioResult){
    ratioResult.applied=true;
    ratioResult.currentRatio=ratioResult.ratio.slice();
    optimalRatio=ratioResult;
    optimalRatio.signature=optimalRatioSignature("best",readSide(0));
  }else if(optimalRatio&&optimalRatio.target==="current"){
    /* 編成が変わったので、旧編成で探した比率結果は消す */
    optimalRatio=null;
    optimalRatioToken++;
  }
  renderBestCombo();
  renderOptimalRatio();
}
function showToast(msg){
  let t=document.getElementById("simToast");
  if(!t){
    t=document.createElement("div");
    t.id="simToast";
    t.className="sim-toast";
    document.body.appendChild(t);
  }
  t.textContent=msg;
  t.classList.add("show");
  clearTimeout(t._tm);
  t._tm=setTimeout(()=>t.classList.remove("show"),2000);
}
function selectHeroFromRanking(hero,tier,excl){
  const k=rankSlot;
  document.getElementById("h0"+SLOT_KEY[k]).value=hero;
  onHeroChange(0,k);
  document.getElementById("st0"+SLOT_KEY[k]).value=String(tier/6);
  onStarChange(0,k);
  document.getElementById("x0"+SLOT_KEY[k]).value=String(excl);
  onExclChange(0,k);
  if(typeof refreshHeroCards==="function")refreshHeroCards();
  saveOwnData();
  renderHeroRanking();
  showToast(`${TROOP_LABEL[k]}枠を ${HERO_JA[hero]||hero}（${fmtHeroBuild(hero,tier,excl)}）に変更しました`);
}
function renderHeroRanking(){
  const el=document.getElementById("rankResult");
  if(!el)return;
  for(let k=0;k<3;k++){
    const btn=document.getElementById("rankSlot"+k);
    if(btn&&btn.classList)btn.classList.toggle("on",k===rankSlot);
  }
  applyGenCapToCurrentHeroes(rankGenCap());
  const own=readSide(0);
  const opps=STD_OPPONENTS.map(p=>stdOpponentSide(own,p));
  const baseMargins=opps.map(o=>evalSideMargin(own,o));
  const baseAvg=baseMargins.reduce((a,x)=>a+x,0)/opps.length;
  const k=rankSlot;
  const curHero=heroState[0][k];
  const premise=rankPremiseTierExcl(k);
  const baseInfo={hero:curHero,tier:starTier[0][k],excl:exclLevel[0][k],side:own};
  const genCap=rankGenCap();
  renderExcludedBox();
  if(bestCombo&&bestComboSig!==bestComboSignature(own,premise,genCap)){
    bestCombo=null;
    const bestEl=document.getElementById("bestComboResult");
    if(bestEl)bestEl.innerHTML="";
  }
  if(optimalRatio&&optimalRatio.signature!==
      optimalRatioSignature(optimalRatio.target,own)){
    optimalRatio=null;
    optimalRatioToken++;
  }
  const rows=candidateHeroesForSlot(k,genCap).map(hero=>{
    const hp=heroPremiseFor(hero,premise);
    let margins;
    if(hero===curHero&&hp.tier===baseInfo.tier&&hp.excl===baseInfo.excl){
      margins=baseMargins;
    }else{
      const cand=buildCandidateSide(baseInfo,k,hero,hp.tier,hp.excl);
      margins=opps.map(o=>evalSideMargin(cand,o));
    }
    const avg=margins.reduce((a,x)=>a+x,0)/margins.length;
    return {hero:hero,avg:avg,diff:avg-baseAvg,
            wins:margins.filter(m=>m>0).length,cur:hero===curHero,
            tier:hp.tier,excl:hp.excl,
            gen:HERO_GEN_ALL[hero]||null,
            outGen:!!genCap&&(HERO_GEN_ALL[hero]||99)>genCap};
  }).sort((a,b)=>b.diff-a.diff);
  const curJa=HERO_JA[curHero]||curHero;
  const genTag=genCap?`・〜G${genCap}`:"";
  const exclTag=loadNotOwned().size?`・除外${loadNotOwned().size}人`:"";
  const modeLabel=rosterMode?`自分の手持ち（${rosterOwnedCount()}人）`:premise.label;
  let html=`<div class="rank-summary">現在：<b>${esc(curJa)}</b>（${fmtHeroBuild(curHero,baseInfo.tier,baseInfo.excl)}）｜比較：${modeLabel}${genTag}${exclTag}</div>`;
  html+=oppChipsHTML(baseMargins,baseAvg);
  if(!rows.length){
    html+=`<p class="note">${rosterMode?"この枠の手持ち登録がありません。「📋 手持ち登録」から所持英雄を追加してください。":"候補がありません（世代上限や除外を見直してください）。"}</p>`;
  }else{
    const maxAbs=Math.max(1,...rows.map(r=>Math.abs(r.diff)));
    html+=`<div class="note rank-tap-hint">💡 行をタップすると、その英雄を今の編成に切り替えられます</div>`;
    html+=`<table class="rank-table"><tr><th>#</th><th>${TROOP_LABEL[k]}英雄</th><th>現在比</th><th>勝</th><th>除外</th></tr>`;
    rows.forEach((r,i)=>{
      const cls=r.diff>0.5?"rank-diff-pos":(r.diff<-0.5?"rank-diff-neg":"");
      const barPct=Math.min(100,Math.round(Math.abs(r.diff)/maxAbs*100));
      const barCls=r.diff>=0?"pos":"neg";
      const rankCls=i===0?" top1":(i===1?" top2":(i===2?" top3":""));
      const subBuild=rosterMode?`<span class="rank-gen-tag">${fmtHeroBuild(r.hero,r.tier,r.excl)}</span>`:"";
      html+=`<tr class="rank-row-tap${r.cur?" cur":""}" onclick="selectHeroFromRanking('${r.hero}',${r.tier},${r.excl})"><td><span class="rank-num${rankCls}">${i+1}</span></td>`
        +`<td><div class="rank-hero-cell">${heroIconHTML(r.hero)}<div class="rank-hero-meta"><span class="rank-hero-name">${esc(HERO_JA[r.hero]||r.hero)}</span><span class="rank-hero-sub"><span class="rank-gen-tag">G${r.gen||"?"}</span>${subBuild}${r.cur?'<span class="rank-cur-tag">現在</span>':""}</span></div></div></td>`
        +`<td class="${cls}"><div class="rank-diff-wrap"><span>${fmtDiffCompact(r.diff)}</span><div class="rank-diff-bar"><div class="rank-diff-fill ${barCls}" style="width:${barPct}%"></div></div></div></td>`
        +`<td><span class="rank-wins-pill">${r.wins}/5</span></td>`
        +`<td><button type="button" class="not-owned-btn icon-x" title="持ってない（候補から除外）" aria-label="${esc(HERO_JA[r.hero]||r.hero)}を除外" onclick="event.stopPropagation();markNotOwned('${r.hero}',false)">✕</button></td></tr>`;
    });
    html+=`</table>`;
  }
  el.innerHTML=html;
  renderOptimalRatio();
}
/* ---- その世代で1人だけ取るなら誰？診断 ---- */
let genPickOpen=false;
let genPickTier=30;
let genPickExcl=6;
function syncDefaultGenPickTarget(){
  const sel=document.getElementById("genPickTarget");
  if(!sel)return;
  const cap=rankGenCap();
  const defG=cap>0?Math.min(14,Math.max(2,cap+1)):14;
  sel.value=String(defG);
}
function runGenPickAdvice(){
  genPickOpen=true;
  const p=rankPremiseTierExcl(0);
  genPickTier=p.tier;
  genPickExcl=p.excl;
  renderGenPickAdvice();
}
function closeGenPickAdvice(){
  genPickOpen=false;
  const el=document.getElementById("genPickResult");
  if(el)el.innerHTML="";
}
function onGenPickBuildChange(){
  const ts=document.getElementById("genPickStar");
  const xs=document.getElementById("genPickExcl");
  if(ts)genPickTier=Math.min(30,Math.max(0,parseInt(ts.value,10)||30));
  if(xs)genPickExcl=Math.min(10,Math.max(0,parseInt(xs.value,10)||0));
  renderGenPickAdvice();
}
function renderGenPickAdvice(){
  const el=document.getElementById("genPickResult");
  if(!el||!genPickOpen)return;
  const sel=document.getElementById("genPickTarget");
  const g=sel?parseInt(sel.value,10)||14:14;
  const own=readSide(0);
  const opps=STD_OPPONENTS.map(p=>stdOpponentSide(own,p));
  const baseMargins=opps.map(o=>evalSideMargin(own,o));
  const baseAvg=baseMargins.reduce((a,x)=>a+x,0)/opps.length;
  const items=[];
  for(let k=0;k<3;k++){
    const h=HERO_SLOTS[k].find(x=>HERO_GEN_ALL[x]===g);
    if(!h)continue;
    const baseInfo={hero:heroState[0][k],tier:starTier[0][k],excl:exclLevel[0][k],side:own};
    const x=hasExclusive(h)?genPickExcl:0;
    const cand=buildCandidateSide(baseInfo,k,h,genPickTier,x);
    const margins=opps.map(o=>evalSideMargin(cand,o));
    const avg=margins.reduce((a,v)=>a+v,0)/margins.length;
    items.push({k:k,hero:h,curHero:heroState[0][k],curTier:starTier[0][k],curExcl:exclLevel[0][k],
      tier:genPickTier,excl:x,avg:avg,diff:avg-baseAvg,wins:margins.filter(m=>m>0).length});
  }
  items.sort((a,b)=>b.diff-a.diff);
  if(!items.length){el.innerHTML="";return;}
  const top=items[0];
  const maxAbs=Math.max(1,...items.map(r=>Math.abs(r.diff)));
  const medals=["🥇","🥈","🥉"];
  const starOpts=[18,21,24,25,26,27,28,29,30].map(t=>`<option value="${t}"${t===genPickTier?" selected":""}>${starLabel(t)}</option>`).join("");
  const exclOpts=Array.from({length:11},(_,v)=>`<option value="${v}"${v===genPickExcl?" selected":""}>専${v}</option>`).join("");
  let html=`<div class="gen-pick-box">`;
  html+=`<div class="gen-pick-head"><span>🎯 第${g}世代で1人取るなら？</span><button type="button" class="guide-close" onclick="closeGenPickAdvice()" aria-label="閉じる">✕</button></div>`;
  html+=`<div class="gen-pick-verdict">`;
  if(top.diff>0.5){
    html+=`🥇 あなたの編成なら <b>${esc(HERO_JA[top.hero]||top.hero)}（${TROOP_LABEL[top.k]}）</b> が一番おすすめ！<span class="rank-diff-pos">（現在比 ${fmtDiffCompact(top.diff)}人）</span>`;
  }else{
    html+=`今の編成が十分強く、この育成条件では第${g}世代を1人入れても大きな伸びは見込めません（最上位：<b>${esc(HERO_JA[top.hero]||top.hero)}</b> ${fmtDiffCompact(top.diff)}人）。`;
  }
  html+=`</div>`;
  html+=`<div class="gen-pick-build"><span>育てる予定：</span><select id="genPickStar" onchange="onGenPickBuildChange()">${starOpts}</select><select id="genPickExcl" onchange="onGenPickBuildChange()">${exclOpts}</select></div>`;
  html+=`<div class="gen-pick-list">`+items.map((r,i)=>{
    const cls=r.diff>0.5?"rank-diff-pos":(r.diff<-0.5?"rank-diff-neg":"");
    const barPct=Math.min(100,Math.round(Math.abs(r.diff)/maxAbs*100));
    const barCls=r.diff>=0?"pos":"neg";
    return `<div class="gen-pick-row${i===0?" best":""}">`
      +`<span class="gp-medal">${medals[i]||i+1}</span>`
      +`${heroIconHTML(r.hero)}`
      +`<div class="gp-info"><div class="gp-name">${esc(HERO_JA[r.hero]||r.hero)} <span class="rank-gen-tag">${TROOP_LABEL[r.k]}</span></div>`
      +`<div class="gp-swap">${esc(HERO_JA[r.curHero]||r.curHero)}(${fmtHeroBuild(r.curHero,r.curTier,r.curExcl)}) → ${fmtHeroBuild(r.hero,r.tier,r.excl)}</div></div>`
      +`<div class="gp-score ${cls}"><div class="rank-diff-wrap"><span>${fmtDiffCompact(r.diff)}人</span><div class="rank-diff-bar"><div class="rank-diff-fill ${barCls}" style="width:${barPct}%"></div></div></div><span class="rank-wins-pill">${r.wins}/5</span></div>`
      +`</div>`;
  }).join("")+`</div>`;
  html+=`<p class="note" style="text-align:left;margin-top:6px">※現在の編成から1枠だけ差し替えたときの標準相手5種平均。未来の世代は机上の期待値です。</p>`;
  html+=`</div>`;
  el.innerHTML=html;
}
/* ---- 初回ガイド・プリセット・自動保存・手持ち自動同期 ---- */
const GUIDE_DONE_KEY="wosSimDistGuideDoneV1";
let initComplete=false;
let autoSaveTimer=null;
function updateGuideCard(){
  const card=document.getElementById("guideCard");
  if(!card)return;
  let dismissed=false;
  try{dismissed=localStorage.getItem(GUIDE_DONE_KEY)==="1";}catch(e){}
  if(dismissed){card.hidden=true;return;}
  card.hidden=false;
  const s1=!!ownBase||!!loadSavedOwnData();
  const s2=rosterOwnedCount()>0;
  const s3=!!bestCombo;
  [[1,s1],[2,s2],[3,s3]].forEach(([n,ok])=>{
    const b=document.getElementById("gStep"+n);
    if(!b)return;
    b.classList.toggle("done",ok);
    const ico=b.querySelector(".g-ico");
    if(ico)ico.textContent=ok?"✓":String(n);
  });
}
function dismissGuide(){
  try{localStorage.setItem(GUIDE_DONE_KEY,"1");}catch(e){}
  const card=document.getElementById("guideCard");
  if(card)card.hidden=true;
}
function applyRatioPreset(s,p,b){
  setRatio(0,[s,p,b],"now");
  showToast(`比率を ${s}/${p}/${b} に変更しました`);
}
function scheduleAutoSave(){
  if(!initComplete)return;
  clearTimeout(autoSaveTimer);
  autoSaveTimer=setTimeout(()=>{
    try{saveOwnData();}catch(e){}
    updateGuideCard();
  },250);
}
function syncSlotToRoster(k){
  const h=heroState[0][k];
  const r=loadRoster();
  if(r[h]&&r[h].owned){
    r[h].tier=starTier[0][k];
    r[h].excl=exclLevel[0][k];
    saveRoster();
  }
}
/* 入力変更時の再計算はランキング表示に差し替える（本体の予測画面は出さない） */
function runSim(){
  renderHeroRanking();
  if(genPickOpen)renderGenPickAdvice();
  scheduleAutoSave();
  updateGuideCard();
}
(function init(){
  try{
    renderHeroes(); renderStars(); renderExcl(); renderBaseStars();
    restoreRosterMode(); updateRosterUI(); syncDefaultGenPickTarget();
    updateMyDataLabels(); hideReplaceChooser(); updateSideTitles(); loadStoredBase(); restoreSavedOwnData(); updateSideTitles(); syncRatioControls(0,true); syncRatioControls(1,true); refreshHeroCards();
    for(let k=0;k<3;k++){
      const sk=SLOT_KEY[k];
      ["st0"+sk,"x0"+sk].forEach(id=>{
        const el=document.getElementById(id);
        if(el)el.addEventListener("change",()=>{syncSlotToRoster(k);});
      });
    }
    const side0=document.querySelector(".panel.side0");
    if(side0)side0.addEventListener("change",scheduleAutoSave);
    runSim();
    initComplete=true;
    updateGuideCard();
  }finally{
    if(document.documentElement&&document.documentElement.classList)document.documentElement.classList.add("ready");
  }
})();
