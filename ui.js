// ---- UI ----
const HERO_SLOTS=[
 ["Elif","Gisela","Hervor","Eleonora","Gregory","Magnus","Gatot","Edith","WuMing","Hector","Ahmose","Logan","Flint","Jeronimo","Natalia","Sergey","Eugene","Smith"],
 ["Dominic","Flora","Karol","Lloyd","Freya","Fred","Sonya","Gordon","Renee","Nora","Reina","Mia","Philly","Jessie","Patrick","LingXue","LumakBokan","Jasmine","Charlie"],
 ["Cara","Vulcanus","Ligeia","Rufus","Blanchette","Xura","Hendrik","Bradley","Gwen","Wayne","Lynn","Greg","Alonso","Zinman","Jasser","SeoYoon","Bahiti","Cloris","Gina"]];
const SLOT_KEY=["s","p","b"];
const HERO_DEFAULTS=[["Magnus","Mia","Hendrik"],["Gatot","Fred","Blanchette"]];
function renderHeroes(){
  for(let s=0;s<2;s++) for(let k=0;k<3;k++){
    const el=document.getElementById("h"+s+SLOT_KEY[k]); el.innerHTML="";
    for(const h of HERO_SLOTS[k]){
      const o=document.createElement("option"); o.value=h; o.textContent=HERO_JA[h];
      el.appendChild(o);
    }
    el.value=HERO_DEFAULTS[s][k];
  }
}
const EXP_MAX={14:1791.43,13:1621.29,12:1451.16,11:1281.02,10:1110.88,9:940.75,8:780.62,7:650.52,6:540.43,5:444.35,4:370.29,3:290.23,2:240.19};
const HERO_GEN={Elif:14,Dominic:14,Cara:14,Gisela:13,Flora:13,Vulcanus:13,Hervor:12,Karol:12,Ligeia:12,Eleonora:11,Magnus:9,Gregory:10,Gatot:8,Edith:7,WuMing:6,Hector:5,Ahmose:4,Logan:3,Flint:2,Lloyd:11,Fred:9,Freya:10,Sonya:8,Gordon:7,Renee:6,Nora:5,Reina:4,Mia:3,Philly:2,Rufus:11,Blanchette:10,Xura:9,Hendrik:8,Bradley:7,Gwen:5,Wayne:6,Lynn:4,Greg:3,Alonso:2};
const EXP_MAX_HERO={Jeronimo:260.21,Natalia:200.16,Jasmine:200.16,Zinman:200.16,Sergey:140.11,Jessie:140.11,Patrick:140.11,LingXue:140.11,LumakBokan:140.11,Jasser:140.11,SeoYoon:140.11,Bahiti:140.11,Gina:110.08,Eugene:90.07,Smith:90.07,Charlie:90.07,Cloris:90.07};
const TIER_TABLE=[140.14,153.18,166.22,179.26,192.31,205.35,228.83,247.09,265.35,283.61,301.86,320.12,352.98,378.51,404.10,429.68,455.21,480.80,526.81,562.60,598.35,634.14,669.94,705.74,770.17,820.23,870.35,920.47,970.58,1020.70,1110.89];
function heroExpMax(hero){return (hero in EXP_MAX_HERO)?EXP_MAX_HERO[hero]:(EXP_MAX[HERO_GEN[hero]]||0);}
function heroExp(hero,tier){return heroExpMax(hero)*TIER_TABLE[tier]/1110.89;}
function starLabel(tier){
  const star=Math.floor(tier/6), rem=tier%6;
  return rem===0?star+"★":star+"★+"+rem+"段階";
}
function renderStars(){
  for(let s=0;s<2;s++) for(let k=0;k<3;k++){
    const el=document.getElementById("st"+s+SLOT_KEY[k]); el.innerHTML="";
    for(let tier=30;tier>=0;tier--){
      const o=document.createElement("option"); o.value=tier/6; o.textContent=starLabel(tier);
      el.appendChild(o);
    }
    el.value=String(30/6);
  }
}
let heroState=[HERO_DEFAULTS[0].slice(),HERO_DEFAULTS[1].slice()];
let starTier=[[30,30,30],[30,30,30]];
function addStat(s,f,k,d){
  const el=document.getElementById("s"+s+f+k);
  el.value=Math.round((+el.value+d)*100)/100;
}
let applyingUpgPreview=false;
let upgradePreview=null;
function clearUpgradePreview(){upgradePreview=null;}
function onStarChange(s,k){
  if(s===0&&!applyingUpgPreview)clearUpgradePreview();
  const tier=Math.round(+document.getElementById("st"+s+SLOT_KEY[k]).value*6);
  const hero=heroState[s][k];
  const d=heroExp(hero,tier)-heroExp(hero,starTier[s][k]);
  if(d!==0) for(const f of ["a","d"]) addStat(s,f,k,d);
  starTier[s][k]=tier;
}
const EXCL_STEP={Elif:57.85,Dominic:57.85,Cara:57.85,Gisela:48.2,Flora:48.2,Vulcanus:48.2,Hervor:40.15,Karol:40.15,Ligeia:40.15,Eleonora:33.45,Magnus:23.2,Gregory:27.85,Gatot:19.3,Edith:16.05,WuMing:13.35,Hector:11.1,Ahmose:9.25,Logan:7.0,Flint:6.0,Jeronimo:6.25,Natalia:5.55,Sergey:0,Eugene:0,Smith:0,Lloyd:33.45,Fred:23.2,Freya:27.85,Sonya:19.3,Gordon:16.05,Renee:13.35,Nora:11.1,Reina:9.25,Mia:7.0,Philly:6.0,Jessie:0,Patrick:0,LingXue:0,LumakBokan:0,Jasmine:5.0,Charlie:0,Rufus:33.45,Blanchette:27.85,Xura:23.2,Hendrik:19.3,Bradley:16.05,Gwen:11.1,Wayne:13.35,Lynn:9.25,Greg:7.0,Alonso:6.0,Zinman:5.0,Jasser:0,SeoYoon:0,Bahiti:0,Cloris:0,Gina:0};
const EXCL_DEFAULT_LV=10;
let exclLevel=[[EXCL_DEFAULT_LV,EXCL_DEFAULT_LV,EXCL_DEFAULT_LV],[EXCL_DEFAULT_LV,EXCL_DEFAULT_LV,EXCL_DEFAULT_LV]];
function renderExcl(){
  for(let s=0;s<2;s++) for(let k=0;k<3;k++){
    const el=document.getElementById("x"+s+SLOT_KEY[k]); el.innerHTML="";
    for(let lv=0;lv<=10;lv++){
      const o=document.createElement("option"); o.value=lv; o.textContent="Lv"+lv;
      el.appendChild(o);
    }
    el.value=String(EXCL_DEFAULT_LV);
  }
}
function onExclChange(s,k){
  if(s===0&&!applyingUpgPreview)clearUpgradePreview();
  const key=SLOT_KEY[k];
  const y=+document.getElementById("x"+s+key).value;
  const x=exclLevel[s][k];
  if(y===x)return;
  const hero=heroState[s][k];
  const d=(EXCL_STEP[hero]||0)*(y-x);
  if(d!==0) for(const f of ["l","h"]) addStat(s,f,k,d);
  exclLevel[s][k]=y;
}
function onHeroChange(s,k){
  if(s===0&&!applyingUpgPreview)clearUpgradePreview();
  const hero=document.getElementById("h"+s+SLOT_KEY[k]).value;
  const old=heroState[s][k];
  if(hero===old)return;
  const dAD=heroExp(hero,starTier[s][k])-heroExp(old,starTier[s][k]);
  if(dAD!==0) for(const f of ["a","d"]) addStat(s,f,k,dAD);
  const dLH=((EXCL_STEP[hero]||0)-(EXCL_STEP[old]||0))*exclLevel[s][k];
  if(dLH!==0) for(const f of ["l","h"]) addStat(s,f,k,dLH);
  heroState[s][k]=hero;
}
function resetExcl(s){
  exclLevel[s]=[EXCL_DEFAULT_LV,EXCL_DEFAULT_LV,EXCL_DEFAULT_LV];
  for(let k=0;k<3;k++) document.getElementById("x"+s+SLOT_KEY[k]).value=String(EXCL_DEFAULT_LV);
}
const BASE_HEROES=["Sergey","Jessie","Gina"];
const USUAL_HEROES=["Magnus","Mia","Hendrik"];
const USUAL_TIERS=[30,30,30];
const USUAL_EXCL=[0,0,0];
const BASE_STORAGE_KEY="wosSimDistBaseV1";
const DEFAULT_BASE_SS={A:[800,750,850],D:[850,800,800],L:[700,650,950],H:[950,600,800]};
let ownBase=null;
function round2(v){return Math.round(v*100)/100;}
function renderBaseStars(){
  for(let k=0;k<3;k++){
    const el=document.getElementById("bsst"+k); if(!el)continue;
    el.innerHTML="";
    for(let tier=30;tier>=0;tier--){
      const o=document.createElement("option"); o.value=tier; o.textContent=starLabel(tier);
      el.appendChild(o);
    }
    el.value="30";
  }
}
function basePanelTier(k){
  const el=document.getElementById("bsst"+k);
  const v=el?parseInt(el.value,10):30;
  return isNaN(v)?30:Math.max(0,Math.min(30,v));
}
function updateBaseNote(){
  const el=document.getElementById("baseNote"); if(!el)return;
  if(!ownBase){el.textContent="";return;}
  const f=v=>round2(v).toFixed(1);
  const rows=["盾","槍","弓"].map((t,k)=>t+" 攻"+f(ownBase.A[k])+" 防"+f(ownBase.D[k])+" 殺"+f(ownBase.L[k])+" HP"+f(ownBase.H[k])).join("\n");
  el.textContent=(ownBase.source==="ss"
    ?"基礎ステータス設定済み（野獣SSの追加ステータスそのまま、英雄遠征分なしの値）:\n"
    :"基礎は未設定。今の自分ステータスから逆算した値で動いている:\n")+rows;
}
function persistBase(){
  try{
    if(typeof localStorage!=="undefined"&&ownBase&&ownBase.source==="ss")
      localStorage.setItem(BASE_STORAGE_KEY,JSON.stringify(ownBase));
  }catch(e){}
}
function deriveImpliedBase(){
  const base={A:[],D:[],L:[],H:[],tiers:[0,1,2].map(basePanelTier),ss:null,source:"derived"};
  for(let k=0;k<3;k++){
    const hero=heroState[0][k], exp=heroExp(hero,starTier[0][k]);
    const wpn=(EXCL_STEP[hero]||0)*exclLevel[0][k];
    base.A[k]=round2(+document.getElementById("s0a"+k).value-exp);
    base.D[k]=round2(+document.getElementById("s0d"+k).value-exp);
    base.L[k]=round2(+document.getElementById("s0l"+k).value-wpn);
    base.H[k]=round2(+document.getElementById("s0h"+k).value-wpn);
  }
  return base;
}
function ensureOwnBase(){
  if(!ownBase){ownBase=deriveImpliedBase();updateBaseNote();}
  return ownBase;
}
function setOwnFormation(heroes,tiers,excls){
  clearUpgradePreview();
  const base=ensureOwnBase();
  for(let k=0;k<3;k++){
    const hero=heroes[k], tier=tiers[k], lv=excls[k];
    document.getElementById("h0"+SLOT_KEY[k]).value=hero;
    document.getElementById("st0"+SLOT_KEY[k]).value=String(tier/6);
    document.getElementById("x0"+SLOT_KEY[k]).value=String(lv);
    heroState[0][k]=hero; starTier[0][k]=tier; exclLevel[0][k]=lv;
    const exp=heroExp(hero,tier), wpn=(EXCL_STEP[hero]||0)*lv;
    document.getElementById("s0a"+k).value=round2(base.A[k]+exp);
    document.getElementById("s0d"+k).value=round2(base.D[k]+exp);
    document.getElementById("s0l"+k).value=round2(base.L[k]+wpn);
    document.getElementById("s0h"+k).value=round2(base.H[k]+wpn);
  }
  refreshHeroCards(); runSim();
}
function applyBaseStats(){
  const ss={A:[],D:[],L:[],H:[]};
  const fields=[["A","a"],["D","d"],["L","l"],["H","h"]];
  for(const [F,f] of fields)for(let k=0;k<3;k++){
    const raw=document.getElementById("bs"+f+k).value;
    const v=parseFloat(raw);
    if(raw===""||raw===null||isNaN(v)){
      const el=document.getElementById("baseNote");
      if(el)el.textContent="野獣SSの数値が全部入っていないよ。盾・槍・弓の攻撃/防御/殺傷/HPを12個とも入れてね。";
      return false;
    }
    ss[F][k]=v;
  }
  const tiers=[0,1,2].map(basePanelTier);
  const base={A:ss.A.map(round2),D:ss.D.map(round2),L:ss.L.map(round2),H:ss.H.map(round2),tiers:tiers,ss:ss,source:"ss"};
  ownBase=base;
  persistBase(); updateBaseNote();
  setOwnFormation(USUAL_HEROES,USUAL_TIERS,USUAL_EXCL);
  return true;
}
function restoreBaseHeroes(){
  ensureOwnBase();
  const tiers=[0,1,2].map(basePanelTier);
  ownBase.tiers=tiers;
  setOwnFormation(BASE_HEROES,tiers,[0,0,0]);
}
function restoreUsualHeroes(){
  ensureOwnBase();
  setOwnFormation(USUAL_HEROES,USUAL_TIERS,USUAL_EXCL);
}
function applyDefaultBase(){
  const ss=JSON.parse(JSON.stringify(DEFAULT_BASE_SS));
  for(const [F,f] of [["A","a"],["D","d"],["L","l"],["H","h"]])
    for(let k=0;k<3;k++)document.getElementById("bs"+f+k).value=ss[F][k];
  for(let k=0;k<3;k++)document.getElementById("bsst"+k).value="30";
  ownBase={A:ss.A.slice(),D:ss.D.slice(),L:ss.L.slice(),H:ss.H.slice(),tiers:[30,30,30],ss:ss,source:"ss"};
  updateBaseNote();
  setOwnFormation(USUAL_HEROES,USUAL_TIERS,USUAL_EXCL);
  return true;
}
function loadStoredBase(){
  let raw=null;
  try{ if(typeof localStorage!=="undefined") raw=localStorage.getItem(BASE_STORAGE_KEY); }catch(e){}
  if(!raw)return applyDefaultBase();
  try{
    const b=JSON.parse(raw);
    if(!b||!Array.isArray(b.A)||b.A.length!==3)return false;
    ownBase=b; ownBase.source="ss";
    if(b.ss)for(const [F,f] of [["A","a"],["D","d"],["L","l"],["H","h"]])
      for(let k=0;k<3;k++)document.getElementById("bs"+f+k).value=b.ss[F][k];
    if(Array.isArray(b.tiers))for(let k=0;k<3;k++)document.getElementById("bsst"+k).value=String(b.tiers[k]);
    updateBaseNote();
    setOwnFormation(USUAL_HEROES,USUAL_TIERS,USUAL_EXCL);
    return true;
  }catch(e){return false;}
}

let ratioState=[[50,10,40],[50,20,30]];
let ratioSimTimer=null;
function apportionInt(total,weights){
  total=Math.max(0,Math.round(+total||0));
  if(total===0)return weights.map(()=>0);
  let w=weights.map(x=>Math.max(0,+x||0));
  let sum=w.reduce((a,x)=>a+x,0);
  if(sum<=0){w=w.map(()=>1);sum=w.length;}
  const quotas=w.map(x=>total*x/sum);
  const out=quotas.map(x=>Math.floor(x));
  let rest=total-out.reduce((a,x)=>a+x,0);
  const order=w.map((_,i)=>i).sort((a,b)=>((quotas[b]-out[b])-(quotas[a]-out[a]))||(a-b));
  for(let i=0;rest>0;i=(i+1)%order.length){out[order[i]]++;rest--;}
  return out;
}
function ratioFromCounts(N){return apportionInt(100,N);}
function countsFromRatio(total,ratio){return apportionInt(total,ratio);}
function redistributeRatio(oldRatio,k,value){
  value=Math.max(0,Math.min(100,Math.round(+value||0)));
  const rem=100-value;
  const others=[0,1,2].filter(i=>i!==k);
  const otherVals=rem===0?[0,0]:apportionInt(rem,others.map(i=>oldRatio[i]));
  const out=[0,0,0]; out[k]=value;
  others.forEach((i,j)=>{out[i]=otherVals[j];});
  return out;
}
function readCounts(s){
  return SLOT_KEY.map(k=>{
    const el=document.getElementById("n"+s+k);
    const v=el?+el.value:NaN;
    return isFinite(v)?Math.max(0,Math.round(v)):0;
  });
}
function syncRatioControls(s,keepCounts){
  const ratio=ratioState[s];
  for(let k=0;k<3;k++){
    const sl=document.getElementById("slider"+s+SLOT_KEY[k]);
    if(sl)sl.value=ratio[k];
    const rp=document.getElementById("r"+s+SLOT_KEY[k]);
    if(rp)rp.value=ratio[k];
  }
  const sumEl=document.getElementById("ratiosum"+s);
  if(sumEl)sumEl.textContent="合計"+ratio.reduce((a,x)=>a+x,0)+"%";
  const bar=document.getElementById("ratiobar"+s);
  if(bar){
    const counts=readCounts(s), tot=counts.reduce((a,x)=>a+x,0);
    const widths=tot>0?counts.map(n=>100*n/tot):ratio.slice();
    bar.innerHTML=widths.map((w,i)=>`<div class="seg${i}" style="width:${w.toFixed(1)}%">${["盾","槍","弓"][i]} ${ratio[i]}%</div>`).join("");
  }
}
function scheduleRatioSim(){
  if(ratioSimTimer)clearTimeout(ratioSimTimer);
  ratioSimTimer=setTimeout(()=>{ratioSimTimer=null;runSim();},140);
}
function flushRatioSim(){
  if(ratioSimTimer){clearTimeout(ratioSimTimer);ratioSimTimer=null;}
  runSim();
}
function applyRatioState(s,runMode){
  const total=Math.max(0,Math.round(+document.getElementById("total"+s).value||0));
  const counts=countsFromRatio(total,ratioState[s]);
  for(let k=0;k<3;k++)document.getElementById("n"+s+SLOT_KEY[k]).value=counts[k];
  syncRatioControls(s);
  if(runMode==="now")flushRatioSim();
  else if(runMode!=="none")scheduleRatioSim();
  return counts;
}
function setRatio(s,ratio,runMode){
  const r=ratio.map(x=>Math.max(0,Math.min(100,Math.round(+x||0))));
  if(r.reduce((a,x)=>a+x,0)!==100)return null;
  ratioState[s]=r;
  return applyRatioState(s,runMode||"now");
}
function onRatioSlider(s,k,value){
  ratioState[s]=redistributeRatio(ratioState[s],k,value);
  applyRatioState(s,"debounce");
}
function stepRatio(s,k,delta){
  const v=Math.max(0,Math.min(100,ratioState[s][k]+delta));
  if(v===ratioState[s][k])return;
  ratioState[s]=redistributeRatio(ratioState[s],k,v);
  applyRatioState(s,"now");
}
function onRatioNumber(s,k,value){
  if(value===""||!isFinite(+value)){syncRatioControls(s,true);return;}
  ratioState[s]=redistributeRatio(ratioState[s],k,value);
  applyRatioState(s,"now");
}
function onTotalInput(s,commit){
  const el=document.getElementById("total"+s);
  if(el.value===""||!isFinite(+el.value)||+el.value<0)return;
  applyRatioState(s,commit?"now":"debounce");
}
function onTroopCountInput(s,commit){
  const raw=SLOT_KEY.map(k=>document.getElementById("n"+s+k).value);
  if(raw.some(v=>v===""||!isFinite(+v)||+v<0))return;
  const counts=raw.map(v=>Math.round(+v));
  document.getElementById("total"+s).value=counts.reduce((a,x)=>a+x,0);
  ratioState[s]=ratioFromCounts(counts);
  syncRatioControls(s,true);
  if(commit)flushRatioSim(); else scheduleRatioSim();
}
function readHeroes(s){return SLOT_KEY.map(k=>document.getElementById("h"+s+k).value);}
function setHeroes(s,heroes){
  for(let k=0;k<3;k++){
    const h=heroes.find(x=>HERO_SLOTS[k].includes(x));
    if(h) document.getElementById("h"+s+SLOT_KEY[k]).value=h;
  }
}
function readSide(s){
  const total=+document.getElementById("total"+s).value;
  let counts=readCounts(s);
  if(counts.reduce((a,x)=>a+x,0)===0&&total>0)counts=countsFromRatio(total,ratioState[s]);
  return {N:counts,
    A:[0,1,2].map(i=>+document.getElementById("s"+s+"a"+i).value),
    D:[0,1,2].map(i=>+document.getElementById("s"+s+"d"+i).value),
    L:[0,1,2].map(i=>+document.getElementById("s"+s+"l"+i).value),
    H:[0,1,2].map(i=>+document.getElementById("s"+s+"h"+i).value),
    tier:SLOT_KEY.map(k=>{const v=+document.getElementById("t"+s+k).value;return [10,11,12].includes(v)?v:11;}),
    fc:SLOT_KEY.map(k=>{const v=document.getElementById("fc"+s+k).value;return v===""?9:+v;}),
    heroes:readHeroes(s),stars:SLOT_KEY.map(k=>+document.getElementById("st"+s+k).value)};
}
function fmt(n){return Math.round(n).toLocaleString("ja-JP");}
const HERO_GEN_ALL=Object.assign({},HERO_GEN,{Jeronimo:1,Natalia:1,Zinman:1,Sergey:1,Eugene:1,Smith:1,Jessie:1,Patrick:1,LingXue:1,LumakBokan:1,Jasmine:1,Charlie:1,Jasser:1,SeoYoon:1,Bahiti:1,Cloris:1,Gina:1});
const HERO_RARITY={Sergey:"SR",Eugene:"R",Smith:"R",Jessie:"SR",Patrick:"SR",LingXue:"SR",LumakBokan:"SR",Charlie:"R",Jasser:"SR",SeoYoon:"SR",Bahiti:"SR",Cloris:"R",Gina:"SR"};
const TROOP_LABEL=["盾兵","槍兵","弓兵"];
function esc(x){return String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function heroIconHTML(hero){
  const src=HERO_ICON[hero];
  const initial=esc((HERO_JA[hero]||hero).slice(0,1));
  return `<span class="hicon"><span class="initial">${initial}</span>${src?`<img src="${src}" alt="${esc(HERO_JA[hero]||hero)}" onerror="this.style.display='none'">`:""}</span>`;
}
function heroBadgesHTML(hero,k){
  const gen=HERO_GEN_ALL[hero], rar=HERO_RARITY[hero];
  return `<span class="hbadges"><span class="badge gen">S${gen}${rar?"・"+rar:""}</span><span class="badge">${TROOP_LABEL[k]}</span></span>`;
}
function hasExclusive(hero){return (EXCL_STEP[hero]||0)>0;}
function refreshHeroCards(){
  for(let s=0;s<2;s++)for(let k=0;k<3;k++){
    const hero=document.getElementById("h"+s+SLOT_KEY[k]).value;
    const el=document.getElementById("card"+s+SLOT_KEY[k]);
    if(!el)continue;
    el.innerHTML=heroIconHTML(hero)+`<div class="hname">${esc(HERO_JA[hero]||hero)}</div>`+heroBadgesHTML(hero,k)+`<div class="note">${starLabel(starTier[s][k])}</div>`;
    const xSel=document.getElementById("x"+s+SLOT_KEY[k]);
    if(xSel&&xSel.parentElement)xSel.parentElement.style.display=hasExclusive(hero)?"":"none";
  }
}
let pickerTarget=null;
function openPicker(s,k){
  pickerTarget=[s,k];
  const cur=document.getElementById("h"+s+SLOT_KEY[k]).value;
  document.getElementById("pickerTitle").textContent=(s===0?"自分":"相手")+"の"+TROOP_LABEL[k]+"英雄を選ぶ";
  document.getElementById("pickerGrid").innerHTML=HERO_SLOTS[k].map(h=>
    `<button type="button" class="pick${h===cur?" on":""}" onclick="pickHero('${h}')">${heroIconHTML(h)}<div class="hname">${esc(HERO_JA[h]||h)}</div>${heroBadgesHTML(h,k)}</button>`).join("");
  document.getElementById("picker").style.display="flex";
}
function closePicker(){document.getElementById("picker").style.display="none";pickerTarget=null;}
function pickHero(hero){
  if(!pickerTarget)return;
  const s=pickerTarget[0],k=pickerTarget[1];
  document.getElementById("h"+s+SLOT_KEY[k]).value=hero;
  onHeroChange(s,k);
  closePicker();refreshHeroCards();runSim();
}
function fmtSigned(v,names){return v>=0?sideLabel(0,names[0])+" "+fmt(v)+"人":sideLabel(1,names[1])+" "+fmt(-v)+"人";}
function stackBarHTML(sd){
  const total=sd.N.reduce((a,x)=>a+x,0)||1;
  return `<div class="stackbar">`+sd.N.map((n,i)=>`<div class="seg${i}" style="width:${(100*n/total).toFixed(1)}%">${TROOP_LABEL[i][0]} ${(100*n/total).toFixed(0)}%</div>`).join("")+`</div>`;
}
function scrollToId(id){const el=document.getElementById(id);if(el)el.scrollIntoView({behavior:"smooth",block:"start"});}
function sideLabel(s,name){return (s===0?"自分":"相手")+"："+(name||"（名前未入力）");}
function updateSideTitles(){
  for(let s=0;s<2;s++){
    const el=document.getElementById("sideTitle"+s);
    if(el)el.textContent=sideLabel(s,document.getElementById("name"+s).value);
  }
  if(typeof refreshReplaceChooser==="function")refreshReplaceChooser();
}
// ---- スキル発動回数の期待値（表示専用、予測計算は不変） ----
// 期待値の根拠: モデルの攻撃回数 cnt は実戦の攻撃回数の約2.1倍（時計較正、
// exp_skillkills2 actCheck 中央値2.06〜2.11）なので、実戦試行回数 ≒ cnt×0.48。
// 周期スキル期待 = 試行回数÷周期、確率スキル期待 = 試行回数×確率。
// 烈晶の盾の試行回数はモデルで盾行が受けたヒット数 hitsRow[ ][0]×0.48。
const LUCK_CLOCK=0.48;
function luckCatalog(b,log,s){
  const sd=b.sides[s], heroes=sd.heroes||[], fc=sd.fc||[9,9,9];
  const cnt=log.cnt[s], all=cnt[0]+cnt[1]+cnt[2];
  const has=h=>heroes.indexOf(h)>=0;
  const starOf=h=>{const i=heroes.indexOf(h);return (sd.stars&&i>=0&&typeof sd.stars[i]==="number")?sd.stars[i]:5;};
  const fac=h=>Math.min(5,starOf(h)+1)/5;
  const rows=[];
  const add=(key,label,trials,p,weightKey)=>{
    if(!(trials>0)||!(p>0))return;
    const exp=trials*LUCK_CLOCK*p;
    if(exp<0.3)return;
    rows.push({key:key,label:label,exp:exp,sd:Math.sqrt(Math.max(0.5,exp*(1-Math.min(0.9,p)))+Math.pow(0.2*exp,2)),weightKey:weightKey||key});
  };
  // 兵種スキル
  add("Crystal","烈晶の盾",(log.hitsRow?log.hitsRow[s][0]:0)*1.45,fc[0]>=5?0.375:(fc[0]>=3?0.25:0)); // スキルヒットでも判定が入る分、較正で1.45倍
  add("Ambush","奇襲",cnt[1],0.20);
  add("FlameLance","炎晶の戦矛",cnt[1],fc[1]>=5?0.15:(fc[1]>=3?0.10:0));
  add("Preempt","先制攻撃",cnt[1],0.10); // 確率は較正による推定
  add("Volley","連射",cnt[2],0.10);
  add("Gunpowder","燃晶の火薬",cnt[2],fc[2]>=5?0.30:(fc[2]>=3?0.20:0));
  // 英雄スキル（周期は p=1/周期）
  if(has("Gatot")||has("Elif"))add("GatotBarrier","ガトバリア",cnt[0],1.0);
  if(has("Magnus"))add("MagnusS2","マグヌス第2",cnt[0],0.40);
  if(has("Hendrik"))add("HendrikS3","ヘンドリック第3",cnt[2],1/3);
  if(has("Blanchette")){add("BlancheS2","ブランシュ第2",cnt[2],1/3);add("BlancheS3","ブランシュ第3（貫通）",cnt[2],1/2);}
  if(has("Xura"))add("XuraS2","シュラ第2",cnt[2],1/2);
  if(has("Fred"))add("FredS3","フレッド第3",cnt[1],1/4);
  if(has("Mia"))add("MiaS2","ミア第2（呪い）",all,0.50);
  if(has("Freya"))add("FreyaS2","フレイヤ第2",cnt[1],0.50);
  if(has("Gregory"))add("GregoryCrit","グレゴリー会心",all,0.25*fac("Gregory"));
  if(has("Wayne"))add("WayneCrit","ウェイン会心",all,0.25*fac("Wayne"));
  if(has("Nora"))add("NoraS2","ノラ第2",cnt[1],0.20);
  if(has("Sonya")){add("SonyaS2","ソニア第2",cnt[1],1/2,"SonyaPulse");add("SonyaS3","ソニア第3",log.turns,1/5,"SonyaPulse");}
  if(has("Renee"))add("ReneeS1","レネ第1",cnt[1],1/2);
  if(has("Gordon"))add("GordonPulse","ゴードン第3",cnt[1],1/2);
  if(has("Lloyd"))add("LloydPulse","ロイド第3",log.turns,1/3);
  if(has("Gwen"))add("GwenPulse","グエン追撃",cnt[2],1/4);
  return rows;
}
// ずれ z を言葉に変換（σ表記はユーザーが分かりにくいため主表示は言葉、数値は小さく併記）
function luckHTML(b,log,names){
  if(!log||!log.cnt)return "";
  let html=`<div class="chart-title" style="margin-top:10px">🎲 スキル発動回数の期待値</div>`;
  for(let s=0;s<2;s++){
    const rows=luckCatalog(b,log,s);
    if(!rows.length)continue;
    html+=`<div class="side-label s${s}" style="margin-top:6px"><span class="side-dot dot${s}"></span> ${esc(sideLabel(s,names[s]))}</div>`;
    html+=`<table class="luck-table"><tr><th>スキル</th><th>期待</th></tr>`;
    for(const r of rows)html+=`<tr><td>${r.label}</td><td>${r.exp.toFixed(1)}回</td></tr>`;
    html+=`</table>`;
  }
  html+=`<div class="kmeta">期待値＝モデルの攻撃回数×0.48（時計較正：モデル攻撃回数は実戦の約2.1倍）×確率（周期スキルは÷周期）。烈晶の盾は盾行が受けたヒット数から出し、スキルヒット判定分を較正で1.45倍している。先制攻撃の確率10%は推定だよ。</div>`;
  return html;
}
function battleLogHTML(b,incap,surv,log,names){
  if(!log||!log.wipeTurn)return "";
  const w0=log.wipeTurn[0][0], w1=log.wipeTurn[1][0];
  const n0=esc(sideLabel(0,names[0])), n1=esc(sideLabel(1,names[1]));
  const reasons=[];
  if(w0>0&&w1>0){
    if(w0<w1)reasons.push(`自分盾が <b>${w0}T</b> に先に崩壊（相手盾 ${w1}T より <b>${w1-w0}ターン早く</b>前線突破された）。`);
    else if(w1<w0)reasons.push(`相手盾を <b>${w1}T</b> で先に突破（自分盾は ${w0}T まで <b>+${w0-w1}ターン</b>長く耐えた）。`);
    else reasons.push(`両軍の盾が同じ <b>${w0}T</b> に同時崩壊。`);
  }else if(w0>0&&w1===0){
    reasons.push(`自分盾が <b>${w0}T</b> に崩壊した一方、相手盾は最後まで生存。`);
  }else if(w1>0&&w0===0){
    reasons.push(`相手盾を <b>${w1}T</b> で突破し、自分盾は最後まで生存して後列を守り切った。`);
  }
  const byp0=log.chKills[0][1]+log.chKills[0][2], byp1=log.chKills[1][1]+log.chKills[1][2];
  if(byp0>=6000||byp1>=6000){
    const parts=[];
    if(byp0>=6000)parts.push(`自分が敵後列へ直撃 ${fmt(byp0)}人`);
    if(byp1>=6000)parts.push(`相手が自分後列へ直撃 ${fmt(byp1)}人`);
    reasons.push(`奇襲＋範囲スキル：${parts.join(" ／ ")}。`);
  }
  let html=`<div class="chart-title">📊 戦闘経過・死因ミニログ</div><div class="btllog">`;
  html+=`<div class="btllog-top"><span class="turn-pill">⏱ ${log.turns}ターン決着</span><span class="btllog-reason">${reasons.join(" ")}</span></div>`;
  for(let s=0;s<2;s++){
    html+=`<div class="wipe-side"><div class="side-label s${s}"><span class="side-dot dot${s}"></span> ${s===0?n0:n1}の前線崩壊・行動回数</div><div class="wipe-cards">`;
    for(let i=0;i<3;i++){
      const wt=log.wipeTurn[s][i], c=log.cnt[s][i];
      if(wt<0){
        html+=`<div class="wipe-card empty"><span class="tbadge t${i}">${TROOP_LABEL[i][0]}</span><div class="wt">編成なし</div><div class="wc">0人</div></div>`;
      }else if(wt>0){
        html+=`<div class="wipe-card dead"><span class="tbadge t${i}">${TROOP_LABEL[i][0]}</span><div class="wt">💥 ${wt}T全滅</div><div class="wc">攻撃 ${c}回</div></div>`;
      }else{
        const pct=b.sides[s].N[i]>0?Math.round(100*(1-incap[s][i])):0;
        html+=`<div class="wipe-card alive"><span class="tbadge t${i}">${TROOP_LABEL[i][0]}</span><div class="wt">🛡 生存 ${pct}%</div><div class="wc">攻撃 ${c}回</div></div>`;
      }
    }
    html+=`</div></div>`;
  }
  html+=`<div class="kbar-wrap"><div class="klegend">`+
    `<span><i class="kdot" style="background:#3f93e8"></i>正面攻撃（先頭＋貫通）</span>`+
    `<span><i class="kdot" style="background:#2e9e77"></i>槍の奇襲（弓直撃）</span>`+
    `<span><i class="kdot" style="background:#9b6dff"></i>範囲スキル追撃</span></div>`;
  for(let s=0;s<2;s++){
    const e=1-s, ch=log.chKills[s], sr=log.srcKills[s];
    const totK=Math.max(1,ch[0]+ch[1]+ch[2]);
    const p=[0,1,2].map(k=>100*ch[k]/totK);
    const lbl=s===0?`${n0}の与撃破（＝相手の死因）`:`${n1}の与撃破（＝自分の死因）`;
    const barNote=log.barAbs[e]>=50?` ／ 敵ガトー盾吸収 ${fmt(log.barAbs[e])}人分`:"";
    html+=`<div class="side-label s${s}" style="margin-top:6px">${lbl}：計 ${fmt(ch[0]+ch[1]+ch[2])}人</div>`+
      `<div class="kbar">`+
      `<div class="kseg-front${s}" style="width:${p[0].toFixed(1)}%"></div>`+
      `<div class="kseg-amb" style="width:${p[1].toFixed(1)}%"></div>`+
      `<div class="kseg-skl" style="width:${p[2].toFixed(1)}%"></div></div>`+
      `<div class="kmeta">正面 ${fmt(ch[0])}（${p[0].toFixed(0)}%）／ 奇襲 ${fmt(ch[1])}（${p[1].toFixed(0)}%）／ 範囲スキル ${fmt(ch[2])}（${p[2].toFixed(0)}%）<br>`+
      `兵種別キル：盾 ${fmt(sr[0])} ・ 槍 ${fmt(sr[1])} ・ 弓 ${fmt(sr[2])}${barNote}</div>`;
  }
  if(log.skillMarg){
    const SKILL_JA={HendrikS3:"ヘンドリック第3",BlancheS2:"ブランシュ第2",BlancheS3:"ブランシュ第3（貫通）",MiaS2:"ミア第2（呪い）",Gunpowder:"燃晶の火薬",Volley:"連射",FlameLance:"炎晶の戦矛",FredS3:"フレッド第3",GregoryCrit:"グレゴリー会心",WayneCrit:"ウェイン会心",WaynePulse:"ウェイン第3",WaynePen:"ウェイン貫通",HectorS3:"ヘクトー第3",HectorS2:"ヘクトー第2",FreyaS2:"フレイヤ第2",XuraS2:"シュラ第2",NoraPulse:"ノラ追撃",GwenPulse:"グエン追撃",GordonPulse:"ゴードン第3",SonyaPulse:"ソーニャ第3",LloydPulse:"ロイド第3",RufusPulse:"ルーファス第2",AhmosePulse:"アーモス第2",LynnPulse:"リン第2"};
    html+=`<div class="chart-title" style="margin-top:10px">⚔ スキルキル予想（推定・負傷分）</div>`;
    for(let s=0;s<2;s++){
      const rows=Object.entries(log.skillMarg[s])
        .map(([k,v])=>[SKILL_JA[k]||k,v*0.35/1.11])
        .filter(r=>r[1]>=100).sort((a,b)=>b[1]-a[1]).slice(0,8);
      if(!rows.length)continue;
      html+=`<div class="side-label s${s}" style="margin-top:6px">${s===0?n0:n1}</div><div class="kmeta">`+
        rows.map(r=>`${r[0]} 約${fmt(r[1])}キル`).join(" ／ ")+`</div>`;
    }
    html+=`<div class="kmeta">過去の観測で較正した目安。実際の値は予想の約0.8〜1.3倍の範囲に入ることが多い（四分位範囲）。</div>`;
  }
  html+=luckHTML(b,log,names);
  html+=`</div></div>`;
  return html;
}
let simToken=0;
let suppressAutoMC=false;
function runSim(){
  const b={sides:[readSide(0),readSide(1)]};
  const log={};
  const incap=simulate(b,undefined,undefined,log);
  const surv=b.sides.map((sd,s)=>sd.N.map((n,i)=>n*(1-incap[s][i])));
  const tot=surv.map(a=>a.reduce((x,y)=>x+y,0));
  const winner=tot[0]>tot[1]?0:1;
  const names=[document.getElementById("name0").value,document.getElementById("name1").value];
  let html=`<div class="panel"><div class="winner-banner w${winner}"><div class="crown">🏆 WINNER</div><div class="wname">${esc(sideLabel(winner,names[winner]))}の勝ち</div><div class="wsurv">生存 ${fmt(tot[winner])}人</div><div class="winner-heroes">${b.sides[winner].heroes.map(h=>heroIconHTML(h)).join("")}</div></div>`;
  html+=`<div class="vs-line"><span class="vs0">${esc(sideLabel(0,names[0]))} 生存 ${fmt(tot[0])}人</span>　vs　<span class="vs1">${esc(sideLabel(1,names[1]))} 生存 ${fmt(tot[1])}人</span></div>`;
  if(optimalInfo&&optimalInfo.fingerprint===optimalFingerprint(b)&&ratioState[0].join("/")===optimalInfo.ratio.join("/"))html+=`<div class="optbadge">${optimalBadgeText(optimalInfo,names)}</div>`;
  html+=`<div class="chart-title">兵種比率</div>`;
  for(let s=0;s<2;s++)html+=`<div class="side-label s${s}"><span class="side-dot dot${s}"></span> ${esc(sideLabel(s,names[s]))}（${fmt(b.sides[s].N.reduce((a,x)=>a+x,0))}人）</div>`+stackBarHTML(b.sides[s]);
  html+=`<div class="chart-title">兵種別 生存予測</div>`;
  for(let i=0;i<3;i++){
    const scale=Math.max(b.sides[0].N[i],b.sides[1].N[i],1);
    html+=`<div class="surv-row"><span class="tbadge t${i}">${TROOP_LABEL[i][0]}</span><div>`;
    for(let s=0;s<2;s++){
      const pct=b.sides[s].N[i]>0?100*(1-incap[s][i]):0;
      html+=`<div class="pairbar s${s}"><div class="plabel"><span>${esc(sideLabel(s,names[s]))}</span><span>${fmt(surv[s][i])}人（${pct.toFixed(1)}%生存）</span></div><div class="track"><div class="fill s${s}" style="width:${(100*surv[s][i]/scale).toFixed(1)}%"></div></div></div>`;
    }
    html+=`</div></div>`;
  }
  html+=battleLogHTML(b,incap,surv,log,names);
  html+=`<div class="chart-title">ステータス比較（<span class="vs0" style="color:#a9d6ff">${esc(sideLabel(0,names[0]))}</span> vs <span class="vs1" style="color:#ffc4b8">${esc(sideLabel(1,names[1]))}</span>）</div><div class="statgrid">`;
  const statKeys=[["A","攻撃"],["D","防御"],["L","殺傷"],["H","HP"]];
  for(let i=0;i<3;i++){
    html+=`<div class="side-label" style="margin-top:6px"><span class="tbadge t${i}">${TROOP_LABEL[i][0]}</span> ${TROOP_LABEL[i]}</div>`;
    for(const pair of statKeys){
      const v0=b.sides[0][pair[0]][i],v1=b.sides[1][pair[0]][i],mx=Math.max(v0,v1,1);
      html+=`<div class="stat-row"><span class="sname">${pair[1]}</span>`+
        `<div class="pairbar mini s0"><div class="plabel"><span>${v0.toFixed(1)}</span></div><div class="track"><div class="fill s0" style="width:${(100*v0/mx).toFixed(1)}%"></div></div></div>`+
        `<div class="pairbar mini s1"><div class="plabel"><span>${v1.toFixed(1)}</span></div><div class="track"><div class="fill s1" style="width:${(100*v1/mx).toFixed(1)}%"></div></div></div></div>`;
    }
  }
  html+=`</div><p class="note">負傷は戦闘不能の35％、軽傷は65％として計算。キル数は相手の負傷数と一致する。接戦では勝敗が逆になることがある（下の1000回シミュレーション参照）。</p></div>`;
  document.getElementById("result").innerHTML=html;
  renderSweep(b,names);
  scheduleUpgradeMatrix(b);
  const myToken=++simToken;
  const suppressMC=suppressAutoMC; suppressAutoMC=false;
  if(!suppressMC)setTimeout(()=>{if(myToken===simToken)runMonteCarlo(b,names);},200);
  return {tot:tot,winner:winner};
}

let optimalInfo=null;
let optimalSearching=false;
const optimalCache=new Map();
function sideKey(sd){
  return [
    sd.A.join(","),sd.D.join(","),sd.L.join(","),sd.H.join(","),
    (sd.tier||[11,11,11]).join(","),(sd.fc||[9,9,9]).join(","),
    sd.heroes.join(","),(sd.stars||[5,5,5]).join(",")
  ].join(";");
}
function optimalFingerprint(b){
  return sideKey(b.sides[0])+"|"+sideKey(b.sides[1]);
}
function mcCacheKey(b){
  return b.sides[0].N.join(",")+"|"+b.sides[1].N.join(",")+"|"+optimalFingerprint(b);
}
const marginCache=new Map();
function marginOf(b,ownCounts,ctx){
  const c={sides:[Object.assign({},b.sides[0],{N:ownCounts}),b.sides[1]]};
  const inc=simulate(c,undefined,ctx||prepareBattle(b));
  const tot=c.sides.map((sd,s)=>sd.N.reduce((a,n,i)=>a+n*(1-inc[s][i]),0));
  return {tot:tot,margin:tot[0]-tot[1]};
}
function marginOfCached(b,ownCounts,ctx,fp){
  const key=(fp||optimalFingerprint(b))+"|"+ownCounts.join(",");
  let res=marginCache.get(key);
  if(!res){
    res=marginOf(b,ownCounts,ctx);
    if(marginCache.size>=1200)marginCache.delete(marginCache.keys().next().value);
    marginCache.set(key,res);
  }
  return res;
}
// 標準正規累積分布関数 Φ(x)（Abramowitz & Stegun 7.1.26、最大誤差 < 1.5e-7）
function normCDF(x){
  if(x<=-8)return 0;
  if(x>=8)return 1;
  const neg=x<0, z=neg?-x:x;
  const t=1/(1+0.2316419*z);
  const d=0.3989422804014327*Math.exp(-0.5*z*z);
  const p=d*t*(0.319381530+t*(-0.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));
  return neg?p:1-p;
}
// 標準正規逆関数 Φ⁻¹(p)（Acklam有理近似、最大相対誤差 < 1.15e-9）
function normInv(p){
  const a1=-39.69683028665376,a2=220.9460984245205,a3=-275.9285104469687,a4=138.3577518672690,a5=-30.66479806614716,a6=2.506628277459239;
  const b1=-54.47609879822406,b2=161.5858368580409,b3=-155.6989798598866,b4=66.80131188771972,b5=-13.28068155288572;
  const c1=-0.007784894002430293,c2=-0.3223964580411365,c3=-2.400758277161838,c4=-2.549732539343734,c5=4.374664141464968,c6=2.938163982698783;
  const d1=0.007784695709041462,d2=0.3224671290700398,d3=2.445134137142996,d4=3.754408661907416;
  const plow=0.02425, phigh=1-plow;
  if(p<plow){
    const q=Math.sqrt(-2*Math.log(p));
    return (((((c1*q+c2)*q+c3)*q+c4)*q+c5)*q+c6)/((((d1*q+d2)*q+d3)*q+d4)*q+1);
  }
  if(p<=phigh){
    const q=p-0.5, r=q*q;
    return (((((a1*r+a2)*r+a3)*r+a4)*r+a5)*r+a6)*q/(((((b1*r+b2)*r+b3)*r+b4)*r+b5)*r+1);
  }
  const q=Math.sqrt(-2*Math.log(1-p));
  return -(((((c1*q+c2)*q+c3)*q+c4)*q+c5)*q+c6)/((((d1*q+d2)*q+d3)*q+d4)*q+1);
}
// Rao-Blackwell化MC勝率再評価：残差ガウス分布を解析的に積分し、300回でも標本誤差±0.06%を実現
function quickWinRate(b,ownCounts,ctx,runs){
  const c={sides:[Object.assign({},b.sides[0],{N:ownCounts}),b.sides[1]]};
  const detRes=marginOf(b,ownCounts,ctx);
  const detMargin=detRes.margin;
  const invSig=1/mcResidSigma(c);
  const calFac=calibratedMargin(c,1);
  const rng=mulberry32(20261217);
  const raw=new Float64Array(runs);
  let sumRaw=0;
  for(let r=0;r<runs;r++){
    const inc=simulate(c,rng,ctx);
    const t0=ownCounts[0]*(1-inc[0][0])+ownCounts[1]*(1-inc[0][1])+ownCounts[2]*(1-inc[0][2]);
    const t1=c.sides[1].N[0]*(1-inc[1][0])+c.sides[1].N[1]*(1-inc[1][1])+c.sides[1].N[2]*(1-inc[1][2]);
    const m=t0-t1;
    raw[r]=m; sumRaw+=m;
  }
  const mcMean=sumRaw/runs;
  let pSum=0;
  for(let r=0;r<runs;r++){
    pSum+=normCDF(calFac*(detMargin+(raw[r]-mcMean))*invSig);
  }
  return pSum/runs;
}
function optimalBadgeText(info,names){
  const r=info.ratio;
  const unwinnable=info.margin<0;
  const title=unwinnable?"勝てる比率はない（最も惜しい比率）":"⭐ 最適比率";
  let text=`${title} 盾${r[0]}% 槍${r[1]}% 弓${r[2]}%（予測 生存 ${fmt(info.tot[0])}人 vs ${fmt(info.tot[1])}人）`;
  if(typeof info.mcWinPct==="number")text+=`<br>上位候補MC勝率再評価：${info.mcWinPct.toFixed(1)}%（300回）`;
  if(info.currentRatio.join("/")!==r.join("/")){
    const cr=info.currentRatio;
    text+=`<br>変更前 盾${cr[0]}% 槍${cr[1]}% 弓${cr[2]}%：生存差 ${fmt(info.currentMargin)}人 → ${unwinnable?"最も惜しい比率":"最適"} ${fmt(info.margin)}人（${info.margin>=info.currentMargin?"+":""}${fmt(info.margin-info.currentMargin)}人）`;
  }else{
    text+=`<br>今の比率がそのまま${unwinnable?"最も惜しい比率":"最適"}（生存差 ${fmt(info.margin)}人）`;
  }
  text+=`<br>探索範囲 盾35〜60%・槍0〜10%`;
  return text;
}
async function applyOptimalRatio(){
  if(optimalSearching)return null;
  const b={sides:[readSide(0),readSide(1)]};
  const total=b.sides[0].N.reduce((a,x)=>a+x,0);
  if(total<=0)return null;
  const names=[document.getElementById("name0").value,document.getElementById("name1").value];
  const currentRatio=ratioState[0].slice();
  const ctx=prepareBattle(b);
  const fp=optimalFingerprint(b);
  const current=marginOfCached(b,b.sides[0].N.slice(),ctx,fp);
  const candidates=[];
  for(let sh=35;sh<=60;sh++)for(let sp=0;sp<=10;sp++){
    const bow=100-sh-sp;
    if(bow>=30)candidates.push([sh,sp,bow]);
  }
  const btn=document.getElementById("optbtn");
  optimalSearching=true;
  if(btn)btn.disabled=true;
  let best=null;
  const dist=r=>Math.abs(r[0]-currentRatio[0])+Math.abs(r[1]-currentRatio[1])+Math.abs(r[2]-currentRatio[2]);
  const cacheKey=fp+"|"+total;
  let results=optimalCache.get(cacheKey);
  try{
    if(!results){
      results=[];
      let chunkStart=performance.now(), lastPct=-1;
      for(let idx=0;idx<candidates.length;idx++){
        const ratio=candidates[idx];
        const res=marginOfCached(b,countsFromRatio(total,ratio),ctx,fp);
        results.push({ratio:ratio,tot:res.tot,margin:res.margin});
        if((idx&7)===7&&performance.now()-chunkStart>=32){
          const pct=Math.round(100*(idx+1)/candidates.length);
          if(btn&&pct!==lastPct){btn.textContent="探索中 "+pct+"%";lastPct=pct;}
          await new Promise(resolve=>setTimeout(resolve,0));
          chunkStart=performance.now();
        }
      }
      if(optimalCache.size>=8)optimalCache.delete(optimalCache.keys().next().value);
      optimalCache.set(cacheKey,results);
    }
    const top=results.slice().sort((a,b2)=>b2.margin-a.margin).slice(0,5);
    let bestRate=-1;
    for(let i=0;i<top.length;i++){
      const res=top[i];
      const wr=quickWinRate(b,countsFromRatio(total,res.ratio),ctx,300);
      if(!best||wr>bestRate+1e-9||(Math.abs(wr-bestRate)<=1e-9&&(res.margin>best.margin+0.5||(Math.abs(res.margin-best.margin)<=0.5&&dist(res.ratio)<dist(best.ratio))))){
        bestRate=wr;
        best={ratio:res.ratio,tot:res.tot,margin:res.margin,mcWinPct:wr*100};
      }
      if(i<top.length-1){
        if(btn)btn.textContent="MC再評価中 "+(i+1)+"/"+top.length;
        await new Promise(resolve=>setTimeout(resolve,0));
      }
    }
  }finally{
    optimalSearching=false;
    if(btn){btn.disabled=false;btn.textContent="⭐ 最適比率";}
  }
  optimalInfo={ratio:best.ratio,tot:best.tot,margin:best.margin,mcWinPct:best.mcWinPct,
    currentRatio:currentRatio,currentMargin:current.margin,currentTot:current.tot,
    fingerprint:fp,searched:candidates.length};
  setRatio(0,best.ratio,"none");
  const note=document.getElementById("optnote0");
  if(note){note.innerHTML=optimalBadgeText(optimalInfo,names);note.style.display="block";}
  runSim();
  scrollToId("result");
  return optimalInfo;
}
// ---- v178 1000回シミュレーション: 制御変量センタリング（決定論基準）＋ 120戦5-fold CV直交化残差 ----
// 120戦5-fold CV検証済み（MC勝敗的中 98/120=81.7%, CV RMSE=42,504人, Brier=0.1589）。
// 左右完全対称（バイアス項ゼロ・正の定数倍のみ）。
const MC_RUNS=1000;
const MC_CAL_BY_MODE={
  fc8:{kNorm:1.08693, kSp:0.94141, sigmaBase:28490, spearMul:1.3243, eqMul:1.3463},
  all:{kNorm:1.07421, kSp:0.82816, sigmaBase:28442, spearMul:1.3864, eqMul:1.2258}
};
const MC_RESID_SIGMA_FLOOR=25000, MC_RESID_SIGMA_CAP=80000;
const MC_STRAT_Z=(function(){
  const a=new Float64Array(MC_RUNS);
  for(let i=0;i<MC_RUNS;i++)a[i]=normInv((i+0.5)/MC_RUNS);
  return a;
})();
function activeMcCal(b){
  if(b&&b.sides){
    const allFc8=b.sides.every(sd=>sd&&sd.fc&&sd.fc.every(v=>v>=8));
    return allFc8?MC_CAL_BY_MODE.fc8:MC_CAL_BY_MODE.all;
  }
  return MC_CAL_BY_MODE.fc8;
}
function calibratedMargin(b,rawMargin){
  const cal=activeMcCal(b);
  const s0=b.sides[0], s1=b.sides[1];
  const n0=s0.N[0]+s0.N[1]+s0.N[2], n1=s1.N[0]+s1.N[1]+s1.N[2];
  const sh0=n0>0?s0.N[1]/n0:0, sh1=n1>0?s1.N[1]/n1:0;
  return ((sh0>=0.20||sh1>=0.20)?cal.kSp:cal.kNorm)*rawMargin;
}
function mcResidSigma(b){
  const cal=activeMcCal(b);
  let spearThick=false, equalThirds=false;
  for(const sd of b.sides){
    const tot=sd.N[0]+sd.N[1]+sd.N[2];
    if(!(tot>0))continue;
    const sh=sd.N.map(n=>n/tot);
    if(sh[1]>=0.20)spearThick=true;
    if(sh.every(x=>Math.abs(x-1/3)<=0.05+1e-12))equalThirds=true;
  }
  let sigma=cal.sigmaBase;
  if(spearThick)sigma*=cal.spearMul;
  if(equalThirds)sigma*=cal.eqMul;
  return Math.min(MC_RESID_SIGMA_CAP,Math.max(MC_RESID_SIGMA_FLOOR,sigma));
}
let mcToken=0;
const mcCache=new Map();
function mulberry32(seed){const f=function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};f.skip=function(n){seed=(seed+n*0x6D2B79F5)|0;};return f;}
function runMonteCarlo(b,names){
  simToken++;
  b=b||{sides:[readSide(0),readSide(1)]};
  names=names||[document.getElementById("name0").value,document.getElementById("name1").value];
  const token=++mcToken;
  const cacheKey=mcCacheKey(b);
  const cached=mcCache.get(cacheKey);
  if(cached){
    renderMcResult(cached,names);
    return Promise.resolve(cached);
  }
  const rng=mulberry32(20261217);
  const residSigma=mcResidSigma(b);
  const calFac=calibratedMargin(b,1);
  const ctx=prepareBattle(b);
  const incDet=simulate(b,undefined,ctx);
  const detMargin=(b.sides[0].N[0]*(1-incDet[0][0])+b.sides[0].N[1]*(1-incDet[0][1])+b.sides[0].N[2]*(1-incDet[0][2]))
                 -(b.sides[1].N[0]*(1-incDet[1][0])+b.sides[1].N[1]*(1-incDet[1][1])+b.sides[1].N[2]*(1-incDet[1][2]));
  const raw=new Float64Array(MC_RUNS);
  const signed=new Array(MC_RUNS);
  let sumRaw=0;
  const mcEl=document.getElementById("mcresult");
  return new Promise(resolve=>{
  let r=0, lastPct=-1, lastProgressAt=0;
  const step=()=>{
    if(token!==mcToken){resolve(null);return;}
    const chunkStart=performance.now();
    while(r<MC_RUNS){
      const inc=simulate(b,rng,ctx);
      const tot0=b.sides[0].N[0]*(1-inc[0][0])+b.sides[0].N[1]*(1-inc[0][1])+b.sides[0].N[2]*(1-inc[0][2]);
      const tot1=b.sides[1].N[0]*(1-inc[1][0])+b.sides[1].N[1]*(1-inc[1][1])+b.sides[1].N[2]*(1-inc[1][2]);
      const m=tot0-tot1;
      raw[r]=m; sumRaw+=m;
      r++;
      if((r&15)===0&&performance.now()-chunkStart>=32)break;
    }
    if(r<MC_RUNS){
      const pct=Math.round(100*r/MC_RUNS), now=performance.now();
      if(pct>=lastPct+5||now-lastProgressAt>=150){
        mcEl.innerHTML=`<p class="note">1000回シミュレーション中… ${pct}%</p>`;
        lastPct=pct;lastProgressAt=now;
      }
      setTimeout(step,0);return;
    }
  const mcMean=sumRaw/MC_RUNS;
  const invSig=1/residSigma;
  const zPerm=MC_STRAT_Z.slice();
  for(let i=MC_RUNS-1;i>0;i--){
    const j=Math.floor(rng()*(i+1));
    const tmp=zPerm[i]; zPerm[i]=zPerm[j]; zPerm[j]=tmp;
  }
  const pTraj=new Float64Array(MC_RUNS);
  let pSum=0;
  for(let i=0;i<MC_RUNS;i++){
    const x=calFac*(detMargin+(raw[i]-mcMean));
    const pr=normCDF(x*invSig);
    pTraj[i]=pr; pSum+=pr;
    signed[i]=x+zPerm[i]*residSigma;
  }
  signed.sort((a,b2)=>a-b2);
  const q=p=>signed[Math.min(MC_RUNS-1,Math.max(0,Math.floor(p*MC_RUNS)))];
  const pWin=pSum/MC_RUNS, winPct=100*pWin;
  let pVar=0;
  for(let i=0;i<MC_RUNS;i++){const d=pTraj[i]-pWin;pVar+=d*d;}
  const sePct=100*Math.sqrt(pVar/(MC_RUNS*Math.max(1,MC_RUNS-1)));
  const wins=Math.round(MC_RUNS*pWin), med=q(0.5), p10=q(0.1), p90=q(0.9);
  const stats={winPct:winPct,sePct:sePct,wins:wins,runs:MC_RUNS,median:med,p10:p10,p90:p90,signed:signed,residSigma:residSigma};
  if(mcCache.size>=8)mcCache.delete(mcCache.keys().next().value);
  mcCache.set(cacheKey,stats);
  renderMcResult(stats,names);
  resolve(stats);
  };
  step();
  });
}
function renderMcResult(stats,names){
  const signed=stats.signed, wins=stats.wins, winPct=stats.winPct, sePct=stats.sePct, med=stats.median, p10=stats.p10, p90=stats.p90;
  const lo=Math.min(signed[0],0), hi=Math.max(signed[MC_RUNS-1],0), span=(hi-lo)||1;
  const bins=new Array(20).fill(0);
  for(const v of signed)bins[Math.min(19,Math.floor(20*(v-lo)/span))]++;
  const maxBin=Math.max.apply(null,bins.concat([1]));
  const W=360,H=198,padL=4,padR=4,padB=44,padT=8,plotW=W-padL-padR,plotH=H-padB-padT;
  const X=v=>padL+plotW*(v-lo)/span;
  const tickSteps=[1000,2000,2500,5000,10000,20000,25000,50000,100000,200000,250000,500000];
  let tickStep=tickSteps[tickSteps.length-1];
  for(const st of tickSteps){if(span/st<=7){tickStep=st;break;}}
  const ticks=[];
  for(let v=Math.ceil(lo/tickStep)*tickStep;v<=hi+1e-9;v+=tickStep)ticks.push(Math.round(v));
  if(!ticks.includes(0))ticks.push(0);
  ticks.sort((a,b2)=>a-b2);
  const fmtTick=v=>{
    if(v===0)return "0";
    const sign=v>0?"+":"-";
    const a=Math.abs(v);
    if(a>=10000||tickStep>=2500){
      const man=(a/10000).toFixed(2).replace(/\.?0+$/,"");
      return sign+man+"万";
    }
    return sign+a.toLocaleString("ja-JP");
  };
  let svg=`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="1000回シミュレーションの生存人数分布">`;
  for(const v of ticks){
    if(v===0)continue;
    svg+=`<line x1="${X(v).toFixed(1)}" y1="${padT}" x2="${X(v).toFixed(1)}" y2="${H-padB}" stroke="#ffffff" stroke-opacity="0.10" stroke-width="1"/>`;
  }
  for(let i=0;i<20;i++){
    const x=padL+i*plotW/20, bw=plotW/20-2, bh=plotH*bins[i]/maxBin, center=lo+span*(i+0.5)/20;
    svg+=`<rect x="${x+1}" y="${H-padB-bh}" width="${bw}" height="${bh}" rx="2" fill="${center>=0?"#4da3ff":"#ff6b5e"}"/>`;
    if(bins[i]>0)svg+=`<text x="${x+plotW/40}" y="${H-padB-bh-3}" font-size="9" fill="#cfe6ff" text-anchor="middle">${bins[i]}</text>`;
  }
  const zx=X(0);
  svg+=`<line x1="${zx}" y1="${padT}" x2="${zx}" y2="${H-padB}" stroke="#ffd97a" stroke-width="1.5" stroke-dasharray="4 3"/>`;
  svg+=`<line x1="${padL}" y1="${H-padB}" x2="${W-padR}" y2="${H-padB}" stroke="#a9bfd8" stroke-opacity="0.55" stroke-width="1"/>`;
  ticks.forEach((v,i)=>{
    const x=X(v);
    const anchor=i===0?"start":(i===ticks.length-1?"end":"middle");
    const tx=i===0?Math.max(1,x-2):(i===ticks.length-1?Math.min(W-1,x+2):x);
    svg+=`<line x1="${x.toFixed(1)}" y1="${H-padB}" x2="${x.toFixed(1)}" y2="${H-padB+4}" stroke="#a9bfd8" stroke-opacity="0.7" stroke-width="1"/>`;
    svg+=`<text class="mc-tick" x="${tx.toFixed(1)}" y="${H-padB+16}" font-size="10.5" fill="${v===0?"#ffd97a":"#a9bfd8"}" text-anchor="${anchor}">${fmtTick(v)}</text>`;
  });
  svg+=`<text class="mc-axis-title" x="${W/2}" y="${H-6}" font-size="11" fill="#cfe6ff" text-anchor="middle">生存人数（左：${esc(sideLabel(1,names[1]))}の勝ち／右：${esc(sideLabel(0,names[0]))}の勝ち）</text></svg>`;
  const html=`<div class="mc-stats">
    <div class="mc-stat own"><div class="v" style="font-size:17px;padding-top:3px">${winPct.toFixed(1)}% ±${sePct.toFixed(2)}%</div><div class="k">${esc(sideLabel(0,names[0]))}の勝率（標準誤差）<br>（${wins}/1000回）</div></div>
    <div class="mc-stat"><div class="v" style="font-size:15px;padding-top:4px">${esc(fmtSigned(med,names))}</div><div class="k">中央値の生存</div></div>
    <div class="mc-stat"><div class="v" style="font-size:12px;padding-top:6px">${esc(fmtSigned(p10,names))} 〜 ${esc(fmtSigned(p90,names))}</div><div class="k">10〜90%の範囲</div></div>
  </div>`+svg+`<p class="note">青が${esc(sideLabel(0,names[0]))}の勝ち、赤が${esc(sideLabel(1,names[1]))}の勝ち。横軸は生存人数で、0より左が相手の生存、右が自分の生存。分布には全確率スキルの抽選ゆらぎに加えてモデル誤差込みの直交化残差（この編成では残差σ約${Math.round(stats.residSigma).toLocaleString("ja-JP")}人）を含むから、仕様の確率だけの分布より広いよ。</p>`;
  document.getElementById("mcresult").innerHTML=html;
}
const sweepCache=new Map();
function renderSweep(b,names){
  b=b||{sides:[readSide(0),readSide(1)]};
  names=names||[document.getElementById("name0").value,document.getElementById("name1").value];
  const total=+document.getElementById("total0").value;
  const spearPct=ratioState[0][1];
  const curShield=ratioState[0][0];
  const fp=optimalFingerprint(b);
  const cacheKey=fp+"|"+total+"|"+spearPct;
  let series=sweepCache.get(cacheKey);
  if(!series){
    series=[];
    const ctx=prepareBattle(b);
    for(let sh=30;sh<=65;sh++){
      const bow=100-sh-spearPct;
      if(bow<0)continue;
      const counts=countsFromRatio(total,[sh,spearPct,bow]);
      const res=marginOfCached(b,counts,ctx,fp);
      const tot=res.tot;
      series.push({shield:sh,signed:res.margin,own:tot[0],enemy:tot[1],mutual:tot[0]<100&&tot[1]<100});
    }
    if(sweepCache.size>=8)sweepCache.delete(sweepCache.keys().next().value);
    sweepCache.set(cacheKey,series);
  }
  if(!series.length){document.getElementById("sweepresult").innerHTML="";return series;}
  series.forEach((x,i)=>{
    if(!x.mutual){x.eff=x.signed;return;}
    let l=i-1;while(l>=0&&series[l].mutual)l--;
    let r=i+1;while(r<series.length&&series[r].mutual)r++;
    const vals=[];if(l>=0)vals.push(series[l].signed);if(r<series.length)vals.push(series[r].signed);
    x.eff=vals.length?vals.reduce((a,v)=>a+v,0)/vals.length:0;
  });
  series.forEach((x,i)=>{
    const lo=Math.max(0,i-1),hi=Math.min(series.length-1,i+1);
    let s=0;for(let j=lo;j<=hi;j++)s+=series[j].eff;
    x.smooth=s/(hi-lo+1);
  });
  const best=series.reduce((a,x)=>x.smooth>a.smooth?x:a,series[0]);
  const cur=series.reduce((a,x)=>Math.abs(x.shield-curShield)<Math.abs(a.shield-curShield)?x:a,series[0]);
  const hasMutual=series.some(x=>x.mutual);
  const W=360,H=190,padL=8,padR=8,padT=14,padB=24;
  const xMin=series[0].shield,xMax=series[series.length-1].shield;
  let yMin=Math.min(0,Math.min.apply(null,series.map(x=>Math.min(x.signed,x.smooth))));
  let yMax=Math.max(0,Math.max.apply(null,series.map(x=>Math.max(x.signed,x.smooth))));
  if(yMax-yMin<1000){yMax+=500;yMin-=500;}
  const X=sh=>padL+(W-padL-padR)*(sh-xMin)/((xMax-xMin)||1);
  const Y=v=>padT+(H-padT-padB)*(yMax-v)/(yMax-yMin);
  let svg=`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="盾比率スイープ">`;
  svg+=`<line x1="${padL}" y1="${Y(0)}" x2="${W-padR}" y2="${Y(0)}" stroke="#ffd97a" stroke-width="1.5" stroke-dasharray="4 3"/>`;
  svg+=`<polyline fill="none" stroke="#6ec1e4" stroke-width="2.5" points="${series.map(x=>X(x.shield).toFixed(1)+","+Y(x.smooth).toFixed(1)).join(" ")}"/>`;
  for(const x of series){
    if(x.mutual){
      const cx=X(x.shield),cy=Y(x.signed),r=5;
      svg+=`<polygon class="sweep-mutual" points="${cx},${cy-r} ${cx+r},${cy} ${cx},${cy+r} ${cx-r},${cy}" fill="none" stroke="#ffd97a" stroke-width="1.8"/>`;
    }else{
      svg+=`<circle class="sweep-raw" cx="${X(x.shield)}" cy="${Y(x.signed)}" r="1.6" fill="${x.signed>=0?"#4da3ff":"#ff6b5e"}" opacity="0.35"/>`;
    }
  }
  svg+=`<circle cx="${X(cur.shield)}" cy="${Y(cur.smooth)}" r="5" fill="none" stroke="#ffffff" stroke-width="2"/>`;
  svg+=`<text x="${X(best.shield)}" y="${Math.max(12,Y(best.smooth)-8)}" font-size="13" fill="#ffd97a" text-anchor="middle">★</text>`;
  svg+=`<text x="${padL}" y="${H-6}" font-size="10" fill="#a9bfd8">盾${xMin}%</text>`;
  svg+=`<text x="${W-padR}" y="${H-6}" font-size="10" fill="#a9bfd8" text-anchor="end">盾${xMax}%</text>`;
  svg+=`<text x="${W/2}" y="${H-6}" font-size="10" fill="#a9bfd8" text-anchor="middle">槍${spearPct}%固定</text></svg>`;
  let html=svg+`<p class="note">現在 盾${curShield}%：${esc(fmtSigned(cur.signed,names))}　／　最良（平滑化後） 盾${best.shield}%：${esc(fmtSigned(best.smooth,names))}</p>`;
  if(hasMutual)html+=`<p class="note">◇は両軍ほぼ全滅の境目（予測不安定、平滑化からは除外）</p>`;
  document.getElementById("sweepresult").innerHTML=html;
  return series;
}
/* 配布版: 「自分のデータ」は localStorage に保存した自分の入力を使う */
const OWN_SAVE_KEY="wosSimDistOwnV1";
function loadSavedOwnData(){
  try{
    if(typeof localStorage==="undefined")return null;
    const raw=localStorage.getItem(OWN_SAVE_KEY);
    if(!raw)return null;
    const cap=JSON.parse(raw);
    if(!cap||!Array.isArray(cap.N)||cap.N.length!==3)return null;
    return cap;
  }catch(e){return null;}
}
function saveOwnData(){
  const cap=captureSideUI(0);
  let ok=false;
  try{ localStorage.setItem(OWN_SAVE_KEY,JSON.stringify(cap)); ok=true; }catch(e){}
  const note=document.getElementById("ownSaveNote");
  if(note)note.textContent=ok?"保存したよ。次回から自動で入るね。":"保存できなかった（ブラウザの設定を確認してね）。";
  return ok;
}
function clearOwnData(){
  try{ localStorage.removeItem(OWN_SAVE_KEY); }catch(e){}
  const note=document.getElementById("ownSaveNote");
  if(note)note.textContent="保存を消したよ。";
  return true;
}
function restoreSavedOwnData(){
  const cap=loadSavedOwnData();
  if(!cap)return false;
  restoreSideUI(0,cap);
  ownBase=deriveImpliedBase(); updateBaseNote();
  const note=document.getElementById("ownSaveNote");
  if(note)note.textContent="保存した自分のデータを読み込んだよ。";
  return true;
}
function getMyLatestData(){
  const cap=loadSavedOwnData()||captureSideUI(0);
  const num=a=>a.map(v=>+v||0);
  return {battleNo:null,name:cap.name||"自分",total:+cap.total||0,
    N:num(cap.N),ratio:(cap.ratio||[50,10,40]).slice(),
    tier:num(cap.tier),fc:num(cap.fc),
    A:num(cap.A),D:num(cap.D),L:num(cap.L),H:num(cap.H),
    heroes:cap.heroes.slice(),tiers:cap.tiers.slice(),excl:cap.excl.slice()};
}
function updateMyDataLabels(){
  const d=getMyLatestData();
  const b1=document.getElementById("mydataBtn");
  if(b1)b1.textContent="👤 保存した自分のデータを入力";
  const b2=document.getElementById("replaceMeBtn");
  if(b2)b2.textContent="🔁 入れ替え（保存した自分のデータ）";
  return d;
}
function refreshReplaceChooser(){
  const d=getMyLatestData();
  const title=document.getElementById("replaceChooserTitle");
  if(title)title.textContent="どちらと入れ替える？（保存した自分のデータ）";
  for(let s=0;s<2;s++){
    const btn=document.getElementById("replaceChoice"+s);
    const nameEl=document.getElementById("name"+s);
    if(btn)btn.textContent="🔁 "+sideLabel(s,nameEl?nameEl.value:"")+" と入れ替え";
  }
  return d;
}
function hideReplaceChooser(){
  const box=document.getElementById("replaceChooser");
  if(box){box.classList.remove("open");box.style.display="none";}
  return false;
}
function toggleReplaceChooser(){
  const box=document.getElementById("replaceChooser");
  if(!box)return false;
  const isOpen=box.classList.contains("open");
  if(isOpen)return hideReplaceChooser();
  refreshReplaceChooser();
  box.classList.add("open");box.style.display="flex";
  if(box.scrollIntoView)box.scrollIntoView({behavior:"smooth",block:"nearest"});
  return true;
}
function chooseReplaceSide(s){
  hideReplaceChooser();
  return applyMyLatestData(s);
}
function applyMyLatestData(side,opts){
  const s=(side===1||side==="1")?1:0;
  if(s===0)clearUpgradePreview();
  hideReplaceChooser();
  const d=updateMyDataLabels();
  document.getElementById("name"+s).value=d.name;
  document.getElementById("total"+s).value=d.total;
  for(let k=0;k<3;k++){
    document.getElementById("n"+s+SLOT_KEY[k]).value=d.N[k];
    document.getElementById("t"+s+SLOT_KEY[k]).value=String(d.tier[k]);
    document.getElementById("fc"+s+SLOT_KEY[k]).value=String(d.fc[k]);
    document.getElementById("s"+s+"a"+k).value=d.A[k];
    document.getElementById("s"+s+"d"+k).value=d.D[k];
    document.getElementById("s"+s+"l"+k).value=d.L[k];
    document.getElementById("s"+s+"h"+k).value=d.H[k];
    document.getElementById("h"+s+SLOT_KEY[k]).value=d.heroes[k];
    document.getElementById("st"+s+SLOT_KEY[k]).value=String(d.tiers[k]/6);
    document.getElementById("x"+s+SLOT_KEY[k]).value=String(d.excl[k]);
    heroState[s][k]=d.heroes[k]; starTier[s][k]=d.tiers[k]; exclLevel[s][k]=d.excl[k];
  }
  ratioState[s]=d.ratio.slice();
  syncRatioControls(s,true);
  if(s===0){
    ownBase=deriveImpliedBase(); updateBaseNote();
  }
  const warn=document.getElementById("exclwarn");
  if(warn){warn.textContent="";warn.style.display="none";}
  updateSideTitles(); refreshHeroCards(); runSim();
  const result=document.getElementById("result");
  if(result&&result.scrollIntoView)result.scrollIntoView({behavior:"smooth",block:"start"});
  return true;
}
function captureSideUI(s){
  const cap={name:document.getElementById("name"+s).value,
    total:document.getElementById("total"+s).value,
    ratio:ratioState[s].slice(), N:[],tier:[],fc:[],A:[],D:[],L:[],H:[],
    heroes:[],tiers:[],excl:[]};
  for(let k=0;k<3;k++){
    cap.N[k]=document.getElementById("n"+s+SLOT_KEY[k]).value;
    cap.tier[k]=document.getElementById("t"+s+SLOT_KEY[k]).value;
    cap.fc[k]=document.getElementById("fc"+s+SLOT_KEY[k]).value;
    cap.A[k]=document.getElementById("s"+s+"a"+k).value;
    cap.D[k]=document.getElementById("s"+s+"d"+k).value;
    cap.L[k]=document.getElementById("s"+s+"l"+k).value;
    cap.H[k]=document.getElementById("s"+s+"h"+k).value;
    cap.heroes[k]=document.getElementById("h"+s+SLOT_KEY[k]).value;
    cap.tiers[k]=starTier[s][k]; cap.excl[k]=exclLevel[s][k];
  }
  return cap;
}
function restoreSideUI(s,cap){
  document.getElementById("name"+s).value=cap.name;
  document.getElementById("total"+s).value=cap.total;
  ratioState[s]=cap.ratio.slice();
  for(let k=0;k<3;k++){
    document.getElementById("n"+s+SLOT_KEY[k]).value=cap.N[k];
    document.getElementById("t"+s+SLOT_KEY[k]).value=String(cap.tier[k]);
    document.getElementById("fc"+s+SLOT_KEY[k]).value=String(cap.fc[k]);
    document.getElementById("s"+s+"a"+k).value=cap.A[k];
    document.getElementById("s"+s+"d"+k).value=cap.D[k];
    document.getElementById("s"+s+"l"+k).value=cap.L[k];
    document.getElementById("s"+s+"h"+k).value=cap.H[k];
    document.getElementById("h"+s+SLOT_KEY[k]).value=cap.heroes[k];
    document.getElementById("st"+s+SLOT_KEY[k]).value=String(cap.tiers[k]/6);
    document.getElementById("x"+s+SLOT_KEY[k]).value=String(cap.excl[k]);
    heroState[s][k]=cap.heroes[k]; starTier[s][k]=cap.tiers[k]; exclLevel[s][k]=cap.excl[k];
  }
  syncRatioControls(s,true);
}
function swapSides(){
  clearUpgradePreview();
  const a=captureSideUI(0), b=captureSideUI(1);
  restoreSideUI(0,b); restoreSideUI(1,a);
  updateSideTitles(); refreshHeroCards(); runSim();
  const result=document.getElementById("result");
  if(result&&result.scrollIntoView)result.scrollIntoView({behavior:"smooth",block:"start"});
  return true;
}
let upgradeSlot=2;
const upgHeroChoice=[null,null,"Blanchette"];
const upgHeroManual=[false,false,false];
let upgTimer=null, upgCalcToken=0;
function defaultUpgradeCandidate(k,curHero){
  const prefs=[["Gregory","Eleonora","Magnus","Gatot"],["Freya","Lloyd","Fred","Sonya"],["Blanchette","Hendrik","Rufus","Xura"]][k];
  for(const h of prefs)if(h!==curHero&&HERO_SLOTS[k].includes(h))return h;
  return HERO_SLOTS[k].find(h=>h!==curHero)||HERO_SLOTS[k][0];
}
function getUpgradeBaseInfo(b,k){
  const sd=b.sides[0];
  if(upgradePreview&&upgradePreview.slot===k){
    const p=upgradePreview;
    const curH=heroState[0][k], curT=starTier[0][k], curX=exclLevel[0][k];
    const dAD=heroExp(p.baseHero,p.baseTier)-heroExp(curH,curT);
    const dLH=(EXCL_STEP[p.baseHero]||0)*p.baseExcl-(EXCL_STEP[curH]||0)*curX;
    const A=sd.A.slice(), D=sd.D.slice(), L=sd.L.slice(), H=sd.H.slice();
    A[k]=round2(A[k]+dAD); D[k]=round2(D[k]+dAD);
    L[k]=round2(L[k]+dLH); H[k]=round2(H[k]+dLH);
    const heroes=sd.heroes.slice(), stars=(sd.stars||[5,5,5]).slice();
    heroes[k]=p.baseHero; stars[k]=p.baseTier/6;
    return {hero:p.baseHero,tier:p.baseTier,excl:p.baseExcl,side:Object.assign({},sd,{A:A,D:D,L:L,H:H,heroes:heroes,stars:stars})};
  }
  return {hero:heroState[0][k],tier:starTier[0][k],excl:exclLevel[0][k],side:sd};
}
function buildCandidateSide(baseInfo,k,candHero,candTier,candExcl){
  const sd=baseInfo.side;
  const dAD=heroExp(candHero,candTier)-heroExp(baseInfo.hero,baseInfo.tier);
  const dLH=(EXCL_STEP[candHero]||0)*candExcl-(EXCL_STEP[baseInfo.hero]||0)*baseInfo.excl;
  const A=sd.A.slice(), D=sd.D.slice(), L=sd.L.slice(), H=sd.H.slice();
  A[k]=round2(A[k]+dAD); D[k]=round2(D[k]+dAD);
  L[k]=round2(L[k]+dLH); H[k]=round2(H[k]+dLH);
  const heroes=sd.heroes.slice(), stars=(sd.stars||[5,5,5]).slice();
  heroes[k]=candHero; stars[k]=candTier/6;
  return Object.assign({},sd,{A:A,D:D,L:L,H:H,heroes:heroes,stars:stars});
}
function syncUpgradeControls(baseHero){
  for(let k=0;k<3;k++){
    const btn=document.getElementById("upgSlot"+k);
    if(btn&&btn.classList)btn.classList.toggle("on",k===upgradeSlot);
  }
  const sel=document.getElementById("upgHero");
  if(!sel)return;
  let want=upgHeroChoice[upgradeSlot];
  if(!want||!HERO_SLOTS[upgradeSlot].includes(want)||(!upgHeroManual[upgradeSlot]&&want===baseHero&&!(upgradePreview&&upgradePreview.slot===upgradeSlot))){
    want=defaultUpgradeCandidate(upgradeSlot,baseHero);
    upgHeroChoice[upgradeSlot]=want;
  }
  const curOpts=sel.children?sel.children.length:0;
  if(curOpts!==HERO_SLOTS[upgradeSlot].length||sel.getAttribute("data-slot")!==String(upgradeSlot)){
    sel.innerHTML="";
    sel.setAttribute("data-slot",String(upgradeSlot));
    for(const h of HERO_SLOTS[upgradeSlot]){
      const o=document.createElement("option");
      o.value=h;
      const gen=HERO_GEN_ALL[h];
      o.textContent=(HERO_JA[h]||h)+" (S"+gen+")";
      sel.appendChild(o);
    }
  }
  sel.value=want;
}
function setUpgradeSlot(k){
  if(upgradePreview&&upgradePreview.slot!==k)restoreUpgradePreview(true);
  upgradeSlot=k;
  renderUpgradeMatrix();
}
function onUpgradeHeroSelect(){
  const sel=document.getElementById("upgHero");
  if(sel){upgHeroChoice[upgradeSlot]=sel.value;upgHeroManual[upgradeSlot]=true;}
  renderUpgradeMatrix();
}
function previewUpgradeCell(k,candHero,tier,excl){
  if(upgradePreview&&upgradePreview.slot===k&&upgradePreview.candHero===candHero&&upgradePreview.tier===tier&&upgradePreview.excl===excl){
    return restoreUpgradePreview(false);
  }
  if(upgradePreview&&upgradePreview.slot!==k)restoreUpgradePreview(true);
  if(!upgradePreview){
    upgradePreview={
      slot:k,
      baseHero:heroState[0][k],baseTier:starTier[0][k],baseExcl:exclLevel[0][k],
      baseADLH:[+document.getElementById("s0a"+k).value,+document.getElementById("s0d"+k).value,+document.getElementById("s0l"+k).value,+document.getElementById("s0h"+k).value],
      candHero:candHero,tier:tier,excl:excl
    };
  }else{
    upgradePreview.candHero=candHero; upgradePreview.tier=tier; upgradePreview.excl=excl;
  }
  applyingUpgPreview=true;
  const dAD=heroExp(candHero,tier)-heroExp(upgradePreview.baseHero,upgradePreview.baseTier);
  const dLH=(EXCL_STEP[candHero]||0)*excl-(EXCL_STEP[upgradePreview.baseHero]||0)*upgradePreview.baseExcl;
  document.getElementById("s0a"+k).value=round2(upgradePreview.baseADLH[0]+dAD);
  document.getElementById("s0d"+k).value=round2(upgradePreview.baseADLH[1]+dAD);
  document.getElementById("s0l"+k).value=round2(upgradePreview.baseADLH[2]+dLH);
  document.getElementById("s0h"+k).value=round2(upgradePreview.baseADLH[3]+dLH);
  document.getElementById("h0"+SLOT_KEY[k]).value=candHero;
  document.getElementById("st0"+SLOT_KEY[k]).value=String(tier/6);
  document.getElementById("x0"+SLOT_KEY[k]).value=String(excl);
  heroState[0][k]=candHero; starTier[0][k]=tier; exclLevel[0][k]=excl;
  applyingUpgPreview=false;
  refreshHeroCards();
  runSim();
}
function restoreUpgradePreview(silent){
  if(!upgradePreview)return;
  const p=upgradePreview, k=p.slot;
  upgradePreview=null;
  applyingUpgPreview=true;
  document.getElementById("s0a"+k).value=round2(p.baseADLH[0]);
  document.getElementById("s0d"+k).value=round2(p.baseADLH[1]);
  document.getElementById("s0l"+k).value=round2(p.baseADLH[2]);
  document.getElementById("s0h"+k).value=round2(p.baseADLH[3]);
  document.getElementById("h0"+SLOT_KEY[k]).value=p.baseHero;
  document.getElementById("st0"+SLOT_KEY[k]).value=String(p.baseTier/6);
  document.getElementById("x0"+SLOT_KEY[k]).value=String(p.baseExcl);
  heroState[0][k]=p.baseHero; starTier[0][k]=p.baseTier; exclLevel[0][k]=p.baseExcl;
  applyingUpgPreview=false;
  if(!silent){refreshHeroCards();runSim();}
}
function fmtDiffCompact(v){
  const r=Math.round(v), sign=r>0?"+":"";
  if(Math.abs(r)>=10000)return sign+(r/10000).toFixed(1)+"万";
  return sign+r.toLocaleString("ja-JP");
}
function evalSideMargin(side0,side1){
  const bt={sides:[side0,side1]};
  const inc=simulate(bt);
  const t0=side0.N[0]*(1-inc[0][0])+side0.N[1]*(1-inc[0][1])+side0.N[2]*(1-inc[0][2]);
  const t1=side1.N[0]*(1-inc[1][0])+side1.N[1]*(1-inc[1][1])+side1.N[2]*(1-inc[1][2]);
  return t0-t1;
}
function scheduleUpgradeMatrix(b){
  if(upgTimer)clearTimeout(upgTimer);
  upgTimer=setTimeout(()=>{upgTimer=null;renderUpgradeMatrix(b);},40);
}
function renderUpgradePreviewBar(){
  const bar=document.getElementById("upgPreviewBar");
  if(!bar)return;
  if(!upgradePreview){bar.innerHTML="";return;}
  const p=upgradePreview;
  bar.innerHTML=`<div class="upg-preview"><span>✨ 自分に仮適用中：${esc(HERO_JA[p.candHero]||p.candHero)}（${starLabel(p.tier)}・専用Lv${p.excl}）<br><span style="font-weight:400;opacity:.9">比較基準：${esc(HERO_JA[p.baseHero]||p.baseHero)}（${starLabel(p.baseTier)}・専用Lv${p.baseExcl}）</span></span><button type="button" onclick="restoreUpgradePreview(false)">↩ 元の${esc(HERO_JA[p.baseHero]||p.baseHero)}に戻す</button></div>`;
}
function renderUpgradeMatrix(b){
  const el=document.getElementById("upgResult");
  if(!el)return;
  b=b||{sides:[readSide(0),readSide(1)]};
  const k=upgradeSlot;
  const baseInfo=getUpgradeBaseInfo(b,k);
  syncUpgradeControls(baseInfo.hero);
  renderUpgradePreviewBar();
  const candHero=document.getElementById("upgHero").value;
  const stepMode=(document.getElementById("upgStep")&&document.getElementById("upgStep").value)||"std";
  const tiers=stepMode==="fine"?[18,20,21,22,23,24,25,26,27,28,29,30]:[18,21,24,26,28,30];
  const excls=[0,2,4,6,8,10];
  const token=++upgCalcToken;
  const baseHeroJa=HERO_JA[baseInfo.hero]||baseInfo.hero;
  const candHeroJa=HERO_JA[candHero]||candHero;

  {
    const opp=b.sides[1];
    const baseMargin=evalSideMargin(baseInfo.side,opp);
    const grid=tiers.map(t=>excls.map(x=>{
      const m=evalSideMargin(buildCandidateSide(baseInfo,k,candHero,t,x),opp);
      return {tier:t,excl:x,margin:m,diff:m-baseMargin};
    }));
    const exactCross=excls.map((x,ci)=>{
      if(grid[grid.length-1][ci].diff<-0.5)return null;
      let lo=0, hi=30;
      for(let ri=0;ri<tiers.length;ri++){
        if(grid[ri][ci].diff>=-0.5){hi=tiers[ri];lo=ri>0?tiers[ri-1]+1:0;break;}
      }
      while(lo<hi){
        const mid=(lo+hi)>>1;
        const m=evalSideMargin(buildCandidateSide(baseInfo,k,candHero,mid,x),opp);
        if(m-baseMargin>=-0.5)hi=mid; else lo=mid+1;
      }
      return lo;
    });
    renderUpgradeTableHTML(el,k,baseInfo,candHero,baseHeroJa,candHeroJa,tiers,excls,grid,exactCross,{mode:"current",baseMargin:baseMargin});
    return;
  }

}

function renderUpgradeTableHTML(el,k,baseInfo,candHero,baseHeroJa,candHeroJa,tiers,excls,grid,exactCross,meta){
  let chips="";
  for(let ci=0;ci<excls.length;ci++){
    const x=excls[ci], cr=exactCross[ci];
    if(x===0&&cr===null)continue;
    chips+=cr!==null
      ?`<span class="upg-chip ok">専用Lv${x}：<b>${starLabel(cr)}〜</b></span>`
      :`<span class="upg-chip">専用Lv${x}：5★でも未到達</span>`;
  }
  const baseDesc=`${esc(baseHeroJa)}（${starLabel(baseInfo.tier)}・専用Lv${baseInfo.excl}）`;
  const targetDesc=`現在の相手（基準生存差 ${fmtDiffCompact(meta.baseMargin)}人）`;
  let html=`<div class="upg-summary">📌 <b>${baseDesc}</b> を上回る <b>${esc(candHeroJa)}</b> の最短交代ライン<br><span style="color:#a9bfd8;font-size:11px">比較対象：${targetDesc}</span><div class="upg-chips">${chips||`<span class="upg-chip">この条件では5★・専用Lv10でも基準に届きません</span>`}</div></div>`;

  const firstCrossRow=excls.map((_,ci)=>{
    for(let ri=0;ri<tiers.length;ri++){
      const c=grid[ri][ci];
      const ok=c.diff>=-0.5;
      if(ok)return ri;
    }
    return -1;
  });

  html+=`<div class="upg-wrap"><table class="upg-tbl"><tr><th>星 ＼ 専用</th>${excls.map(x=>`<th>Lv${x}</th>`).join("")}</tr>`;
  for(let ri=0;ri<tiers.length;ri++){
    const t=tiers[ri];
    html+=`<tr><td class="upg-star">${starLabel(t)}</td>`;
    for(let ci=0;ci<excls.length;ci++){
      const x=excls[ci], c=grid[ri][ci];
      const isAct=!!(upgradePreview&&upgradePreview.slot===k&&upgradePreview.candHero===candHero&&upgradePreview.tier===t&&upgradePreview.excl===x);
      const isCross=firstCrossRow[ci]===ri;
      let cls="lose", mainTxt="", subTxt="";
      const flipWin=meta.baseMargin<=0&&c.margin>0;
      const flipLose=meta.baseMargin>0&&c.margin<=0;
      if(flipWin){cls="flipwin";subTxt="★逆転勝";}
      else if(flipLose){cls="fliplose";subTxt="逆転負";}
      else if(c.diff>=-0.5){cls="win";subTxt=c.margin>0?"優勢拡大":"劣勢縮小";}
      else{cls="lose";subTxt="基準以下";}
      mainTxt=fmtDiffCompact(c.diff);
      html+=`<td class="ucell ${cls}${isCross?" cross":""}${isAct?" active":""}" onclick="previewUpgradeCell(${k},'${candHero}',${t},${x})" title="タップで${esc(candHeroJa)}（${starLabel(t)}・専用Lv${x}）を自分に仮適用">${mainTxt}<span class="usub">${subTxt}</span></td>`;
    }
    html+=`</tr>`;
  }
  html+=`</table></div>`;
  el.innerHTML=html;
}

