// ---- v93.12 / v178 3フェーズ対称同時解決エンジン（高速化版：事前計算＆ゼロアロケーションループ） ----
// ホワサバ仕様厳守（通常攻撃の先頭集中 BETA=0・兵種基礎表・兵種スキル・英雄スキル倍率と周期は完全固定）。
const V3_SCALE=0.022423053835438328, V3_SOFTCAP=0.032197572627753884, V3_ALPHA=0.6828756265275013, V3_GAMMA=0.5379605386111299,
      V3_ETA=0.3316776215084781, V3_WROW=0.5182689376553173, V3_PSAT=8.211064931775677, V3_STATPOW=1.0918630223269044, V3_CRITD=1.821113138682806;
const HEROES=["Magnus","Hendrik","Mia","Fred","Bradley","Gatot","Xura","Blanchette","Edith","Renee","Freya","Hector","Gregory","Nora","WuMing","Gordon","Wayne","Sonya","Reina","Sergey","Bahiti","Jasmine","Jessie","Patrick","LingXue","LumakBokan","Jasser","SeoYoon","Jeronimo","Natalia","Zinman","Flint","Philly","Alonso","Logan","Greg","Ahmose","Lynn","Gwen","Eleonora","Lloyd","Rufus","Eugene","Smith","Charlie","Cloris","Gina","Hervor","Karol","Ligeia","Gisela","Flora","Vulcanus","Elif","Dominic","Cara"];
const HERO_JA={Magnus:"マグヌス",Hendrik:"ヘンドリック",Mia:"ミア",Fred:"フレッド",Bradley:"ブラッドリー",Gatot:"ガトー",Xura:"シュラ",Blanchette:"ブランシュ",Edith:"エディス",Renee:"レネー",Freya:"フレイヤ",Hector:"ヘクトー",Gregory:"グレゴリー",Nora:"ノラ",WuMing:"無名",Gordon:"ゴードン",Wayne:"ウェイン",Sonya:"ソニア",Reina:"レイナ",Jessie:"ジェシー",Patrick:"パトリック",LingXue:"リンセツ",LumakBokan:"ルム・ボーガン",Jasser:"ジャセル",SeoYoon:"ソユン",Jeronimo:"ジェロニモ",Natalia:"ナタリア",Zinman:"ジンマン",Flint:"フリント",Philly:"フレンダー",Alonso:"アロンゾ",Logan:"ローガン",Greg:"グレッグ",Ahmose:"アクモス",Lynn:"リオン",Gwen:"グエン",Eleonora:"エリオノーラ",Lloyd:"ロイド",Rufus:"ルーファス",Eugene:"ユージーン",Smith:"スミス",Charlie:"チャーリー",Cloris:"クラリス",Gina:"ジーナ",Sergey:"セルゲイ",Bahiti:"バシティ",Jasmine:"ジャスミン",Hervor:"ヘルヴィル",Karol:"カロール",Ligeia:"ライジーア",Gisela:"ギーゼラ",Flora:"フローラ",Vulcanus:"ウルカヌス",Elif:"エリーフ",Dominic:"ドミニク",Cara:"カーラ"};

/* v93.5: スキルレベルは星の整数部分+1（段では上がらない）。星3-2段=スキル4で係数0.8 */
function skillFactor(star){return Math.min(5,Math.floor(star)+1)/5;}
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
function saturate8(x,cap){
  if(x<=0)return 0;
  const r=x/cap;
  if(r<0.2)return x;
  const r2=r*r, r4=r2*r2, r8=r4*r4;
  return x/Math.sqrt(Math.sqrt(Math.sqrt(1+r8)));
}

const FLAG_HEROES=["Ahmose","Bradley","Jeronimo","Eleonora","Nora","Sonya","Fred","Gordon","Wayne","Xura","Blanchette","Gatot","Hendrik","Renee","Lloyd","Rufus","Lynn","Gwen","Reina","WuMing","Hector","Freya","Gregory","Mia","Magnus","Hervor","Ligeia","Gisela","Flora","Vulcanus","Elif","Dominic","Cara"];
const H_AHMOSE=0,H_BRADLEY=1,H_JERONIMO=2,H_ELEONORA=3,H_NORA=4,H_SONYA=5,H_FRED=6,H_GORDON=7,H_WAYNE=8,
      H_XURA=9,H_BLANCHETTE=10,H_GATOT=11,H_HENDRIK=12,H_RENEE=13,H_LLOYD=14,H_RUFUS=15,H_LYNN=16,H_GWEN=17,
      H_REINA=18,H_WUMING=19,H_HECTOR=20,H_FREYA=21,H_GREGORY=22,H_MIA=23,H_MAGNUS=24,H_HERVOR=25,H_LIGEIA=26,
      H_GISELA=27,H_FLORA=28,H_VULCANUS=29,H_ELIF=30,H_DOMINIC=31,H_CARA=32;
const SPEAR_VS_SHIELD_HP=Math.pow(1.10,V3_STATPOW);
const HECTOR_DECAY=new Float64Array(10);
for(let k=0;k<10;k++)HECTOR_DECAY[k]=Math.pow(0.85,k);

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
  const flArr=[new Uint8Array(33),new Uint8Array(33)];
  const fcArr=[new Float64Array(33),new Float64Array(33)];
  for(let s=0;s<2;s++){
    for(let hi=0;hi<33;hi++){
      const name=FLAG_HEROES[hi];
      const idx=H[s].indexOf(name);
      const has=idx>=0;
      const f=has?skillFactor(ST[s][idx]):1;
      flags[s][name]=has;
      fac[s][name]=f;
      flArr[s][hi]=has?1:0;
      fcArr[s][hi]=f;
    }
  }
  const vs=[new Float64Array(9),new Float64Array(9)];
  for(let s=0;s<2;s++)for(let i=0;i<3;i++)for(let t=0;t<3;t++){
    let v=mods[s].vsBonus[i+","+t]||1;
    if((i===0&&t===1)||(i===1&&t===2)||(i===2&&t===0))v*=1.10;
    vs[s][i*3+t]=v;
  }
  const bSt=[[],[]], fireFac=[new Float64Array(3),new Float64Array(3)], takenFac=[new Float64Array(3),new Float64Array(3)], takenBase=[new Float64Array(3),new Float64Array(3)];
  const offStat=[new Float64Array(3),new Float64Array(3)], defStatBase=[new Float64Array(3),new Float64Array(3)];
  const lloydFac=[new Float64Array(3),new Float64Array(3)];
  for(let s=0;s<2;s++){
    const sm=mods[s], ss=sides[s];
    for(let i=0;i<3;i++){
      const b=baseStats(tiers[s][i],fcs[s][i],i);
      bSt[s][i]=b;
      fireFac[s][i]=troopFireFac(fcs[s][i],i);
      if(i===2&&fcs[s][i]>=8)fireFac[s][i]*=((1+(ss.A[2]+(fcs[s][i]>=10?6:4))/100)/(1+ss.A[2]/100))/(fcs[s][i]>=10?1.06:1.04);
      takenFac[s][i]=troopTakenFac(fcs[s][i],i);
      takenBase[s][i]=mods[s].curse*mods[1-s].takenBy[i];
      const atkTerm=b[0]*(1+ss.A[i]/100)*(1+sm.atkPts/100)*sm.atk;
      const lethTerm=b[3]*(1+ss.L[i]/100)*(1+sm.lethPts/100)*sm.leth;
      offStat[s][i]=Math.pow(atkTerm*lethTerm,V3_STATPOW);
      const hpTerm=b[2]*(1+ss.H[i]/100)*(1+sm.hpPts/100)*sm.hpAll;
      defStatBase[s][i]=hpTerm*b[1];
      const baseL=ss.L[i]*sm.leth;
      lloydFac[s][i]=Math.pow((1+0.70*baseL/100)/(1+baseL/100),V3_STATPOW);
    }
  }
  // unitHPテーブル事前計算: (e=0..1, t=0..2, state=0..11)
  // magState: 0=決定論(±0), 1=MC未発動(-20*f), 2=MC発動(+30*f)
  // henState: 0=なし, 1=発動(+30*f)
  // vulState: 0=なし, 1=敵発動(-60*f)
  // index = ((e*3 + t)*12) + magState*4 + henState*2 + vulState
  const hpTable=new Float64Array(72);
  for(let e=0;e<2;e++){
    const em=mods[e], es=sides[e];
    const fMag=fcArr[e][H_MAGNUS], fHen=fcArr[e][H_HENDRIK], fVul=fcArr[1-e][H_VULCANUS];
    for(let t=0;t<3;t++){
      const baseDefPts=em.defPts[t];
      const fcMul=(t===0&&fcs[e][0]>=8)?(1+(es.D[0]+(fcs[e][0]>=10?6:4))/100)/(1+es.D[0]/100):1.0;
      const dStatic=(1+es.D[t]/100)*em.defBy[t]*fcMul;
      for(let ms=0;ms<3;ms++){
        const dMag=(t===0&&ms>0)?(ms===2?30*fMag:-20*fMag):0;
        for(let hs=0;hs<2;hs++){
          const dHen=hs?30*fHen:0;
          for(let vs2=0;vs2<2;vs2++){
            const dVul=(vs2&&(t===0||t===1))?-60*fVul:0;
            const defPts=baseDefPts+dMag+dHen+dVul;
            const dFactor=dStatic*Math.max(0.2,1+defPts/100);
            hpTable[(e*3+t)*12+ms*4+hs*2+vs2]=Math.pow(defStatBase[e][t]*dFactor,V3_STATPOW);
          }
        }
      }
    }
  }
  const critP=new Float64Array(2), pGreg=new Float64Array(2), pWayn=new Float64Array(2);
  for(let s=0;s<2;s++){
    pGreg[s]=flArr[s][H_GREGORY]?0.25*fcArr[s][H_GREGORY]:0;
    pWayn[s]=flArr[s][H_WAYNE]?0.25*fcArr[s][H_WAYNE]:0;
    critP[s]=1-(1-pGreg[s])*(1-pWayn[s]);
  }
  ctx={mods:mods,fcs:fcs,tiers:tiers,flags:flags,fac:fac,flArr:flArr,fcArr:fcArr,vs:vs,bSt:bSt,fireFac:fireFac,takenFac:takenFac,takenBase:takenBase,offStat:offStat,defStatBase:defStatBase,lloydFac:lloydFac,hpTable:hpTable,critP:critP,pGreg:pGreg,pWayn:pWayn};
  preparedCache.set(battle,ctx);
  return ctx;
}

// 同期実行用の再利用スクラッチバッファ（毎フェーズの配列生成・GCをゼロ化）
const _hTgt=new Int8Array(40), _hSrc=new Int8Array(40), _hSkill=new Uint8Array(40);
const _hFire=new Float64Array(40), _hExtra=new Float64Array(40);
const _hComp=new Array(40);
function _sc(x,f){return 1+(x-1)*f;}
function _creditSkill(skillM,s,comp,kills,x,cap,splitN,tgt){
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

function simulate(battle,rng,ctx,logOut){
  ctx=ctx||prepareBattle(battle);
  const SC=_sc;
  const sides=battle.sides, mods=ctx.mods, flA=ctx.flArr, fcA=ctx.fcArr, fcs=ctx.fcs;
  const vsA=ctx.vs, fireFacA=ctx.fireFac, takenFacA=ctx.takenFac, takenBase=ctx.takenBase;
  const offStat=ctx.offStat, lloydFacA=ctx.lloydFac, hpTable=ctx.hpTable;
  const n00=+sides[0].N[0], n01=+sides[0].N[1], n02=+sides[0].N[2];
  const n10=+sides[1].N[0], n11=+sides[1].N[1], n12=+sides[1].N[2];
  const init0=[n00,n01,n02], init1=[n10,n11,n12];
  const alive=[init0.slice(),init1.slice()];
  const init=[init0,init1];
  const totInit=[n00+n01+n02,n10+n11+n12];
  let lastTurn=0, wipeTurn=null, chKills=null, srcKills=null, barAbs=null, skillM=null, hitsRow=null;
  if(logOut){
    wipeTurn=[[n00>0.5?0:-1,n01>0.5?0:-1,n02>0.5?0:-1],[n10>0.5?0:-1,n11>0.5?0:-1,n12>0.5?0:-1]];
    chKills=[[0,0,0],[0,0,0]];
    srcKills=[[0,0,0],[0,0,0]];
    barAbs=[0,0];
    skillM=[{},{}];
    hitsRow=[[0,0,0],[0,0,0]];
  }
  // v93.2: 槍行の兵数スケーリングにオフセット20000（薄い槍を相対的に強く、厚い槍を相対的に弱く）
  // v93.6: 槍100人以下ではオフセットなし、400人で通常に戻す（槍1人が約21,250人分の槍行になる外挿を切る。実戦の槍1人行は36キル）
  const _spPow=n=>{if(n<=0)return 0;const off=20000*Math.min(1,Math.max(0,(n-100)/300));return 50000*Math.pow((n+off)/70000,V3_ALPHA);};
  const initPow=[
    [n00>0?50000*Math.pow(n00/50000,V3_ALPHA):0, _spPow(n01), n02>0?50000*Math.pow(n02/50000,V3_ALPHA):0],
    [n10>0?50000*Math.pow(n10/50000,V3_ALPHA):0, _spPow(n11), n12>0?50000*Math.pow(n12/50000,V3_ALPHA):0]
  ];
  const critProb=ctx.critP;
  const cnt0=[0,0,0], cnt1=[0,0,0], cnt=[cnt0,cnt1];
  let barrier0=0, barrier1=0, barrierUntil0=-1, barrierUntil1=-1;
  const fredDebuff=[-1,-1], fredMult=[1,1], poisonTurn=[-1,-1];
  const poisonRows=[[false,false,false],[false,false,false]];
  const riderTurn=[-1,-1], riderRow=[-1,-1], riderMult=[1,1];
  const markTurn=[-1,-1];
  const noraUntil=[-1,-1], sonyaUntil=[-1,-1], stunPending=[[false,false,false],[false,false,false]];
  const eleUntil=[-1,-1], ahmoseUntil=[-1,-1], gwenUntil=[-1,-1];
  const magState=[0,0];
  const useRng=!!rng;

  for(let turn=1;turn<=600;turn++){
    const a0=alive[0], a1=alive[1];
    const f0=a0[0]>0.5?0:(a0[1]>0.5?1:(a0[2]>0.5?2:-1));
    const f1=a1[0]>0.5?0:(a1[1]>0.5?1:(a1[2]>0.5?2:-1));
    if(f0<0||f1<0)break;
    if(logOut)lastTurn=turn;
    if(useRng){
      magState[0]=flA[0][H_MAGNUS]?(a0[0]>0.5&&rng()<0.40?2:1):0;
      magState[1]=flA[1][H_MAGNUS]?(a1[0]>0.5&&rng()<0.40?2:1):0;
    }
    const t4_01=(turn%4===1||turn%4===2);
    const t4_not3=turn>1&&turn%4!==3;
    const hen0=(flA[0][H_HENDRIK]&&t4_01)?1:0, hen1=(flA[1][H_HENDRIK]&&t4_01)?1:0;
    const vulOn0=(flA[1][H_VULCANUS]&&t4_not3)?1:0, vulOn1=(flA[0][H_VULCANUS]&&t4_not3)?1:0;

    for(let ii=0;ii<3;ii++){const i=[1,0,2][ii]; // v93.10: フェーズ順 槍→盾→弓 (exp_cv201)
      const fr0=a0[0]>0.5?0:(a0[1]>0.5?1:(a0[2]>0.5?2:-1));
      const fr1=a1[0]>0.5?0:(a1[1]>0.5?1:(a1[2]>0.5?2:-1));
      if(fr0<0||fr1<0)break;
      const snap00=a0[0], snap01=a0[1], snap02=a0[2];
      const snap10=a1[0], snap11=a1[1], snap12=a1[2];
      // e=0 は 0..19, e=1 は 20..39 を使用
      let hCount0=0, hCount1=0;
      let genBar0=-1, genBar1=-1;
      let pFred0=-1, pFred1=-1, pFredM0=1, pFredM1=1;
      let pPois0=-1, pPois1=-1, pPoisR00=false, pPoisR01=false, pPoisR10=false, pPoisR11=false;
      let pRid0=-1, pRid1=-1, pRidRow0=-1, pRidRow1=-1, pRidM0=1, pRidM1=1;
      let pMark0=-1, pMark1=-1, pNora0=-1, pNora1=-1, pSonya0=-1, pSonya1=-1;
      let pStun0=-1, pStun1=-1, pEle0=-1, pEle1=-1, pAhm0=-1, pAhm1=-1, pGwen0=-1, pGwen1=-1;

      for(let s=0;s<2;s++){
        const e=1-s;
        const snapRowS=s===0?(i===0?snap00:(i===1?snap01:snap02)):(i===0?snap10:(i===1?snap11:snap12));
        if(snapRowS<=0.5)continue;
        if(stunPending[s][i]){stunPending[s][i]=false;continue;}
        const sm=mods[s], fl=flA[s], fle=flA[e], fcS=fcA[s], fcE=fcA[e];
        if(i===0&&fl[H_AHMOSE]&&(cnt[s][0]+1)%4===0){
          cnt[s][0]++;
          if(s===0)pAhm0=turn+1; else pAhm1=turn+1;
          continue;
        }
        cnt[s][i]++;
        const c=cnt[s][i];
        let dealt=sm.dealtBy[i];
        let freyaRoll=1;
        if(useRng){
          if(fl[H_MIA]){const f=fcS[H_MIA];dealt=(dealt/SC(1.25,f))*(rng()<0.50?(1+0.50*f):1.0);}
          if(fl[H_FREYA]&&i===1){const f=fcS[H_FREYA];freyaRoll=rng()<0.50?(1+1.00*f):1.0;dealt=(dealt/SC(1.50,f))*freyaRoll;}
        }
        const pCrit=critProb[s];
        const cFac=sm.crit
          ?(useRng?1+binomialFrac(rng,snapRowS,pCrit)*(V3_CRITD-1):1+pCrit*(V3_CRITD-1))
          :1;
        dealt*=cFac;
        if(t4_01){
          if(fl[H_BRADLEY])dealt*=SC(1.30,fcS[H_BRADLEY]);
          if(fl[H_JERONIMO])dealt*=SC(1.30,fcS[H_JERONIMO]);
          if(i===2&&fle[H_FLORA])dealt*=SC(0.70,fcE[H_FLORA]);
          if(i===2&&fle[H_GORDON])dealt*=SC(0.70,fcE[H_GORDON]);
        }
        if(turn<=eleUntil[s])dealt*=SC(1.25,fcS[H_ELEONORA]);
        if(turn<=noraUntil[s])dealt*=SC(1.25,fcS[H_NORA]);
        if(turn<=sonyaUntil[s])dealt*=(100+25*fcS[H_SONYA]+sm.atkPts)/(100+sm.atkPts);
        if(fredDebuff[s]===turn)dealt*=fredMult[s];
        if(fle[H_GORDON]&&turn%3===0)dealt*=SC(0.70,fcE[H_GORDON]);
        if(poisonTurn[s]===turn&&poisonRows[s][i])dealt*=SC(0.80,fcE[H_GORDON]);
        const lloydFac=(fle[H_LLOYD]&&turn%3===0)?lloydFacA[s][i]:1;
        let tFire=fireFacA[s][i];
        if(useRng){
          const fc=fcs[s][i];
          if(i===1&&fc>=3){
            tFire=rng()<(fc>=5?0.15:0.10)?2.0:1.0;
          }else if(i===2){
            const vMul=rng()<0.10?2.0:1.0;
            let gMul=1.0;
            if(fc>=10)gMul=rng()<0.30?1.875:1.0;
            else if(fc>=8)gMul=rng()<0.30?1.75:1.0;
            else if(fc>=5)gMul=rng()<0.15?2.0:1.0;
            else if(fc>=3)gMul=rng()<0.10?2.0:1.0;
            const fcAdj=fc>=8?((1+(sides[s].A[2]+(fc>=10?6:4))/100)/(1+sides[s].A[2]/100)):1.0;
            tFire=vMul*gMul*fcAdj;
          }
        }
        const aliveRatio=snapRowS/init[s][i];
        const powAlive=aliveRatio>=0.999999999?1:Math.pow(aliveRatio,V3_GAMMA);
          const fireNoDealt=initPow[s][i]*powAlive*V3_SCALE*offStat[s][i]*lloydFac;
          let fire=fireNoDealt*dealt*tFire;
          if(i===1)fire*=1+0.7*Math.max(0,0.30-init[s][2]/totInit[s]); // v93.10 bt07: 自軍弓薄い時の槍火力 (exp_cv201)
        if(sm.hector&&c<=10){
          if(i===0)fire*=1+2.0*fcS[H_HECTOR]*HECTOR_DECAY[c-1];
          else if(i===2)fire*=1+1.0*fcS[H_HECTOR]*HECTOR_DECAY[c-1];
        }
        if(fl[H_WAYNE]&&turn%4===0)fire*=SC(2.0,fcS[H_WAYNE]);
        const firePre=fire;
        const frE=e===0?fr0:fr1;
        const snapE1=e===0?snap01:snap11, snapE2=e===0?snap02:snap12, snapE0=e===0?snap00:snap10;
        if(i===1&&fl[H_FRED]&&c%4===0){
          fire*=SC(3.0,fcS[H_FRED]);
          const fm=SC(0.80,fcS[H_FRED]);
          if(e===0){pFred0=turn+1;pFredM0*=fm;}else{pFred1=turn+1;pFredM1*=fm;}
        }
        if(i===2&&fl[H_XURA]&&c%2===0){
          fire*=SC(2.0,fcS[H_XURA]);
          const rm=SC(1.25,fcS[H_XURA]);
          if(e===0){pRid0=turn+1;pRidRow0=frE;pRidM0*=rm;}else{pRid1=turn+1;pRidRow1=frE;pRidM1*=rm;}
        }
        if(i===2&&fl[H_BLANCHETTE]&&turn%3===0)fire*=SC(1.75,fcS[H_BLANCHETTE]);
        if(i===1&&fl[H_GORDON]&&c%2===0){
          fire*=SC(2.0,fcS[H_GORDON]);
          if(e===0){pPois0=turn+1;pPoisR00=(frE===0);pPoisR01=(frE===1);}
          else{pPois1=turn+1;pPoisR10=(frE===0);pPoisR11=(frE===1);}
        }
        if(i===1&&fl[H_GORDON]&&turn%3===0)fire*=SC(2.5,fcS[H_GORDON]);
        if(i===1&&fl[H_SONYA]&&c%2===0){fire*=SC(1.75,fcS[H_SONYA]);if(s===0)pSonya0=turn+1;else pSonya1=turn+1;}
        if(i===1&&fl[H_SONYA]&&turn%5===0){fire*=SC(2.5,fcS[H_SONYA]);if(e===0)pStun0=frE;else pStun1=frE;}
        if(i===1&&fl[H_NORA]&&c%5===0){if(s===0)pNora0=turn+1;else pNora1=turn+1;}
        if(i===1&&fl[H_RENEE]&&turn%2===0){if(e===0)pMark0=turn+1;else pMark1=turn+1;}
        if(i===0&&fl[H_ELEONORA]&&c%5===0){if(s===0)pEle0=turn+1;else pEle1=turn+1;}
        if(i===1&&fl[H_LLOYD]&&turn%3===0)fire*=SC(2.5,fcS[H_LLOYD]);
        if(i===2&&fl[H_RUFUS]){
          fire*=SC(1.60,fcS[H_RUFUS]);
          const rm=SC(1.25,fcS[H_RUFUS]);
          if(e===0){pRid0=turn+1;pRidRow0=frE;pRidM0*=rm;}else{pRid1=turn+1;pRidRow1=frE;pRidM1*=rm;}
        }
        if(i===0&&fl[H_AHMOSE]){
          fire*=SC(1.60,fcS[H_AHMOSE]);
          const rm=SC(1.25,fcS[H_AHMOSE]);
          if(e===0){pRid0=turn+1;pRidRow0=frE;pRidM0*=rm;}else{pRid1=turn+1;pRidRow1=frE;pRidM1*=rm;}
        }
        if(i===2&&fl[H_LYNN])fire*=(100+sm.atkPts+5*fcS[H_LYNN]*Math.floor((c-1)/3))/(100+sm.atkPts);
        if(fl[H_GWEN]&&c%5===0){fire*=SC(2.0,fcS[H_GWEN]);if(e===0)pGwen0=turn+1;else pGwen1=turn+1;}
        if(i===2&&fl[H_LIGEIA]&&c%2===0){
          fire*=SC(3.0,fcS[H_LIGEIA]);
          const rm=SC(1.25,fcS[H_LIGEIA]), fm=SC(0.80,fcS[H_LIGEIA]);
          if(e===0){pRid0=turn+1;pRidRow0=frE;pRidM0*=rm;pFred0=turn+1;pFredM0*=fm;}
          else{pRid1=turn+1;pRidRow1=frE;pRidM1*=rm;pFred1=turn+1;pFredM1*=fm;}
        }
        if(i===1&&fl[H_DOMINIC]){
          const rm=SC(1.25,fcS[H_DOMINIC]);
          if(e===0){pRid0=turn+1;pRidRow0=frE;pRidM0*=rm;}else{pRid1=turn+1;pRidRow1=frE;pRidM1*=rm;}
        }
        if(fl[H_VULCANUS]&&c%5===0){fire*=SC(2.0,fcS[H_VULCANUS]);if(e===0)pGwen0=turn+1;else pGwen1=turn+1;}
        if(i===2&&fl[H_VULCANUS]&&turn%4===0)fire*=(100+sm.atkPts+60*fcS[H_VULCANUS])/(100+sm.atkPts);

        let compGlobal=null, compMain=null;
        if(logOut){
          compGlobal=[]; compMain=[];
          const addComp=(arr,label,extra)=>{
            const ex=arr.find(x=>x[0]===label);
            if(ex)ex[1]=1-(1-ex[1])*(1-extra); else arr.push([label,extra]);
          };
          if(fl[H_HECTOR]){const f=fcS[H_HECTOR],ef=1+0.25*f;addComp(compGlobal,'HectorS3',(ef-1)/ef);}
          for(const x of compGlobal)compMain.push(x.slice());
          if(fl[H_MIA]){const f=fcS[H_MIA],ef=1+0.25*f;addComp(compMain,'MiaS2',(ef-1)/ef);}
          if(sm.crit&&cFac>1){
            const totShare=(cFac-1)/cFac;
            const pg=ctx.pGreg[s], pw=ctx.pWayn[s], ps=pg+pw;
            if(pg>0&&pw>0&&ps>0){
              addComp(compMain,'GregoryCrit',totShare*(pg/ps));
              addComp(compMain,'WayneCrit',totShare*(pw/ps));
            }else{
              addComp(compMain,fl[H_GREGORY]?'GregoryCrit':'WayneCrit',totShare);
            }
          }
          if(fl[H_FREYA]&&i===1){const f=fcS[H_FREYA],ef=1+0.5*f;addComp(compMain,'FreyaS2',(ef-1)/ef);}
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
          if(i===1&&fl[H_FRED]&&c%4===0)pulse('FredS3',SC(3.0,fcS[H_FRED]));
          if(i===2&&fl[H_XURA]&&c%2===0)pulse('XuraS2',SC(2.0,fcS[H_XURA]));
          if(i===2&&fl[H_BLANCHETTE]&&turn%3===0)pulse('BlancheS2',SC(1.75,fcS[H_BLANCHETTE]));
          if(i===1&&fl[H_GORDON]&&c%2===0)pulse('GordonPulse',SC(2.0,fcS[H_GORDON]));
          if(i===1&&fl[H_GORDON]&&turn%3===0)pulse('GordonPulse',SC(2.5,fcS[H_GORDON]));
          if(i===1&&fl[H_SONYA]&&c%2===0)pulse('SonyaPulse',SC(1.75,fcS[H_SONYA]));
          if(i===1&&fl[H_SONYA]&&turn%5===0)pulse('SonyaPulse',SC(2.5,fcS[H_SONYA]));
          if(i===1&&fl[H_LLOYD]&&turn%3===0)pulse('LloydPulse',SC(2.5,fcS[H_LLOYD]));
          if(i===2&&fl[H_RUFUS])pulse('RufusPulse',SC(1.60,fcS[H_RUFUS]));
          if(i===0&&fl[H_AHMOSE])pulse('AhmosePulse',SC(1.60,fcS[H_AHMOSE]));
          if(fl[H_GWEN]&&c%5===0)pulse('GwenPulse',SC(2.0,fcS[H_GWEN]));
          if(fl[H_WAYNE]&&turn%4===0)pulse('WaynePulse',SC(2.0,fcS[H_WAYNE]));
          if(sm.hector&&c<=10&&(i===0||i===2))pulse('HectorS2',1+(i===0?2.0:1.0)*fcS[H_HECTOR]*HECTOR_DECAY[c-1]);
          if(i===2&&fl[H_LYNN])pulse('LynnPulse',(100+sm.atkPts+5*fcS[H_LYNN]*Math.floor((c-1)/3))/(100+sm.atkPts));
          if(i===2&&fl[H_LIGEIA]&&c%2===0)pulse('LigeiaPulse',SC(3.0,fcS[H_LIGEIA]));
          if(fl[H_VULCANUS]&&c%5===0)pulse('VulcanusPulse',SC(2.0,fcS[H_VULCANUS]));
        }

        const pushHit=(tgt,fVal,src,isSk,ext,comp)=>{
          const idx=e===0?(hCount0++):(20+(hCount1++));
          _hTgt[idx]=tgt; _hFire[idx]=fVal; _hSrc[idx]=src; _hSkill[idx]=isSk; _hExtra[idx]=ext;
          if(logOut)_hComp[idx]=comp;
        };
        const compExtraHit=label=>logOut?[[label,1]].concat(compGlobal.map(x=>x.slice())):null;

        let chan=firePre;
        if(fl[H_REINA])chan/=SC(1.30,fcS[H_REINA]);
        if(fl[H_CARA])chan/=SC(1.30,fcS[H_CARA]);
        if(sm.crit)chan/=cFac;
        if(fl[H_FREYA]&&i===1)chan/=(useRng?freyaRoll:SC(1.50,fcS[H_FREYA]));
        let main=fire;
        if(i===1&&snapE2>0.5&&frE!==2){
          if(useRng){
            if(rng()<0.20){
              pushHit(2,fire,1,0,1.0,compMain);
              main=0;
            }
          }else{
            pushHit(2,fire*0.20,1,0,1.0,compMain);
            main=fire*0.80;
          }
        }
        const reneeExtra=(markTurn[e]===turn&&i===1&&fl[H_RENEE])?SC(3.0,fcS[H_RENEE])*SC(2.5,fcS[H_RENEE]):1.0;
        if(main>0)pushHit(-1,main,i,0,reneeExtra,compMain);
        if(i===0&&(fl[H_GATOT]||fl[H_ELIF])){
          const henS=s===0?hen0:hen1, vulS=s===0?vulOn0:vulOn1;
          const hp0=hpTable[(s*3)*12+magState[s]*4+henS*2+vulS];
          const fb=fl[H_ELIF]?fcS[H_ELIF]:fcS[H_GATOT];
          const gatFire=fireNoDealt*takenFacA[s][0]*sm.takenBy[0];
          // v93.11: ガトー／エリーフのバリア係数を0.30→0.12へ補正（5分割CV検証済み・ガトー過大評価バイアス低減）
          if(s===0)genBar0=0.12*fb*gatFire/hp0; else genBar1=0.12*fb*gatFire/hp0;
        }
        if(i===2&&fl[H_HENDRIK]&&turn%3===0){
          const skF=chan*0.40*fcS[H_HENDRIK]*sm.skillMult;
          if(snapE0>0.5)pushHit(0,skF,2,1,1.0,compExtraHit('HendrikS3'));
          if(snapE1>0.5)pushHit(1,skF,2,1,1.0,compExtraHit('HendrikS3'));
          if(snapE2>0.5)pushHit(2,skF,2,1,1.0,compExtraHit('HendrikS3'));
        }
        if(i===2&&c%2===0&&(fl[H_BLANCHETTE]||fl[H_WAYNE])){
          const isBl=fl[H_BLANCHETTE];
          const fbw=isBl?fcS[H_BLANCHETTE]:fcS[H_WAYNE];
          const lbl=isBl?'BlancheS3':'WaynePen';
          if(snapE1>0.5)pushHit(1,chan*0.40*fbw*sm.skillMult,2,1,1.0,compExtraHit(lbl));
          if(snapE2>0.5)pushHit(2,chan*0.20*fbw*sm.skillMult,2,1,1.0,compExtraHit(lbl));
        }
        if(i===1&&fl[H_NORA]){
          const skF=chan*0.20*fcS[H_NORA]*sm.skillMult;
          if(snapE0>0.5)pushHit(0,skF,1,1,1.0,compExtraHit('NoraPulse'));
          if(snapE1>0.5)pushHit(1,skF,1,1,1.0,compExtraHit('NoraPulse'));
          if(snapE2>0.5)pushHit(2,skF,1,1,1.0,compExtraHit('NoraPulse'));
        }
        if(i===2&&fl[H_GWEN]&&c%4===0){
          const skF=chan*0.50*fcS[H_GWEN]*sm.skillMult;
          if(snapE0>0.5)pushHit(0,skF,2,1,1.0,compExtraHit('GwenPulse'));
          if(snapE1>0.5)pushHit(1,skF,2,1,1.0,compExtraHit('GwenPulse'));
          if(snapE2>0.5)pushHit(2,skF,2,1,1.0,compExtraHit('GwenPulse'));
        }
        if(i===2&&c%2===0&&fl[H_CARA]){
          const fcC=fcS[H_CARA];
          if(snapE1>0.5)pushHit(1,chan*0.40*fcC*sm.skillMult,2,1,1.0,compExtraHit('CaraS3'));
          if(snapE2>0.5)pushHit(2,chan*0.20*fcC*sm.skillMult,2,1,1.0,compExtraHit('CaraS3'));
        }
      }

      for(let e=0;e<2;e++){
        const hCount=e===0?hCount0:hCount1;
        if(hCount===0)continue;
        const baseIdx=e===0?0:20;
        const s=1-e;
        const ae=alive[e], ie=init[e], totIe=totInit[e];
        const flS=flA[s], flE=flA[e], fcS=fcA[s], fcE=fcA[e];
        const tbS=takenBase[s], tfE=takenFacA[e], vsS=vsA[s], fcsE=fcs[e];
        const henE=e===0?hen0:hen1, vulE=e===0?vulOn0:vulOn1, magE=magState[e];
        const frInitE=e===0?fr0:fr1;

        for(let hi=0;hi<hCount;hi++){
          const idx=baseIdx+hi;
          const tgt=_hTgt[idx], totalVolleyFire=_hFire[idx], src=_hSrc[idx], isSkill=_hSkill[idx]===1, extra=_hExtra[idx];
          const curFrE=ae[0]>0.5?0:(ae[1]>0.5?1:(ae[2]>0.5?2:-1));
          const t=tgt===-1?curFrE:tgt;
          if(t<0||ae[t]<=0)continue;
          if(logOut)hitsRow[e][t]++;

          const effFrE=curFrE>=0?curFrE:frInitE;
          let mlt=tbS[t];
          if(useRng){
            if(flS[H_MIA]){const f=fcS[H_MIA];mlt=(mlt/SC(1.25,f))*(rng()<0.50?(1+0.50*f):1.0);}
            if(flE[H_MIA]){const f=fcE[H_MIA];mlt=(mlt/SC(0.80,f))*(rng()<0.40?(1-0.50*f):1.0);}
            if(flE[H_HECTOR]){const f=fcE[H_HECTOR];mlt=(mlt/SC(0.80,f))*(rng()<0.40?(1-0.50*f):1.0);}
            if(flE[H_GISELA]){const f=fcE[H_GISELA];mlt=(mlt/SC(0.80,f))*(rng()<0.40?(1-0.50*f):1.0);}
          }
          if(turn<=noraUntil[e])mlt*=SC(0.75,fcE[H_NORA]);
          if(t4_01&&t===0){
            if(flS[H_GORDON])mlt*=SC(1.30,fcS[H_GORDON]);
            if(flS[H_FLORA])mlt*=SC(1.30,fcS[H_FLORA]);
          }
          if(riderTurn[e]===turn&&riderRow[e]===t)mlt*=riderMult[e];
          if(turn<=eleUntil[e])mlt*=SC(0.75,fcE[H_ELEONORA]);
          if(turn<=ahmoseUntil[e])mlt*=(t===0?SC(0.30,fcE[H_AHMOSE]):SC(0.70,fcE[H_AHMOSE]));
          if(gwenUntil[e]===turn&&t===effFrE)mlt*=SC(1.15,Math.max(flS[H_GWEN]?fcS[H_GWEN]:0,flS[H_VULCANUS]?fcS[H_VULCANUS]:0));
          if(markTurn[e]===turn&&t===effFrE)mlt*=SC(1.75,fcS[H_RENEE]);

          mlt*=vsS[src*3+t]*extra;
          if(isSkill&&t===0){
            if(flE[H_WUMING])mlt*=SC(0.70,fcE[H_WUMING])/SC(0.75,fcE[H_WUMING]);
            if(flE[H_HERVOR])mlt*=SC(0.70,fcE[H_HERVOR])/SC(0.75,fcE[H_HERVOR]);
          }
          if(!isSkill&&flE[H_REINA]){
            if(useRng){if(rng()<0.20*fcE[H_REINA])mlt=0;}
            else mlt*=SC(0.80,fcE[H_REINA]);
          }
          if(mlt<=0)continue;

          let tTaken=tfE[t];
          if(useRng){
            const fc=fcsE[t];
            if(t===0&&fc>=3){
              const pSh=fc>=5?0.375:0.25;
              const red=fc>=10?0.51:(fc>=8?0.46:0.36);
              tTaken=rng()<pSh?(1-red):1.0;
            }else if(t===1&&fc>=8){
              tTaken=rng()<(fc>=10?0.15:0.10)?0.50:1.0;
            }
          }
          let hp=hpTable[(e*3+t)*12+magE*4+henE*2+vulE];
          if(src===1&&t===0)hp*=SPEAR_VS_SHIELD_HP;
          const etaR=ae[t]/Math.max(1,ie[t]);
          const etaFac=etaR>=0.999999999?1:Math.pow(etaR>1e-4?etaR:1e-4,V3_ETA);
          const capScale=V3_SOFTCAP*((1-V3_WROW)*(totIe*0.5)+V3_WROW*ie[t])*(t===1?1.15:(t===2?0.85:1));
          const cap=capScale>100?capScale:100;
          const rawX=totalVolleyFire*mlt*tTaken*etaFac/hp;
          let availKills=t===0?2*saturate8(rawX*0.5,cap):saturate8(rawX,cap);
          if(availKills<=0)continue;

          if(t===0){
            if(e===0){
              if(barrier0>0&&turn<=barrierUntil0){
                if(barrier0>=availKills){
                  if(logOut)barAbs[0]+=availKills;
                  barrier0-=availKills;
                  continue;
                }else{
                  if(logOut)barAbs[0]+=barrier0;
                  availKills-=barrier0;
                  barrier0=0;
                }
              }
            }else{
              if(barrier1>0&&turn<=barrierUntil1){
                if(barrier1>=availKills){
                  if(logOut)barAbs[1]+=availKills;
                  barrier1-=availKills;
                  continue;
                }else{
                  if(logOut)barAbs[1]+=barrier1;
                  availKills-=barrier1;
                  barrier1=0;
                }
              }
            }
          }
          if(availKills<=ae[t]){
            ae[t]-=availKills;
            if(logOut){
              const ch=isSkill?2:(tgt===2?1:0);
              chKills[s][ch]+=availKills; srcKills[s][src]+=availKills; _creditSkill(skillM,s,_hComp[idx],availKills,rawX,cap,t===0?2:1,tgt);
              if(wipeTurn[e][t]===0&&ae[t]<=0.5)wipeTurn[e][t]=turn;
            }
          }else{
            const killedNow=ae[t];
            ae[t]=0;
            if(logOut){
              const ch=isSkill?2:(tgt===2?1:0);
              chKills[s][ch]+=killedNow; srcKills[s][src]+=killedNow; _creditSkill(skillM,s,_hComp[idx],killedNow,rawX,cap,t===0?2:1,tgt);
              if(wipeTurn[e][t]===0)wipeTurn[e][t]=turn;
            }
          }
        }
      }

      if(genBar0>=0){barrier0=genBar0;barrierUntil0=turn+1;}
      if(genBar1>=0){barrier1=genBar1;barrierUntil1=turn+1;}
      if(pFred0>=0){
        if(fredDebuff[0]===turn+1)fredMult[0]*=pFredM0; else{fredDebuff[0]=turn+1;fredMult[0]=pFredM0;}
      }
      if(pFred1>=0){
        if(fredDebuff[1]===turn+1)fredMult[1]*=pFredM1; else{fredDebuff[1]=turn+1;fredMult[1]=pFredM1;}
      }
      if(pPois0>=0){poisonTurn[0]=pPois0;poisonRows[0][0]=pPoisR00;poisonRows[0][1]=pPoisR01;poisonRows[0][2]=false;}
      if(pPois1>=0){poisonTurn[1]=pPois1;poisonRows[1][0]=pPoisR10;poisonRows[1][1]=pPoisR11;poisonRows[1][2]=false;}
      if(pRid0>=0){
        if(riderTurn[0]===turn+1&&riderRow[0]===pRidRow0)riderMult[0]*=pRidM0;
        else{riderTurn[0]=pRid0;riderRow[0]=pRidRow0;riderMult[0]=pRidM0;}
      }
      if(pRid1>=0){
        if(riderTurn[1]===turn+1&&riderRow[1]===pRidRow1)riderMult[1]*=pRidM1;
        else{riderTurn[1]=pRid1;riderRow[1]=pRidRow1;riderMult[1]=pRidM1;}
      }
      if(pMark0>=0)markTurn[0]=pMark0;
      if(pMark1>=0)markTurn[1]=pMark1;
      if(pNora0>=0)noraUntil[0]=pNora0+1;
      if(pNora1>=0)noraUntil[1]=pNora1+1;
      if(pSonya0>=0)sonyaUntil[0]=pSonya0;
      if(pSonya1>=0)sonyaUntil[1]=pSonya1;
      // v93.12: ソニア第3スキルの気絶は仕様通り敵全3兵種に適用
      if(pStun0>=0){stunPending[0][0]=stunPending[0][1]=stunPending[0][2]=true;}
      if(pStun1>=0){stunPending[1][0]=stunPending[1][1]=stunPending[1][2]=true;}
      if(pEle0>=0)eleUntil[0]=pEle0;
      if(pEle1>=0)eleUntil[1]=pEle1;
      if(pAhm0>=0)ahmoseUntil[0]=pAhm0;
      if(pAhm1>=0)ahmoseUntil[1]=pAhm1;
      if(pGwen0>=0)gwenUntil[0]=pGwen0;
      if(pGwen1>=0)gwenUntil[1]=pGwen1;
    }
  }
  if(logOut){
    logOut.turns=lastTurn;
    logOut.wipeTurn=wipeTurn;
    logOut.chKills=chKills;
    logOut.srcKills=srcKills;
    logOut.barAbs=barAbs;
    logOut.skillMarg=skillM;
    logOut.cnt=[cnt0.slice(),cnt1.slice()];
    logOut.hitsRow=hitsRow;
    for(let k=0;k<40;k++)_hComp[k]=null;
  }
  return [
    [n00>0?1-alive[0][0]/n00:0, n01>0?1-alive[0][1]/n01:0, n02>0?1-alive[0][2]/n02:0],
    [n10>0?1-alive[1][0]/n10:0, n11>0?1-alive[1][1]/n11:0, n12>0?1-alive[1][2]/n12:0]
  ];
}

/* 配布版: 記録戦データは同梱しない */
