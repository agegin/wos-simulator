// ---- v93 / v178 3フェーズ対称同時解決エンジン ----
// ホワサバ仕様厳守（通常攻撃の先頭集中 BETA=0・兵種基礎表・兵種スキル・英雄スキル倍率と周期は完全固定）。
const V3_SCALE=0.02239948245120188, V3_SOFTCAP=0.03202545753477816, V3_ALPHA=0.6830381564945109, V3_GAMMA=0.5373397329344912,
      V3_ETA=0.33185052563286077, V3_WROW=0.5093168945214938, V3_PSAT=8.189636660982167, V3_STATPOW=1.090463774040217, V3_CRITD=1.803563250889195;
const HEROES=["Magnus","Hendrik","Mia","Fred","Bradley","Gatot","Xura","Blanchette","Edith","Renee","Freya","Hector","Gregory","Nora","WuMing","Gordon","Wayne","Sonya","Reina","Sergey","Bahiti","Jasmine","Jessie","Patrick","LingXue","LumakBokan","Jasser","SeoYoon","Jeronimo","Natalia","Zinman","Flint","Philly","Alonso","Logan","Greg","Ahmose","Lynn","Gwen","Eleonora","Lloyd","Rufus","Eugene","Smith","Charlie","Cloris","Gina","Hervor","Karol","Ligeia","Gisela","Flora","Vulcanus","Elif","Dominic","Cara"];
const HERO_JA={Magnus:"マグヌス",Hendrik:"ヘンドリック",Mia:"ミア",Fred:"フレッド",Bradley:"ブラッドリー",Gatot:"ガトー",Xura:"シュラ",Blanchette:"ブランシュ",Edith:"エディス",Renee:"レネー",Freya:"フレイヤ",Hector:"ヘクトー",Gregory:"グレゴリー",Nora:"ノラ",WuMing:"無名",Gordon:"ゴードン",Wayne:"ウェイン",Sonya:"ソニア",Reina:"レイナ",Jessie:"ジェシー",Patrick:"パトリック",LingXue:"リンセツ",LumakBokan:"ルム・ボーガン",Jasser:"ジャセル",SeoYoon:"ソユン",Jeronimo:"ジェロニモ",Natalia:"ナタリア",Zinman:"ジンマン",Flint:"フリント",Philly:"フレンダー",Alonso:"アロンゾ",Logan:"ローガン",Greg:"グレッグ",Ahmose:"アクモス",Lynn:"リオン",Gwen:"グエン",Eleonora:"エリオノーラ",Lloyd:"ロイド",Rufus:"ルーファス",Eugene:"ユージーン",Smith:"スミス",Charlie:"チャーリー",Cloris:"クラリス",Gina:"ジーナ",Sergey:"セルゲイ",Bahiti:"バシティ",Jasmine:"ジャスミン",Hervor:"ヘルヴィル",Karol:"カロール",Ligeia:"ライジーア",Gisela:"ギーゼラ",Flora:"フローラ",Vulcanus:"ウルカヌス",Elif:"エリーフ",Dominic:"ドミニク",Cara:"カーラ"};

function skillFactor(star){return Math.min(5,star+1)/5;}
function sideMods(heroes, enemyHeroes, stars, enemyStars){
  const F=(name,list,st)=>{const i=list.indexOf(name);return (st&&i>=0)?skillFactor(st[i]):1;};
  const SC=(x,f)=>1+(x-1)*f;
  const m={atk:1.0,leth:1.0,curse:1.0,defBy:[1,1,1],dealtBy:[1,1,1],takenBy:[1,1,1],vsBonus:{},hpAll:1.0,skillMult:1.0,hector:false,crit:false,atkPts:0,lethPts:0,defPts:[0,0,0],hpPts:0};
  const H=new Set(heroes), E=new Set(enemyHeroes);
  if(H.has("Magnus")){const f=F("Magnus",heroes,stars);m.atkPts+=25*f;m.defPts[0]+=20*f;m.takenBy[0]*=SC(0.90,f);m.dealtBy[2]*=SC(1.10,f);}
  if(H.has("Bradley")){const f=F("Bradley",heroes,stars);m.atkPts+=25*f;for(let i=0;i<3;i++){m.vsBonus[i+",1"]=(m.vsBonus[i+",1"]||1)*SC(1.30,f);m.vsBonus[i+",0"]=(m.vsBonus[i+",0"]||1)*SC(1.25,f);}}
  if(H.has("Mia")){const f=F("Mia",heroes,stars);m.curse*=SC(1.25,f);for(let i=0;i<3;i++){m.dealtBy[i]*=SC(1.25,f);m.takenBy[i]*=SC(0.80,f);}}
  if(H.has("Gatot")){m.defPts[0]+=30*F("Gatot",heroes,stars);}
  if(H.has("Xura")){const f=F("Xura",heroes,stars);for(let i=0;i<3;i++)m.takenBy[i]*=SC(0.80,f);m.dealtBy[2]*=SC(1.10,f);m.takenBy[2]*=SC(0.85,f);}
  if(H.has("Freya")){const f=F("Freya",heroes,stars);m.dealtBy[1]*=SC(1.50,f);m.dealtBy[0]*=SC(1.15,f);m.dealtBy[2]*=SC(1.15,f);m.takenBy[0]*=SC(0.85,f);m.takenBy[2]*=SC(0.85,f);}
  if(H.has("Edith")){const f=F("Edith",heroes,stars);m.takenBy[2]*=SC(0.80,f);m.dealtBy[1]*=SC(1.20,f);m.takenBy[0]*=SC(0.80,f);m.hpPts+=25*f;}
  if(H.has("Blanchette")){m.lethPts+=25*F("Blanchette",heroes,stars);}
  if(H.has("Hector")){const f=F("Hector",heroes,stars);for(let i=0;i<3;i++){m.takenBy[i]*=SC(0.80,f);m.dealtBy[i]*=SC(1.25,f);}m.hector=true;}
  if(H.has("Gregory")){const f=F("Gregory",heroes,stars);m.atkPts+=15*f;for(let i=0;i<3;i++)m.defPts[i]+=10*f;m.takenBy[0]*=SC(0.80,f);m.crit=true;}
  if(H.has("Nora")){const f=F("Nora",heroes,stars);m.dealtBy[0]*=SC(1.15,f);m.dealtBy[2]*=SC(1.15,f);m.takenBy[0]*=SC(0.85,f);m.takenBy[2]*=SC(0.85,f);}
  if(H.has("WuMing")){const f=F("WuMing",heroes,stars);m.takenBy[0]*=SC(0.75,f);for(let i=0;i<3;i++)m.dealtBy[i]*=SC(1.20,f);m.skillMult*=SC(1.25,f);}
  if(H.has("Reina")){const f=F("Reina",heroes,stars);for(let i=0;i<3;i++)m.dealtBy[i]*=SC(1.30,f);m.dealtBy[1]*=SC(1.50,f);}
  if(H.has("Sonya")){const f=F("Sonya",heroes,stars);for(let i=0;i<3;i++)m.dealtBy[i]*=SC(1.20,f);}
  if(H.has("Wayne")){m.crit=true;}
  if(H.has("Sergey")){const f=F("Sergey",heroes,stars);for(let i=0;i<3;i++)m.takenBy[i]*=SC(0.80,f);}
  if(H.has("Bahiti")){const f=F("Bahiti",heroes,stars);for(let i=0;i<3;i++){m.takenBy[i]*=SC(0.80,f);m.dealtBy[i]*=SC(1.25,f);}}
  if(H.has("Jasmine")){const f=F("Jasmine",heroes,stars);for(let i=0;i<3;i++){m.takenBy[i]*=SC(0.80,f);m.dealtBy[i]*=SC(1.25,f)*SC(1.25,f);}}
  if(H.has("Jessie")){const f=F("Jessie",heroes,stars);for(let i=0;i<3;i++){m.dealtBy[i]*=SC(1.25,f);m.takenBy[i]*=SC(0.80,f);}}
  if(H.has("Patrick")){const f=F("Patrick",heroes,stars);m.hpPts+=25*f;m.atkPts+=25*f;}
  if(H.has("Jasser")){const f=F("Jasser",heroes,stars);for(let i=0;i<3;i++)m.dealtBy[i]*=SC(1.25,f);}
  if(H.has("SeoYoon")){m.atkPts+=25*F("SeoYoon",heroes,stars);}
  if(H.has("Jeronimo")){const f=F("Jeronimo",heroes,stars);m.atkPts+=25*f;for(let i=0;i<3;i++)m.dealtBy[i]*=SC(1.25,f);}
  if(H.has("Natalia")){const f=F("Natalia",heroes,stars);m.atkPts+=25*f;for(let i=0;i<3;i++){m.takenBy[i]*=SC(0.80,f);m.dealtBy[i]*=SC(1.25,f);}}
  if(H.has("Zinman")){const f=F("Zinman",heroes,stars);m.hpPts+=10*f;m.lethPts+=25*f;for(let i=0;i<3;i++)m.defPts[i]+=10*f;}
  if(H.has("Flint")){const f=F("Flint",heroes,stars);m.dealtBy[0]*=SC(2.0,f);m.atkPts+=25*f;m.lethPts+=25*f;}
  if(H.has("Philly")){const f=F("Philly",heroes,stars);m.atkPts+=15*f;for(let i=0;i<3;i++){m.defPts[i]+=10*f;m.dealtBy[i]*=SC(1.25,f);m.takenBy[i]*=SC(0.80,f);}}
  if(H.has("Alonso")){const f=F("Alonso",heroes,stars);m.lethPts+=20*f;for(let i=0;i<3;i++)m.dealtBy[i]*=SC(1.25,f);}
  if(H.has("Logan")){const f=F("Logan",heroes,stars);m.hpPts+=25*f;for(let i=0;i<3;i++)m.takenBy[i]*=SC(0.80,f);}
  if(H.has("Greg")){const f=F("Greg",heroes,stars);m.hpPts+=25*f;for(let i=0;i<3;i++)m.dealtBy[i]*=SC(1.08,f);}
  if(H.has("Ahmose")){m.dealtBy[0]*=SC(2.0,F("Ahmose",heroes,stars));}
  if(H.has("Lynn")){const f=F("Lynn",heroes,stars);for(let i=0;i<3;i++)m.dealtBy[i]*=SC(1.20,f);}
  if(H.has("Gwen")){m.curse*=SC(1.25,F("Gwen",heroes,stars));}
  if(H.has("Eleonora")){const f=F("Eleonora",heroes,stars);m.hpPts+=25*f;m.takenBy[0]*=SC(0.90,f);m.dealtBy[2]*=SC(1.10,f);}
  if(H.has("Lloyd")){m.lethPts+=20*F("Lloyd",heroes,stars);}
  if(H.has("Rufus")){m.atkPts+=25*F("Rufus",heroes,stars);}
  if(H.has("Hervor")){const f=F("Hervor",heroes,stars);m.lethPts+=25*f;m.takenBy[0]*=SC(0.75,f)*SC(0.85,f);m.dealtBy[0]*=SC(1.10,f);}
  if(H.has("Karol")){const f=F("Karol",heroes,stars);m.atkPts+=15*f;for(let i=0;i<3;i++){m.takenBy[i]*=SC(0.80,f);m.defPts[i]+=10*f;m.vsBonus[i+",1"]=(m.vsBonus[i+",1"]||1)*SC(1.30,f);m.vsBonus[i+",0"]=(m.vsBonus[i+",0"]||1)*SC(1.25,f);}}
  if(H.has("Gisela")){const f=F("Gisela",heroes,stars);m.defPts[0]+=30*f;for(let i=0;i<3;i++){m.defPts[i]+=20*f;m.takenBy[i]*=SC(0.80,f);}}
  if(H.has("Flora")){const f=F("Flora",heroes,stars);m.curse*=SC(1.25,f);m.takenBy[0]*=SC(0.75,f);m.dealtBy[1]*=SC(1.25,f);}
  if(H.has("Elif")){const f=F("Elif",heroes,stars);m.atkPts+=15*f;for(let i=0;i<3;i++)m.defPts[i]+=10*f;}
  if(H.has("Dominic")){const f=F("Dominic",heroes,stars);for(let i=0;i<3;i++)m.dealtBy[i]*=SC(1.20,f);m.dealtBy[1]*=SC(1.60,f);m.dealtBy[0]*=SC(1.15,f);m.dealtBy[2]*=SC(1.15,f);m.takenBy[0]*=SC(0.85,f);m.takenBy[2]*=SC(0.85,f);}
  if(H.has("Cara")){const f=F("Cara",heroes,stars);for(let i=0;i<3;i++)m.dealtBy[i]*=SC(1.30,f);}
  if(E.has("LingXue")){m.atk*=SC(0.80,F("LingXue",enemyHeroes,enemyStars));}
  if(E.has("Logan")){m.atk*=SC(0.80,F("Logan",enemyHeroes,enemyStars));}
  if(E.has("LumakBokan")){const f=F("LumakBokan",enemyHeroes,enemyStars);for(let i=0;i<3;i++)m.dealtBy[i]*=SC(0.80,f);}
  if(E.has("Lynn")){const f=F("Lynn",enemyHeroes,enemyStars);for(let i=0;i<3;i++)m.dealtBy[i]*=SC(0.80,f);}
  if(E.has("Alonso")){const f=F("Alonso",enemyHeroes,enemyStars);for(let i=0;i<3;i++)m.dealtBy[i]*=SC(0.90,f);}
  if(E.has("Greg")){const f=F("Greg",enemyHeroes,enemyStars);for(let i=0;i<3;i++)m.dealtBy[i]*=SC(0.90,f);}
  if(E.has("Lloyd")){m.leth*=SC(0.80,F("Lloyd",enemyHeroes,enemyStars));}
  if(E.has("Rufus")){m.leth*=SC(0.90,F("Rufus",enemyHeroes,enemyStars));}
  if(E.has("Sergey")){m.atk*=SC(0.80,F("Sergey",enemyHeroes,enemyStars));}
  if(E.has("Gatot")){m.atk*=SC(0.75,F("Gatot",enemyHeroes,enemyStars));}
  if(E.has("Freya")){m.atk*=SC(0.80,F("Freya",enemyHeroes,enemyStars));}
  if(E.has("Hendrik")){const f=F("Hendrik",enemyHeroes,enemyStars);for(let i=0;i<3;i++)m.defBy[i]*=SC(0.75,f);}
  if(E.has("Fred")){const f=F("Fred",enemyHeroes,enemyStars);m.leth*=SC(0.80,f);m.takenBy[0]*=SC(1.20,f);}
  if(E.has("Ligeia")){const f=F("Ligeia",enemyHeroes,enemyStars);for(let i=0;i<3;i++)m.defBy[i]*=SC(0.75,f);}
  if(E.has("Vulcanus")){m.atk*=SC(0.80,F("Vulcanus",enemyHeroes,enemyStars));}
  if(E.has("Elif")){m.atk*=SC(0.75,F("Elif",enemyHeroes,enemyStars));}
  if(E.has("Cara")){m.leth*=SC(0.80,F("Cara",enemyHeroes,enemyStars));}
  return m;
}

const BASE_STATS={10:[[[10,13,15,10],[11,14,16,10],[12,16,17,11],[13,17,18,12],[13,18,19,13],[14,20,20,13],[14,21,21,13],[15,22,22,14],[15,23,23,15],[16,25,24,15],[18,26,25,16]],[[13,11,11,14],[14,12,11,15],[16,13,12,16],[17,14,13,17],[18,14,13,18],[20,15,14,19],[21,15,14,20],[22,16,15,21],[23,17,15,22],[25,17,16,23],[26,19,17,24]],[[14,10,10,15],[15,11,11,16],[17,12,12,17],[18,13,13,18],[19,14,13,19],[21,14,14,20],[22,15,14,21],[23,15,15,22],[24,16,15,23],[26,17,16,24],[27,19,17,25]]],11:[[[12,15,17,12],[13,16,18,12],[14,17,19,13],[15,18,20,14],[15,19,21,15],[16,22,22,15],[17,23,23,16],[17,24,24,16],[18,25,25,17],[18,27,26,17],[19,28,27,18]],[[15,13,13,16],[16,14,13,17],[18,15,14,18],[19,16,15,19],[20,16,15,20],[22,17,16,21],[23,17,16,22],[24,18,17,23],[25,19,17,24],[27,19,18,25],[28,21,20,26]],[[16,12,12,17],[17,13,13,18],[19,14,14,19],[20,15,15,20],[21,16,15,21],[23,16,16,22],[24,17,16,23],[25,18,17,24],[26,19,18,25],[28,19,18,26],[30,21,20,27]]]};
function baseStats(tier,fc,t){if(tier===12){const b=BASE_STATS[11][t][fc];return [b[0]+3,b[1]+3,b[2]+3,b[3]+3];}return BASE_STATS[tier][t][fc];}
function baseAL(tier,fc,t){const b=baseStats(tier,fc,t);return b[0]*b[3];}
function baseHD(tier,fc,t){const b=baseStats(tier,fc,t);return b[2]*b[1];}

function troopFireFac(fc,i){
  if(i===1)return fc>=5?1.15:(fc>=3?1.10:1.0);
  if(i===2){const g=fc>=10?1.33825:(fc>=8?1.274:(fc>=5?1.15:(fc>=3?1.10:1.0)));return 1.10*g;}
  return 1.0;
}
function troopTakenFac(fc,t){
  if(t===0){if(fc>=10)return 0.80875;if(fc>=8)return 0.8275;if(fc>=5)return 0.865;if(fc>=3)return 0.910;return 1.0;}
  if(t===1){if(fc>=10)return 0.925;if(fc>=8)return 0.95;}
  return 1.0;
}
function gauss01(rng){
  const u=Math.min(1-1e-12,Math.max(1e-12,rng()));
  return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*rng());
}
function binomialFrac(rng,alive,p){
  const n=Math.max(1,Math.round(alive));
  if(n<50){
    let k=0; for(let j=0;j<n;j++)if(rng()<p)k++;
    return k/n;
  }
  const k=Math.round(n*p+Math.sqrt(n*p*(1-p))*gauss01(rng));
  return Math.min(n,Math.max(0,k))/n;
}
const FLAG_HEROES=["Ahmose","Bradley","Jeronimo","Eleonora","Nora","Sonya","Fred","Gordon","Wayne","Xura","Blanchette","Gatot","Hendrik","Renee","Lloyd","Rufus","Lynn","Gwen","Reina","WuMing","Hector","Freya","Gregory","Mia","Magnus","Hervor","Ligeia","Gisela","Flora","Vulcanus","Elif","Dominic","Cara"];
const preparedCache=new WeakMap();
function prepareBattle(battle){
  let ctx=preparedCache.get(battle);
  if(ctx)return ctx;
  const sides=battle.sides;
  const H=[sides[0].heroes,sides[1].heroes];
  const ST=sides.map(s=>s.stars||[5,5,5]);
  const mods=[sideMods(H[0],H[1],ST[0],ST[1]),sideMods(H[1],H[0],ST[1],ST[0])];
  const fcs=sides.map(s=>s.fc||[9,9,9]);
  const tiers=sides.map(s=>s.tier||[11,11,11]);
  const flags=[{},{}], fac=[{},{}];
  for(let s=0;s<2;s++)for(const name of FLAG_HEROES){
    const idx=H[s].indexOf(name);
    flags[s][name]=idx>=0;
    fac[s][name]=idx>=0?skillFactor(ST[s][idx]):1;
  }
  const vs=[new Array(9).fill(1),new Array(9).fill(1)];
  for(let s=0;s<2;s++)for(let i=0;i<3;i++)for(let t=0;t<3;t++)
    vs[s][i*3+t]=mods[s].vsBonus[i+","+t]||1;
  const bSt=[[],[]], fireFac=[[],[]], takenFac=[[],[]], takenBase=[[],[]];
  const offStat=[[0,0,0],[0,0,0]], defStatBase=[[0,0,0],[0,0,0]];
  for(let s=0;s<2;s++){
    const sm=mods[s], ss=sides[s];
    for(let i=0;i<3;i++){
      const b=baseStats(tiers[s][i],fcs[s][i],i);
      bSt[s][i]=b;
      fireFac[s][i]=troopFireFac(fcs[s][i],i);
      takenFac[s][i]=troopTakenFac(fcs[s][i],i);
      takenBase[s][i]=mods[s].curse*mods[1-s].takenBy[i];
      const atkTerm=b[0]*(1+ss.A[i]/100)*(1+sm.atkPts/100)*sm.atk;
      const lethTerm=b[3]*(1+ss.L[i]/100)*(1+sm.lethPts/100)*sm.leth;
      offStat[s][i]=Math.pow(atkTerm*lethTerm,V3_STATPOW);
      const hpTerm=b[2]*(1+ss.H[i]/100)*(1+sm.hpPts/100)*sm.hpAll;
      defStatBase[s][i]=hpTerm*b[1];
    }
  }
  ctx={mods:mods,fcs:fcs,tiers:tiers,flags:flags,fac:fac,vs:vs,bSt:bSt,fireFac:fireFac,takenFac:takenFac,takenBase:takenBase,offStat:offStat,defStatBase:defStatBase};
  preparedCache.set(battle,ctx);
  return ctx;
}
function simulate(battle,rng,ctx,logOut){
  ctx=ctx||prepareBattle(battle);
  const SC=(x,f)=>1+(x-1)*f;
  const sides=battle.sides, mods=ctx.mods, flags=ctx.flags, fac=ctx.fac, fcs=ctx.fcs;
  const vsA=ctx.vs, fireFacA=ctx.fireFac, takenFacA=ctx.takenFac, takenBase=ctx.takenBase;
  const offStat=ctx.offStat, defStatBase=ctx.defStatBase;
  const alive=[sides[0].N.map(x=>x*1.0),sides[1].N.map(x=>x*1.0)];
  const init=[alive[0].slice(),alive[1].slice()];
  const totInit=[init[0][0]+init[0][1]+init[0][2],init[1][0]+init[1][1]+init[1][2]];
  let lastTurn=0, wipeTurn=null, chKills=null, srcKills=null, barAbs=null, skillM=null, hitsRow=null;
  if(logOut){
    wipeTurn=[init[0].map(n=>n>0.5?0:-1),init[1].map(n=>n>0.5?0:-1)];
    chKills=[[0,0,0],[0,0,0]];
    srcKills=[[0,0,0],[0,0,0]];
    barAbs=[0,0];
    skillM=[{},{}];
    hitsRow=[[0,0,0],[0,0,0]];
  }
  // v93.2: 槍行の兵数スケーリングにオフセット20000（薄い槍を相対的に強く、厚い槍を相対的に弱く）
  const initPow=[0,1].map(s=>init[s].map((n,i)=>{const c=i===1?20000:0;return n>0?50000*Math.pow((n+c)/(50000+c),V3_ALPHA):0;}));
  // v178: ウェインの星係数およびグレゴリー＋ウェイン併用時の独立確率合成を修正
  const critProb=[0,1].map(s=>{
    const pG=flags[s].Gregory?0.25*fac[s].Gregory:0;
    const pW=flags[s].Wayne?0.25*fac[s].Wayne:0;
    return 1-(1-pG)*(1-pW);
  });
  const cnt=[[0,0,0],[0,0,0]];
  const barrier=[0,0], barrierUntil=[-1,-1];
  const fredDebuff=[-1,-1], poisonTurn=[-1,-1];
  const poisonRows=[[false,false,false],[false,false,false]];
  const riderTurn=[-1,-1], riderRow=[-1,-1], riderMult=[1,1];
  const markTurn=[-1,-1];
  const noraUntil=[-1,-1], sonyaUntil=[-1,-1], stunPending=[[false,false,false],[false,false,false]];
  const eleUntil=[-1,-1], ahmoseUntil=[-1,-1], gwenUntil=[-1,-1];
  const magnusDefTurn=[0,0];
  const frontOf=arr=>arr[0]>0.5?0:(arr[1]>0.5?1:(arr[2]>0.5?2:-1));
  function unitHP(e,t,src,turn){
    const em=mods[e], es=sides[e];
    let defPts=em.defPts[t];
    if(rng&&t===0&&flags[e].Magnus)defPts+=magnusDefTurn[e]-20*fac[e].Magnus;
    if(flags[e].Hendrik&&turn>1&&(turn%4===0||turn%4===1))defPts+=30*fac[e].Hendrik;
    if(flags[1-e].Vulcanus&&(t===0||t===1)&&turn>1&&turn%4!==3)defPts-=60*fac[1-e].Vulcanus;
    let dFactor=(1+es.D[t]/100)*Math.max(0.2,1+defPts/100)*em.defBy[t];
    if(t===0&&fcs[e][0]>=8)dFactor*=(fcs[e][0]>=10?1.06:1.04);
    if(src===1&&t===0)dFactor*=1.10;
    return Math.pow(defStatBase[e][t]*dFactor,V3_STATPOW);
  }
  function takenMult(s,e,t,frE,turn){
    let mlt=takenBase[s][t];
    if(rng){
      if(flags[s].Mia){const f=fac[s].Mia;mlt=(mlt/SC(1.25,f))*(rng()<0.50?(1+0.50*f):1.0);}
      if(flags[e].Mia){const f=fac[e].Mia;mlt=(mlt/SC(0.80,f))*(rng()<0.40?(1-0.50*f):1.0);}
      if(flags[e].Hector){const f=fac[e].Hector;mlt=(mlt/SC(0.80,f))*(rng()<0.40?(1-0.50*f):1.0);}
      if(flags[e].Gisela){const f=fac[e].Gisela;mlt=(mlt/SC(0.80,f))*(rng()<0.40?(1-0.50*f):1.0);}
    }
    if(turn<=noraUntil[e])mlt*=SC(0.75,fac[e].Nora);
    if(flags[s].Gordon&&turn>1&&(turn%4===0||turn%4===1)&&t===0)mlt*=SC(1.30,fac[s].Gordon);
    if(riderTurn[e]===turn&&riderRow[e]===t)mlt*=riderMult[e];
    if(turn<=eleUntil[e])mlt*=SC(0.75,fac[e].Eleonora);
    if(turn<=ahmoseUntil[e])mlt*=(t===0?SC(0.30,fac[e].Ahmose):SC(0.70,fac[e].Ahmose));
    if(flags[s].Flora&&turn>1&&(turn%4===0||turn%4===1)&&t===0)mlt*=SC(1.30,fac[s].Flora);
    if(gwenUntil[e]===turn&&t===frE)mlt*=SC(1.15,Math.max(flags[s].Gwen?fac[s].Gwen:0,flags[s].Vulcanus?fac[s].Vulcanus:0));
    if(markTurn[e]===turn&&t===frE)mlt*=SC(1.75,fac[s].Renee);
    return mlt;
  }
  function saturate8(x,cap){
    if(x<=0)return 0;
    const r=x/cap;
    if(r<0.2)return x;
    const r2=r*r, r4=r2*r2, r8=r4*r4;
    return x/Math.pow(1+r8,0.125);
  }
  function creditSkill(s,comp,kills,x,cap,splitN,tgt){
    if(!skillM||!comp)return;
    const F=z=>splitN*saturate8(z/splitN,cap);
    const Fx=(x>0&&cap>0)?F(x):0;
    for(const c of comp){
      if(c[0]==='FredS3'&&tgt!==-1&&tgt!==2)continue;
      let marg=c[1];
      if(Fx>0&&c[1]>0&&c[1]<0.999){const k=1/(1-c[1]);marg=Math.max(0,1-F(x/k)/Fx);}
      if(c[0]==='FredS3'&&tgt===2)marg*=0.5;
      skillM[s][c[0]]=(skillM[s][c[0]]||0)+kills*marg;
    }
  }
  for(let turn=1;turn<=600;turn++){
    if(frontOf(alive[0])<0||frontOf(alive[1])<0)break;
    if(logOut)lastTurn=turn;
    if(rng){
      for(let s=0;s<2;s++)
        magnusDefTurn[s]=(flags[s].Magnus&&alive[s][0]>0.5&&rng()<0.40)?50*fac[s].Magnus:0;
    }
    for(let i=0;i<3;i++){
      const fr=[frontOf(alive[0]),frontOf(alive[1])];
      if(fr[0]<0||fr[1]<0)break;
      const snapRow=[alive[0][i],alive[1][i]];
      const snapAlive=[alive[0].slice(),alive[1].slice()];
      const phaseHits=[[],[]];
      const genBarrier=[-1,-1];
      const pendFred=[-1,-1], pendPoison=[-1,-1], pendPoisonRows=[null,null];
      const pendRider=[-1,-1], pendRiderRow=[-1,-1], pendRiderMult=[1,1];
      const pendMark=[-1,-1], pendNora=[-1,-1], pendSonya=[-1,-1];
      const pendStunRow=[-1,-1], pendEle=[-1,-1], pendAhmose=[-1,-1], pendGwen=[-1,-1];
      for(let s=0;s<2;s++){
        const e=1-s;
        if(snapRow[s]<=0.5)continue;
        if(stunPending[s][i]){stunPending[s][i]=false;continue;}
        const sm=mods[s], fl=flags[s], fle=flags[e];
        if(i===0&&fl.Ahmose&&(cnt[s][i]+1)%4===0){
          cnt[s][i]++;
          pendAhmose[s]=turn+1;
          continue;
        }
        cnt[s][i]++;
        const c=cnt[s][i];
        let dealt=sm.dealtBy[i];
        let freyaRoll=1;
        if(rng){
          if(fl.Mia){const f=fac[s].Mia;dealt=(dealt/SC(1.25,f))*(rng()<0.50?(1+0.50*f):1.0);}
          if(fl.Freya&&i===1){const f=fac[s].Freya;freyaRoll=rng()<0.50?(1+1.00*f):1.0;dealt=(dealt/SC(1.50,f))*freyaRoll;}
        }
        const pCrit=critProb[s];
        const cFac=sm.crit
          ?(rng?1+binomialFrac(rng,snapRow[s],pCrit)*(V3_CRITD-1):1+pCrit*(V3_CRITD-1))
          :1;
        dealt*=cFac;
        if(fl.Bradley&&turn>1&&(turn%4===0||turn%4===1))dealt*=SC(1.30,fac[s].Bradley);
        if(fl.Jeronimo&&turn>1&&(turn%4===0||turn%4===1))dealt*=SC(1.30,fac[s].Jeronimo);
        if(turn<=eleUntil[s])dealt*=SC(1.25,fac[s].Eleonora);
        if(turn<=noraUntil[s])dealt*=SC(1.25,fac[s].Nora);
        if(turn<=sonyaUntil[s])dealt*=(100+25*fac[s].Sonya+sm.atkPts)/(100+sm.atkPts);
        if(fredDebuff[s]===turn)dealt*=SC(0.80,Math.max(fle.Fred?fac[e].Fred:0,fle.Ligeia?fac[e].Ligeia:0));
        if(fle.Flora&&turn>1&&(turn%4===0||turn%4===1)&&i===2)dealt*=SC(0.70,fac[e].Flora);
        if(fle.Gordon&&turn%3===0)dealt*=SC(0.70,fac[e].Gordon);
        if(fle.Gordon&&turn>1&&(turn%4===0||turn%4===1)&&i===2)dealt*=SC(0.70,fac[e].Gordon);
        if(poisonTurn[s]===turn&&poisonRows[s][i])dealt*=SC(0.80,fac[e].Gordon);
        let lloydFac=1;
        if(fle.Lloyd&&turn%3===0){
          const baseL=sides[s].L[i]*sm.leth;
          lloydFac=Math.pow((1+0.70*baseL/100)/(1+baseL/100),V3_STATPOW);
        }
        let tFire=fireFacA[s][i];
        if(rng){
          const fc=fcs[s][i];
          if(i===1&&fc>=3){
            const pSp=fc>=5?0.15:0.10;
            tFire=rng()<pSp?2.0:1.0;
          }else if(i===2){
            const vMul=rng()<0.10?2.0:1.0;
            const gProb=fc>=10?0.33825:(fc>=8?0.274:(fc>=5?0.15:(fc>=3?0.10:0)));
            const gMul=(gProb>0&&rng()<gProb)?2.0:1.0;
            tFire=vMul*gMul;
          }
        }
        const aliveRatio=snapRow[s]/init[s][i];
        let fire=initPow[s][i]*Math.pow(aliveRatio,V3_GAMMA)*V3_SCALE*offStat[s][i]*lloydFac*dealt*tFire;
        if(sm.hector&&c<=10){
          if(i===0)fire*=1+2.0*fac[s].Hector*Math.pow(0.85,c-1);
          if(i===2)fire*=1+1.0*fac[s].Hector*Math.pow(0.85,c-1);
        }
        if(fl.Wayne&&turn%4===0)fire*=SC(2.0,fac[s].Wayne);
        const firePre=fire;
        if(i===1&&fl.Fred&&c%4===0){fire*=SC(3.0,fac[s].Fred);pendFred[e]=turn+1;}
        if(i===2&&fl.Xura&&c%2===0){fire*=SC(2.0,fac[s].Xura);pendRider[e]=turn+1;pendRiderRow[e]=fr[e];pendRiderMult[e]=SC(1.25,fac[s].Xura);}
        if(i===2&&fl.Blanchette&&c%3===0)fire*=SC(1.75,fac[s].Blanchette);
        if(i===1&&fl.Gordon&&c%2===0){fire*=SC(2.0,fac[s].Gordon);pendPoison[e]=turn+1;pendPoisonRows[e]=[fr[e]===0,fr[e]===1,true];}
        if(i===1&&fl.Gordon&&turn%3===0)fire*=SC(2.5,fac[s].Gordon);
        if(i===1&&fl.Sonya&&c%2===0){fire*=SC(1.75,fac[s].Sonya);pendSonya[s]=turn+1;}
        if(i===1&&fl.Sonya&&turn%5===0){fire*=SC(2.5,fac[s].Sonya);pendStunRow[e]=fr[e];}
        if(i===1&&fl.Nora&&c%5===0)pendNora[s]=turn+1;
        if(i===1&&fl.Renee&&turn%2===0)pendMark[e]=turn+1;
        if(i===0&&fl.Eleonora&&c%5===0)pendEle[s]=turn+1;
        if(i===1&&fl.Lloyd&&turn%3===0)fire*=SC(2.5,fac[s].Lloyd);
        if(i===2&&fl.Rufus){fire*=SC(1.60,fac[s].Rufus);pendRider[e]=turn+1;pendRiderRow[e]=fr[e];pendRiderMult[e]=SC(1.25,fac[s].Rufus);}
        if(i===0&&fl.Ahmose){fire*=SC(1.60,fac[s].Ahmose);pendRider[e]=turn+1;pendRiderRow[e]=fr[e];pendRiderMult[e]=SC(1.25,fac[s].Ahmose);}
        if(i===2&&fl.Lynn)fire*=(100+sm.atkPts+5*fac[s].Lynn*Math.floor((c-1)/3))/(100+sm.atkPts);
        if(fl.Gwen&&c%5===0){fire*=SC(2.0,fac[s].Gwen);pendGwen[e]=turn+1;}
        if(i===2&&fl.Ligeia&&c%2===0){fire*=SC(3.0,fac[s].Ligeia);pendRider[e]=turn+1;pendRiderRow[e]=fr[e];pendRiderMult[e]=SC(1.25,fac[s].Ligeia);pendFred[e]=turn+1;}
        if(i===1&&fl.Dominic){pendRider[e]=turn+1;pendRiderRow[e]=fr[e];pendRiderMult[e]=SC(1.25,fac[s].Dominic);}
        if(fl.Vulcanus&&c%5===0){fire*=SC(2.0,fac[s].Vulcanus);pendGwen[e]=turn+1;}
        if(i===2&&fl.Vulcanus&&turn%4===0)fire*=(100+sm.atkPts+60*fac[s].Vulcanus)/(100+sm.atkPts);
        const compGlobal=logOut?[]:null, compMain=logOut?[]:null;
        if(logOut){
          const addComp=(arr,label,extra)=>{
            const ex=arr.find(c=>c[0]===label);
            if(ex)ex[1]=1-(1-ex[1])*(1-extra); else arr.push([label,extra]);
          };
          if(fl.Hector){const f=fac[s].Hector,ef=1+0.25*f;addComp(compGlobal,'HectorS3',(ef-1)/ef);}
          for(const c of compGlobal)compMain.push(c.slice());
          if(fl.Mia){const f=fac[s].Mia,ef=1+0.25*f;addComp(compMain,'MiaS2',(ef-1)/ef);}
          if(sm.crit&&cFac>1)addComp(compMain,fl.Gregory?'GregoryCrit':'WayneCrit',(cFac-1)/cFac);
          if(fl.Freya&&i===1){const f=fac[s].Freya,ef=1+0.5*f;addComp(compMain,'FreyaS2',(ef-1)/ef);}
          {const fc=fcs[s][i];
           if(i===2){
             addComp(compMain,'Volley',1-1/1.10);
             const g=fc>=10?1.33825:(fc>=8?1.274:(fc>=5?1.15:(fc>=3?1.10:1)));
             if(g>1)addComp(compMain,'Gunpowder',1-1/g);
           }else if(i===1&&fc>=3){
             const k=fc>=5?1.15:1.10;
             addComp(compMain,'FlameLance',1-1/k);
           }}
          const pulse=(label,k)=>{if(k>1)addComp(compMain,label,(k-1)/k);};
          if(i===1&&fl.Fred&&c%4===0)pulse('FredS3',SC(3.0,fac[s].Fred));
          if(i===2&&fl.Xura&&c%2===0)pulse('XuraS2',SC(2.0,fac[s].Xura));
          if(i===2&&fl.Blanchette&&c%3===0)pulse('BlancheS2',SC(1.75,fac[s].Blanchette));
          if(i===1&&fl.Gordon&&c%2===0)pulse('GordonPulse',SC(2.0,fac[s].Gordon));
          if(i===1&&fl.Gordon&&turn%3===0)pulse('GordonPulse',SC(2.5,fac[s].Gordon));
          if(i===1&&fl.Sonya&&c%2===0)pulse('SonyaPulse',SC(1.75,fac[s].Sonya));
          if(i===1&&fl.Sonya&&turn%5===0)pulse('SonyaPulse',SC(2.5,fac[s].Sonya));
          if(i===1&&fl.Lloyd&&turn%3===0)pulse('LloydPulse',SC(2.5,fac[s].Lloyd));
          if(i===2&&fl.Rufus)pulse('RufusPulse',SC(1.60,fac[s].Rufus));
          if(i===0&&fl.Ahmose)pulse('AhmosePulse',SC(1.60,fac[s].Ahmose));
          if(fl.Gwen&&c%5===0)pulse('GwenPulse',SC(2.0,fac[s].Gwen));
          if(fl.Wayne&&turn%4===0)pulse('WaynePulse',SC(2.0,fac[s].Wayne));
          if(sm.hector&&c<=10&&(i===0||i===2))pulse('HectorS2',1+(i===0?2.0:1.0)*fac[s].Hector*Math.pow(0.85,c-1));
          if(i===2&&fl.Lynn)pulse('LynnPulse',(100+sm.atkPts+5*fac[s].Lynn*Math.floor((c-1)/3))/(100+sm.atkPts));
          if(i===2&&fl.Ligeia&&c%2===0)pulse('LigeiaPulse',SC(3.0,fac[s].Ligeia));
          if(fl.Vulcanus&&c%5===0)pulse('VulcanusPulse',SC(2.0,fac[s].Vulcanus));
        }
        const compExtraHit=label=>logOut?[[label,1]].concat(compGlobal.map(c=>c.slice())):null;
        let chan=firePre;
        if(fl.Reina)chan/=SC(1.30,fac[s].Reina);
        if(fl.Cara)chan/=SC(1.30,fac[s].Cara);
        if(sm.crit)chan/=cFac;
        if(fl.Freya&&i===1)chan/=(rng?freyaRoll:SC(1.50,fac[s].Freya));
        let main=fire;
        if(i===1&&snapAlive[e][2]>0.5&&fr[e]!==2){
          if(rng){
            if(rng()<0.20){
              phaseHits[e].push([s,2,fire,1,false,1.0,compMain]);
              main=0;
            }
          }else{
            phaseHits[e].push([s,2,fire*0.20,1,false,1.0,compMain]);
            main=fire*0.80;
          }
        }
        const reneeExtra=(markTurn[e]===turn&&i===1&&fl.Renee)?SC(3.0,fac[s].Renee)*SC(2.5,fac[s].Renee):1.0;
        if(main>0)phaseHits[e].push([s,-1,main,i,false,reneeExtra,compMain]);
        if(i===0&&fl.Gatot){
          const hp0=unitHP(s,0,0,turn);
          genBarrier[s]=0.30*fac[s].Gatot*fire/hp0;
        }
        if(i===0&&fl.Elif){
          const hp0=unitHP(s,0,0,turn);
          genBarrier[s]=0.30*fac[s].Elif*fire/hp0;
        }
        if(i===2&&fl.Hendrik&&turn%3===0){
          for(let t=0;t<3;t++)if(snapAlive[e][t]>0.5)phaseHits[e].push([s,t,chan*0.40*fac[s].Hendrik*sm.skillMult,2,true,1.0,compExtraHit('HendrikS3')]);
        }
        if(i===2&&c%2===0&&(fl.Blanchette||fl.Wayne)){
          const fbw=fac[s][fl.Blanchette?"Blanchette":"Wayne"];
          if(snapAlive[e][1]>0.5)phaseHits[e].push([s,1,chan*0.40*fbw*sm.skillMult,2,true,1.0,compExtraHit(fl.Blanchette?'BlancheS3':'WaynePen')]);
          if(snapAlive[e][2]>0.5)phaseHits[e].push([s,2,chan*0.20*fbw*sm.skillMult,2,true,1.0,compExtraHit(fl.Blanchette?'BlancheS3':'WaynePen')]);
        }
        if(i===1&&fl.Nora){
          for(let t=0;t<3;t++)if(snapAlive[e][t]>0.5)phaseHits[e].push([s,t,chan*0.20*fac[s].Nora*sm.skillMult,1,true,1.0,compExtraHit('NoraPulse')]);
        }
        if(i===2&&fl.Gwen&&c%4===0){
          for(let t=0;t<3;t++)if(snapAlive[e][t]>0.5)phaseHits[e].push([s,t,chan*0.50*fac[s].Gwen*sm.skillMult,2,true,1.0,compExtraHit('GwenPulse')]);
        }
        if(i===2&&c%2===0&&fl.Cara){
          if(snapAlive[e][1]>0.5)phaseHits[e].push([s,1,chan*0.40*fac[s].Cara*sm.skillMult,2,true,1.0,compExtraHit('CaraS3')]);
          if(snapAlive[e][2]>0.5)phaseHits[e].push([s,2,chan*0.20*fac[s].Cara*sm.skillMult,2,true,1.0,compExtraHit('CaraS3')]);
        }
      }
      for(let e=0;e<2;e++){
        const s=1-e;
        for(const h of phaseHits[e]){
          let tgt=h[1], remFrac=1.0, totalVolleyFire=h[2], src=h[3], isSkill=h[4], extra=h[5];
          let startRow=tgt===-1?frontOf(alive[e]):tgt;
          if(startRow<0)continue;
          const maxRow=startRow; // v93.3: 余剰ダメージは後ろの行へ持ち越さない（攻撃対象仕様）
          for(let t=startRow;t<=maxRow&&remFrac>1e-9;t++){
            if(alive[e][t]<=0)continue;
            if(logOut)hitsRow[e][t]++;
            const curFrE=frontOf(alive[e]);
            let mlt=takenMult(s,e,t,curFrE>=0?curFrE:fr[e],turn)*vsA[s][src*3+t];
            if((src===0&&t===1)||(src===1&&t===2)||(src===2&&t===0))mlt*=1.10;
            if(t===startRow)mlt*=extra;
            if(isSkill&&t===0&&flags[e].WuMing)mlt*=SC(0.70,fac[e].WuMing)/SC(0.75,fac[e].WuMing);
            if(isSkill&&t===0&&flags[e].Hervor)mlt*=SC(0.70,fac[e].Hervor)/SC(0.75,fac[e].Hervor);
            if(!isSkill&&flags[e].Reina){
              if(rng){if(rng()<0.20*fac[e].Reina)mlt=0;}
              else mlt*=SC(0.80,fac[e].Reina);
            }
            if(mlt<=0){remFrac=0;break;}
            let tTaken=takenFacA[e][t];
            if(rng){
              const fc=fcs[e][t];
              if(t===0&&fc>=3){
                const pSh=fc>=5?0.45:0.30;
                const red=fc>=10?0.425:(fc>=8?(0.1725/0.45):0.30);
                tTaken=rng()<pSh?(1-red):1.0;
              }else if(t===1&&fc>=8){
                const pF=fc>=10?0.15:0.10;
                tTaken=rng()<pF?0.50:1.0;
              }
            }
            const hp=unitHP(e,t,src,turn);
            const etaFac=Math.pow(Math.max(1e-4,alive[e][t]/Math.max(1,init[e][t])),V3_ETA);
            const capScale=V3_SOFTCAP*((1-V3_WROW)*(totInit[e]*0.5)+V3_WROW*init[e][t])*(t===1?1.15:(t===2?0.85:1)); // v93.2: 行別飽和キャップ（槍1.15/弓0.85）
            const fullVolleyKills=t===0?2*saturate8(totalVolleyFire*mlt*tTaken*etaFac/hp/2,Math.max(100,capScale)):saturate8(totalVolleyFire*mlt*tTaken*etaFac/hp,Math.max(100,capScale));
            let availKills=remFrac*fullVolleyKills;
            if(availKills<=0)break;
            if(t===0&&barrier[e]>0&&turn<=barrierUntil[e]){
              if(barrier[e]>=availKills){
                if(logOut)barAbs[e]+=availKills;
                barrier[e]-=availKills;
                remFrac=0;
                break;
              }else{
                if(logOut)barAbs[e]+=barrier[e];
                const fracAbs=barrier[e]/fullVolleyKills;
                availKills-=barrier[e];
                barrier[e]=0;
                remFrac=Math.max(0,remFrac-fracAbs);
              }
            }
            if(availKills<=alive[e][t]){
              alive[e][t]-=availKills;
              if(logOut){
                const ch=isSkill?2:(tgt===2?1:0);
                chKills[s][ch]+=availKills; srcKills[s][src]+=availKills; creditSkill(s,h[6],availKills,totalVolleyFire*mlt*tTaken*etaFac/hp,Math.max(100,capScale),t===0?2:1,h[1]);
                if(wipeTurn[e][t]===0&&alive[e][t]<=0.5)wipeTurn[e][t]=turn;
              }
              remFrac=0;
            }else{
              const killedNow=alive[e][t];
              const fracUsed=killedNow/fullVolleyKills;
              alive[e][t]=0;
              if(logOut){
                const ch=isSkill?2:(tgt===2?1:0);
                chKills[s][ch]+=killedNow; srcKills[s][src]+=killedNow; creditSkill(s,h[6],killedNow,totalVolleyFire*mlt*tTaken*etaFac/hp,Math.max(100,capScale),t===0?2:1,h[1]);
                if(wipeTurn[e][t]===0)wipeTurn[e][t]=turn;
              }
              remFrac=Math.max(0,remFrac-fracUsed);
            }
          }
        }
      }
      for(let x=0;x<2;x++){
        if(genBarrier[x]>=0){barrier[x]=genBarrier[x];barrierUntil[x]=turn+1;}
        if(pendFred[x]>=0)fredDebuff[x]=pendFred[x];
        if(pendPoison[x]>=0){poisonTurn[x]=pendPoison[x];poisonRows[x]=pendPoisonRows[x];}
        if(pendRider[x]>=0){riderTurn[x]=pendRider[x];riderRow[x]=pendRiderRow[x];riderMult[x]=pendRiderMult[x];}
        if(pendMark[x]>=0)markTurn[x]=pendMark[x];
        if(pendNora[x]>=0)noraUntil[x]=pendNora[x];
        if(pendSonya[x]>=0)sonyaUntil[x]=pendSonya[x];
        if(pendStunRow[x]>=0)stunPending[x][pendStunRow[x]]=true;
        if(pendEle[x]>=0)eleUntil[x]=pendEle[x];
        if(pendAhmose[x]>=0)ahmoseUntil[x]=pendAhmose[x];
        if(pendGwen[x]>=0)gwenUntil[x]=pendGwen[x];
      }
    }
  }
  if(logOut){
    logOut.turns=lastTurn;
    logOut.wipeTurn=wipeTurn;
    logOut.chKills=chKills;
    logOut.srcKills=srcKills;
    logOut.barAbs=barAbs;
    logOut.skillMarg=skillM;
    logOut.cnt=[cnt[0].slice(),cnt[1].slice()];
    logOut.hitsRow=hitsRow;
  }
  return [
    [0,1,2].map(i=>init[0][i]>0?1-alive[0][i]/init[0][i]:0),
    [0,1,2].map(i=>init[1][i]>0?1-alive[1][i]/init[1][i]:0)
  ];
}

/* 配布版: 記録戦データは同梱しない */

