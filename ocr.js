/* ---- 野獣SS OCR取り込み（配布版のみ。予測計算は不変） ---- */
/* 本線は実スクショ（戦闘メール「追加ステータス」）形式: 左列の緑数字12行
   （盾→槍→弓、各行 攻撃→防御→殺傷→HPの固定順）だけを色で抽出して
   数字専用OCRにかける。右列の赤数字（相手の値）と上部の兵数・Lvは
   緑抽出の時点で入らない。緑12行が取れない画面（野獣画面など別形式）は
   従来の汎用抽出（見出しと数値の位置関係、駄目なら並び順仮置き）に
   フォールバックする。どちらも確定前に確認表で修正できる。 */
function ocrNormalizeText(t){
  t=String(t||"").replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0));
  t=t.replace(/％/g,"%").replace(/＋/g,"+").replace(/．/g,".").replace(/，/g,",");
  t=t.replace(/(\d)[Oo](\d)/g,"$10$2").replace(/(\d)[lI](\d)/g,"$11$2");
  return t;
}
function ocrParseNumberToken(tok){
  let s=tok.replace(/\+/g,"").replace(/%/g,"").trim();
  if(s.indexOf(".")>=0)s=s.replace(/,/g,"");
  else if(s.indexOf(",")>=0){
    const parts=s.split(",");
    if(parts.length===2&&parts[1].length<=2)s=parts[0]+"."+parts[1];
    else s=parts.join("");
  }
  const v=parseFloat(s);
  return isFinite(v)?v:NaN;
}
function parseOcrStats(rawText){
  const text=ocrNormalizeText(rawText);
  const troopRe=[/盾兵|盾|歩兵/g,/槍兵|槍|騎兵/g,/弓兵|弓/g];
  const statRe=[/攻撃/g,/防御/g,/殺傷/g,/HP|体力|生命/gi];
  const grid=[[null,null,null,null],[null,null,null,null],[null,null,null,null]];
  const conf=[[0,0,0,0],[0,0,0,0],[0,0,0,0]];
  let filled=0;
  function put(k,f,v,c){
    if(k<0||k>2||f<0||f>3||!isFinite(v)||v<20||v>4000)return;
    if(grid[k][f]===null||c>conf[k][f]){
      if(grid[k][f]===null)filled++;
      grid[k][f]=Math.round(v*10)/10; conf[k][f]=c;
    }
  }
  function hits(line,res){
    const out=[];
    res.forEach((re,idx)=>{ re.lastIndex=0; let m;
      while((m=re.exec(line))!==null)out.push({idx:idx,pos:m.index}); });
    return out.sort((a,b)=>a.pos-b.pos);
  }
  const allNums=[];
  let ctxTroop=-1, ctxStat=-1, colStats=null, colTroops=null;
  for(const line of text.split(/\n+/)){
    const th=hits(line,troopRe), sh=hits(line,statRe);
    const nums=[];
    const numRe=/\+?\s*\d[\d,]*(?:\.\d+)?\s*%?/g; let m;
    while((m=numRe.exec(line))!==null){
      const v=ocrParseNumberToken(m[0]);
      const strong=/[%+]/.test(m[0])||/\.\d/.test(m[0])||v>=100;
      if(isFinite(v)&&v>=20&&v<=4000){
        nums.push({v:v,pos:m.index,strong:strong});
        if(strong)allNums.push(v);
      }
    }
    const uniq=a=>[...new Set(a.map(h=>h.idx))];
    const troopsHere=uniq(th), statsHere=uniq(sh);
    if(!nums.length){
      if(troopsHere.length===1)ctxTroop=troopsHere[0];
      if(statsHere.length===1)ctxStat=statsHere[0];
      if(statsHere.length>=3)colStats=sh.map(h=>h.idx);
      if(troopsHere.length>=3)colTroops=th.map(h=>h.idx);
      continue;
    }
    /* 1行=1兵種、数値が横並び（列見出し or 攻→防→殺→HP順） */
    if(troopsHere.length===1&&nums.length>=4&&statsHere.length<=1){
      const order=(colStats&&colStats.length>=4)?colStats:[0,1,2,3];
      for(let i=0;i<4;i++)put(troopsHere[0],order[i],nums[i].v,2);
      ctxTroop=troopsHere[0];
      continue;
    }
    /* 1行=1項目、数値が横並び（盾→槍→弓順） */
    if(statsHere.length===1&&nums.length>=3&&troopsHere.length<=1&&
       !(troopsHere.length===1&&nums.length>=4)){
      const order=(colTroops&&colTroops.length>=3)?colTroops:[0,1,2];
      for(let i=0;i<3;i++)put(order[i],statsHere[0],nums[i].v,2);
      ctxStat=statsHere[0];
      continue;
    }
    /* 見出し＋数値の組を1つずつ割り当て */
    for(const n of nums){
      const tBefore=th.filter(h=>h.pos<n.pos).pop();
      const sBefore=sh.filter(h=>h.pos<n.pos).pop();
      const k=tBefore?tBefore.idx:ctxTroop;
      const f=sBefore?sBefore.idx:ctxStat;
      if(k>=0&&f>=0)put(k,f,n.v,(tBefore&&sBefore)?3:2);
    }
    if(troopsHere.length===1)ctxTroop=troopsHere[0];
    if(statsHere.length===1&&troopsHere.length===0)ctxStat=statsHere[0];
  }
  let fallback=false;
  if(filled===0&&allNums.length>=12){
    /* 見出しが全く読めない時だけ、並び順で仮置き（確認表で要修正） */
    fallback=true;
    for(let k=0;k<3;k++)for(let f=0;f<4;f++)put(k,f,allNums[k*4+f],1);
  }
  return {grid:grid,filled:filled,fallback:fallback};
}
/* 緑数字12行の抽出: 緑に強い画素だけを拾い、縦方向の塊（行）を数える。
   ちょうど12行で、高さ・間隔がそろい、左寄りの時だけ採用する。
   各行を白地に黒文字で切り出し、3倍に拡大して縦に積んだ1枚画像を返す。
   条件を満たさなければ null（汎用抽出へフォールバック）。 */
async function ocrGreenRowsImage(file){
  try{
    const bmp=await createImageBitmap(file);
    const scale=Math.min(1,1400/bmp.width);
    const W=Math.round(bmp.width*scale), H=Math.round(bmp.height*scale);
    const cv=document.createElement("canvas"); cv.width=W; cv.height=H;
    const cx=cv.getContext("2d",{willReadFrequently:true});
    cx.drawImage(bmp,0,0,W,H);
    if(bmp.close)bmp.close();
    const data=cx.getImageData(0,0,W,H).data;
    const mask=new Uint8Array(W*H);
    const rowCount=new Int32Array(H);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const i=(y*W+x)*4, r=data[i], g=data[i+1], b=data[i+2];
      if(g>r+30&&g>b+30&&g>90){mask[y*W+x]=1; rowCount[y]++;}
    }
    const gapTol=Math.max(6,H*0.003);
    const clusters=[]; let cur=null;
    for(let y=0;y<H;y++){
      if(rowCount[y]>=3){
        if(!cur)cur={y0:y,y1:y,n:0};
        cur.y1=y; cur.n+=rowCount[y];
      }else if(cur&&y-cur.y1>gapTol){clusters.push(cur); cur=null;}
    }
    if(cur)clusters.push(cur);
    const rows=clusters.filter(c=>{
      const h=c.y1-c.y0+1;
      return h>=8&&h<=H*0.04&&c.n>=Math.max(80,W*0.25);
    });
    if(rows.length!==12)return null;
    for(const c of rows){
      let x0=W,x1=-1;
      for(let y=c.y0;y<=c.y1;y++)for(let x=0;x<W;x++)
        if(mask[y*W+x]){if(x<x0)x0=x; if(x>x1)x1=x;}
      c.x0=x0; c.x1=x1; c.h=c.y1-c.y0+1; c.w=x1-x0+1;
      if(c.w<W*0.06||c.w>W*0.45||c.x0>W*0.45)return null;
    }
    const hs=rows.map(c=>c.h);
    if(Math.max.apply(null,hs)/Math.min.apply(null,hs)>1.8)return null;
    const centers=rows.map(c=>(c.y0+c.y1)/2);
    const spacings=[];
    for(let i=1;i<12;i++)spacings.push(centers[i]-centers[i-1]);
    const med=spacings.slice().sort((a,b)=>a-b)[5];
    if(spacings.some(s=>s<med*0.6||s>med*1.5))return null;
    const pad=8, zoom=3, gap=30;
    const rowCvs=rows.map(c=>{
      const rc=document.createElement("canvas");
      rc.width=c.w+pad*2; rc.height=c.h+pad*2;
      const rx=rc.getContext("2d");
      rx.fillStyle="#fff"; rx.fillRect(0,0,rc.width,rc.height);
      const img=rx.createImageData(rc.width,rc.height);
      for(let i=0;i<img.data.length;i+=4){
        img.data[i]=img.data[i+1]=img.data[i+2]=255; img.data[i+3]=255;
      }
      for(let y=c.y0;y<=c.y1;y++)for(let x=c.x0;x<=c.x1;x++)
        if(mask[y*W+x]){
          const i=((y-c.y0+pad)*rc.width+(x-c.x0+pad))*4;
          img.data[i]=img.data[i+1]=img.data[i+2]=0;
        }
      rx.putImageData(img,0,0);
      return rc;
    });
    const out=document.createElement("canvas");
    out.width=Math.max.apply(null,rowCvs.map(c=>c.width))*zoom;
    out.height=rowCvs.reduce((s,c)=>s+c.height*zoom,0)+gap*13;
    const ox=out.getContext("2d");
    ox.fillStyle="#fff"; ox.fillRect(0,0,out.width,out.height);
    let y=gap;
    for(const rc of rowCvs){
      ox.drawImage(rc,0,y,rc.width*zoom,rc.height*zoom);
      y+=rc.height*zoom+gap;
    }
    const blob=await new Promise(r=>out.toBlob(r,"image/png"));
    return blob||null;
  }catch(e){return null;}
}
/* 緑12行OCRの結果を固定順（盾→槍→弓、各行 攻→防→殺→HP）で割り当てる。
   12値そろわない時は null（汎用抽出へフォールバック）。 */
function parseOcrGreenRows(rawText){
  const vals=[];
  for(const line of ocrNormalizeText(rawText).split(/\n+/)){
    const m=line.match(/\d+(?:\.\d+)?/);
    if(!m)continue;
    const v=parseFloat(m[0]);
    /* 表示は小数1桁固定。2桁目が読めたら%の誤読として切り捨てる */
    if(isFinite(v)&&v>=20&&v<=4000)vals.push(Math.floor(v*10)/10);
  }
  if(vals.length!==12)return null;
  const grid=[[null,null,null,null],[null,null,null,null],[null,null,null,null]];
  for(let i=0;i<12;i++)grid[Math.floor(i/4)][i%4]=vals[i];
  return {grid:grid,filled:12,fallback:false,green:true};
}
let ocrLibPromise=null;
function loadOcrLib(){
  if(window.Tesseract)return Promise.resolve(window.Tesseract);
  if(ocrLibPromise)return ocrLibPromise;
  ocrLibPromise=new Promise((resolve,reject)=>{
    const s=document.createElement("script");
    s.src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
    const timer=setTimeout(()=>reject(new Error("timeout")),30000);
    s.onload=()=>{clearTimeout(timer);
      window.Tesseract?resolve(window.Tesseract):reject(new Error("no lib"));};
    s.onerror=()=>{clearTimeout(timer);reject(new Error("load failed"));};
    document.head.appendChild(s);
  });
  ocrLibPromise.catch(()=>{ocrLibPromise=null;});
  return ocrLibPromise;
}
function openManualBase(){
  const panel=document.getElementById("basepanel");
  if(panel){panel.open=true;
    if(panel.scrollIntoView)panel.scrollIntoView({behavior:"smooth",block:"start"});}
}
function ocrStatus(msg){
  const el=document.getElementById("ocrStatus");
  if(el)el.textContent=msg||"";
}
async function ocrPreprocess(file){
  try{
    const bmp=await createImageBitmap(file);
    const maxDim=1600;
    let scale=Math.min(1,maxDim/Math.max(bmp.width,bmp.height));
    if(bmp.width*scale<1000)scale=Math.min(2,1000/bmp.width);
    const cv=document.createElement("canvas");
    cv.width=Math.round(bmp.width*scale); cv.height=Math.round(bmp.height*scale);
    const cx=cv.getContext("2d");
    try{cx.filter="grayscale(1) contrast(1.15)";}catch(e){}
    cx.drawImage(bmp,0,0,cv.width,cv.height);
    const blob=await new Promise(r=>cv.toBlob(r,"image/jpeg",0.88));
    if(bmp.close)bmp.close();
    return blob||file;
  }catch(e){return file;}
}
let ocrBusy=false;
async function onOcrFile(input){
  const file=input.files&&input.files[0];
  input.value="";
  if(!file||ocrBusy)return;
  ocrBusy=true;
  const pickBtn=document.querySelector(".ocr-compact-btn,.ocr-filebtn");
  if(pickBtn)pickBtn.classList.add("ocr-busy");
  try{ await runOcr(file); }
  finally{ ocrBusy=false; if(pickBtn)pickBtn.classList.remove("ocr-busy"); }
}
async function runOcr(file){
  const confirmBox=document.getElementById("ocrConfirm");
  if(confirmBox)confirmBox.hidden=true;
  ocrStatus("文字認識の部品を読み込んでいるよ…（初回は少し時間がかかる）");
  let Tesseract;
  try{ Tesseract=await loadOcrLib(); }
  catch(e){
    ocrStatus("文字認識の部品を読み込めなかったよ（通信環境を確認してね）。\n"
      +"手入力欄を開いたから、そちらに数値を入れて「この数値で基礎を設定」してね。");
    openManualBase();
    return;
  }
  ocrStatus("スクショを読み取っているよ…");
  const phases={"loading tesseract core":"文字認識の部品を読み込んでいるよ…",
    "initializing tesseract":"文字認識を準備しているよ…",
    "loading language traineddata":"辞書を読み込んでいるよ…（初回は少し時間がかかる）",
    "initializing api":"文字認識を準備しているよ…",
    "recognizing text":"スクショを読み取っているよ…"};
  const ocrLogger=msg=>{
    if(msg&&phases[msg.status])
      ocrStatus(phases[msg.status]+(isFinite(msg.progress)?" "+Math.round(msg.progress*100)+"%":"")
        +"\nスマホでは少し時間がかかることがあるよ。そのまま待ってね。");
  };
  async function ocrRecognize(img,lang,params){
    if(Tesseract.createWorker){
      const worker=await Tesseract.createWorker(lang,1,{logger:ocrLogger});
      try{
        if(params)await worker.setParameters(params);
        const res=await worker.recognize(img);
        return (res&&res.data&&res.data.text)||"";
      }finally{ try{await worker.terminate();}catch(e){} }
    }
    const res=await Tesseract.recognize(img,lang,{logger:ocrLogger});
    return (res&&res.data&&res.data.text)||"";
  }
  let text="", parsed=null;
  try{
    /* 本線: 左列の緑数字12行だけを抽出して数字専用OCR（右列の赤数字と
       上部の兵数・Lvは入らない）。取れない画面は汎用抽出へ回す。 */
    const greenImg=await ocrGreenRowsImage(file);
    if(greenImg){
      text=await ocrRecognize(greenImg,"eng",
        {tessedit_pageseg_mode:"6",tessedit_char_whitelist:"0123456789.+%"});
      parsed=parseOcrGreenRows(text);
    }
    if(!parsed){
      const img=await ocrPreprocess(file);
      text=await ocrRecognize(img,"jpn+eng",null);
      parsed=parseOcrStats(text);
    }
  }catch(e){
    ocrStatus("読み取りに失敗したよ。追加ステータスが大きく写る画面で撮り直すか、\n"
      +"手入力欄を開いたから、そちらに数値を入れて「この数値で基礎を設定」してね。");
    openManualBase();
    return;
  }
  const raw=document.getElementById("ocrRaw");
  if(raw)raw.textContent=text;
  if(parsed.filled===0){
    ocrStatus("数値を拾えなかったよ。追加ステータス（盾・槍・弓の攻撃力・防御力・殺傷力・HP）が全部見える画面か確認して、撮り直してみてね。\n"
      +"確認表に手で数値を入れて反映するか、下に開いた手入力欄でも同じことができるよ。");
    openManualBase();
    if(confirmBox)confirmBox.hidden=false;
    for(let k=0;k<3;k++)for(let f=0;f<4;f++){
      const el=document.getElementById("ocrIn"+k+f);
      if(el){el.value="";el.classList.add("ocr-missing");}
    }
    return;
  }
  for(let k=0;k<3;k++)for(let f=0;f<4;f++){
    const el=document.getElementById("ocrIn"+k+f);
    if(!el)continue;
    const v=parsed.grid[k][f];
    el.value=(v===null?"":v);
    el.classList.toggle("ocr-missing",v===null);
  }
  if(confirmBox)confirmBox.hidden=false;
  ocrStatus(parsed.filled+" / 12 個の数値を読み取ったよ。"
    +(parsed.green?"\n左列の緑の数字12行だけを読み取ったよ（右列の赤い数字は相手の値なので取り込んでいない）。":"")
    +(parsed.fallback?"\n見出しが読み取れなかったので、数値の並び順で仮置きしたよ。兵種と項目の対応をよく確認してね。":"")
    +"\nスクショと見比べて、違う所は直してから反映してね。");
}
function applyOcrStats(){
  const fields=["a","d","l","h"];
  const vals=[];
  for(let k=0;k<3;k++){ vals[k]=[];
    for(let f=0;f<4;f++){
      const el=document.getElementById("ocrIn"+k+f);
      const v=el?parseFloat(el.value):NaN;
      if(!isFinite(v)||v<20||v>4000){
        if(el){el.classList.add("ocr-missing");el.focus();}
        ocrStatus("12個全部に数値が入っていないと反映できないよ。赤い枠の所を確認してね。");
        return false;
      }
      vals[k][f]=v;
    }
  }
  for(let k=0;k<3;k++)for(let f=0;f<4;f++)
    document.getElementById("bs"+fields[f]+k).value=vals[k][f];
  const ok=applyBaseStats();
  if(ok){
    saveOwnData();
    const confirmBox=document.getElementById("ocrConfirm");
    if(confirmBox)confirmBox.hidden=true;
    ocrStatus("反映して保存したよ。基礎ステータスと自分の編成ステータスが更新されたから、下の英雄ランキングを見てね。");
  }
  return ok;
}
function cancelOcrStats(){
  const confirmBox=document.getElementById("ocrConfirm");
  if(confirmBox)confirmBox.hidden=true;
  ocrStatus("");
}

