/* AI Token 价格拆解与商业模式报告 —— 页面交互逻辑
 * 数据来源见 data/*.json；本文件由 index.html 在加载 assets/js/data.js 之后引入。
 */
(() => {
  const {
    CN, GLOBAL, priceSrc, CACHE_ROWS, CALC_MODELS, FX, DEFAULT_SELECTED
  } = window.TOKEN_REPORT_DATA;

let curTab = "cn", sortDir = 0;

function renderPrice(){
  let rows = (curTab==="cn"?CN:GLOBAL).map(r=>[...r]);
  if(sortDir) rows.sort((a,b)=> sortDir===1?a[3]-b[3]:b[3]-a[3]);
  const q = document.getElementById("priceSearch").value.trim().toLowerCase();
  const maxOut = Math.max(...rows.map(r=>r[3]));
  const body = document.getElementById("priceBody");
  body.innerHTML="";
  let shown=0;
  for(const r of rows){
    const [vendor,model,inp,out,cache,note,type] = r;
    if(q && !(vendor+" "+model+" "+note+" "+cache).toLowerCase().includes(q)) continue;
    shown++;
    const tr=document.createElement("tr");
    const tag = type==="第三方"?'<span class="badge amber">第三方</span>':'';
    const pct=Math.max(3,Math.round(out/maxOut*100));
    const unit=curTab==="cn"?"":"$";
    tr.innerHTML=`
      <td class="model">${vendor} ${tag}</td>
      <td>${model}</td>
      <td class="r num">${unit}${inp}</td>
      <td class="r num"><div class="price-bar"><span class="pbar"><i style="width:${pct}%"></i></span><b>${unit}${out}</b></div></td>
      <td class="r">${cache}</td>
      <td style="white-space:normal;min-width:250px">${note}</td>
      <td class="src">${priceSrc[vendor]?`<a href="${priceSrc[vendor]}" target="_blank">官方</a>`:"—"}</td>`;
    body.appendChild(tr);
  }
  document.getElementById("priceCount").textContent=`显示 ${shown} / ${rows.length} 个模型`;
}
document.getElementById("priceTabs").addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  document.querySelectorAll("#priceTabs button").forEach(x=>x.classList.remove("active"));
  b.classList.add("active");curTab=b.dataset.tab;sortDir=0;
  document.getElementById("sortOutput").className="sortable";
  renderPrice();
});
document.getElementById("priceSearch").addEventListener("input",renderPrice);
document.getElementById("sortOutput").addEventListener("click",function(){
  sortDir = sortDir===0?-1:(sortDir===-1?1:0);
  this.className="sortable"+(sortDir===1?" asc":sortDir===-1?" desc":"");
  renderPrice();
});
renderPrice();

/* ---------------- Cache Lifecycle Table ---------------- */
let cacheTab="all";
function renderCache(){
  const q=document.getElementById("cacheSearch").value.trim().toLowerCase();
  const body=document.getElementById("cacheBody");body.innerHTML="";let n=0;
  for(const r of CACHE_ROWS){
    const [region,vendor,mode,type,store,ttl,write,hit,storage,expire,src]=r;
    if(cacheTab==="storage" && !storage.includes("0.017") && !storage.includes("$1.00") && !storage.includes("限时免费")) continue;
    if(cacheTab==="implicit" && !mode.includes("隐式")) continue;
    if(cacheTab==="explicit" && !mode.includes("显式")) continue;
    if(cacheTab!=="all" && cacheTab!=="storage" && cacheTab!=="implicit" && cacheTab!=="explicit" && region!==cacheTab) continue;
    if(q && !(vendor+" "+mode+" "+type+" "+store+" "+ttl+" "+storage+" "+expire).toLowerCase().includes(q)) continue;
    n++;
    const tr=document.createElement("tr");
    const modeBadge = mode==="隐式"?"blue":(mode==="显式"?"amber":"teal");
    tr.innerHTML=`<td class="model">${vendor} <span class="badge ${region==="cn"?"blue":"gray"}">${region==="cn"?"国内":"海外"}</span></td>
      <td><span class="badge ${modeBadge}">${mode}</span></td>
      <td style="white-space:normal;min-width:130px">${type}</td>
      <td style="white-space:normal;min-width:180px;font-size:12px;color:var(--ink-2)">${store}</td>
      <td style="white-space:normal;min-width:230px">${ttl}</td>
      <td class="r" style="white-space:normal">${write}</td>
      <td class="r" style="white-space:normal">${hit}</td>
      <td style="white-space:normal;min-width:180px">${storage}</td>
      <td style="white-space:normal;min-width:220px">${expire}</td>
      <td class="src"><a href="${src}" target="_blank">官方</a></td>`;
    body.appendChild(tr);
  }
  document.getElementById("cacheCount").textContent=`${n} / ${CACHE_ROWS.length} 家`;
}
document.getElementById("cacheTabs").addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  document.querySelectorAll("#cacheTabs button").forEach(x=>x.classList.remove("active"));
  b.classList.add("active");cacheTab=b.dataset.ct;renderCache();
});
document.getElementById("cacheSearch").addEventListener("input",renderCache);
renderCache();

/* ---------------- Calculator ---------------- */
const checks = document.getElementById("modelChecks");
CALC_MODELS.forEach(m=>{
  const l=document.createElement("label");
  l.innerHTML=`<input type="checkbox" value="${m.id}" ${DEFAULT_SELECTED.includes(m.id)?"checked":""}> ${m.name}`;
  checks.appendChild(l);
});
function fmt(n){return n.toLocaleString("zh-CN",{minimumFractionDigits:2,maximumFractionDigits:2})}
function effHit(m, baseHit, interval){
  if(m.ttl==null) return {h:baseHit, status:"best-effort · 未承诺 TTL"};
  if(interval > m.ttl + 1e-6) return {h:0, status:"间隔 &gt; TTL · 每次重建"};
  if(m.sliding) return {h:baseHit, status:`${m.ttlNote} · 存活`};
  const k=Math.max(1,Math.floor(m.ttl/interval));
  return {h:baseHit*(k-1)/k, status:`${m.ttlNote} · 每 ${k} 次重建`};
}
function calc(){
  const calls=+document.getElementById("calls").value;
  const inTok=+document.getElementById("inTok").value||0;
  const outTok=+document.getElementById("outTok").value||0;
  const hit=+document.getElementById("hit").value/100;
  const interval=+document.getElementById("interval").value||0.01;
  const cacheHours=+document.getElementById("cacheHours").value||1;
  const batch=document.getElementById("optBatch").checked;
  const off=document.getElementById("optOffpeak").checked;
  const useWrite=document.getElementById("optWrite").checked;
  const useStorage=document.getElementById("optStorage").checked;
  const long=document.getElementById("optLong").checked;
  document.getElementById("vCalls").textContent=calls.toLocaleString();
  document.getElementById("vHit").textContent=Math.round(hit*100)+"%";
  document.getElementById("vInterval").textContent=interval+"h vs TTL";

  const outM = calls*outTok/1e6;
  const prefixM = inTok*(1-hit)/1e6;
  const storeHours = Math.max(1,Math.ceil(cacheHours));
  document.getElementById("formulaBox").innerHTML =
    `基础命中率 <em>${Math.round(hit*100)}%</em> · 间隔 <em>${interval}h</em> · 显式存储 <em>${storeHours}h</em> · 输出 <em>${fmt(outM)}</em> MTok<br>`+
    `单模型费用 = 命中×命中价 + 未命中×${useWrite?"写入价":"输入价"} + <em>缓存前缀×存储小时×存储单价</em> + 输出×输出价`+
    (long?"　｜　长上下文跳档 ON":"")+(batch?"　｜　Batch ON":"");

  const selected=[...checks.querySelectorAll("input:checked")].map(x=>x.value);
  const results=CALC_MODELS.filter(m=>selected.includes(m.id)).map(m=>{
    const eff=effHit(m,hit,interval);
    const hitM = calls*inTok*eff.h/1e6;
    const missM = calls*inTok*(1-eff.h)/1e6;
    let rate = (off && m.off) ? m.off : m.v;
    if(long && typeof m.long==="object") rate=m.long;
    let mult = 1;
    if(batch) mult = m.batch || 0.5;
    let cached,miss,out,storage=0;
    if(batch && m.noBatchCache){
      cached=0; miss=missM*rate.in*0.5; out=outM*rate.out*0.5;
    }else{
      cached=hitM*rate.cache*mult;
      miss=missM*(useWrite?rate.write:rate.in)*mult;
      out=outM*rate.out*mult;
      if(useStorage && m.storageRate) storage=prefixM*m.storageRate*storeHours;
    }
    const total=cached+miss+out+storage;
    const fx=m.usd?FX:1;
    return {m,total,totalCNY:total*fx,cached:cached*fx,miss:miss*fx,storage:storage*fx,out:out*fx,eff:eff.h,status:eff.status,excluded:!!(batch&&m.noBatchCache)};
  }).sort((a,b)=>a.totalCNY-b.totalCNY);
  const max=Math.max(...results.map(r=>r.totalCNY),1);
  const min=results.length?results[0].totalCNY:0;

  document.getElementById("calcSum").innerHTML = results.length ? `
    <div class="mini-stat">最低成本<b>${results[0].m.name} · ¥${fmt(results[0].totalCNY)}</b></div>
    <div class="mini-stat">最高成本<b>${results[results.length-1].m.name} · ¥${fmt(results[results.length-1].totalCNY)}</b></div>
    <div class="mini-stat">极差倍数<b>${(results[results.length-1].totalCNY/Math.max(min,.01)).toFixed(1)}×</b></div>
    <div class="mini-stat">总 Token 量<b>${fmt(calls*(inTok+outTok)/1e6)} MTok</b></div>` : "";

  const bars=document.getElementById("calcBars");bars.innerHTML="";
  results.forEach((r,i)=>{
    const width=Math.max(1.5,r.totalCNY/max*100);
    const color = i===0?"teal":(i===results.length-1?"amber":"");
    const div=document.createElement("div");div.className="cb";
    div.innerHTML=`<div class="cb-name" title="${r.m.name}">${r.m.name}${r.excluded?' *':''}</div>
      <div class="cb-track"><div class="cb-fill ${color}" style="width:${width}%"></div></div>
      <div class="cb-val">¥${fmt(r.totalCNY)}</div>`;
    div.title=`命中 ¥${fmt(r.cached)} · 写入/未命中 ¥${fmt(r.miss)} · 存储 ¥${fmt(r.storage)} · 输出 ¥${fmt(r.out)} ｜ ${r.status}`;
    bars.appendChild(div);
  });
  const detail=document.getElementById("calcDetail");detail.innerHTML="";
  results.forEach(r=>{
    const tr=document.createElement("tr");
    tr.innerHTML=`<td class="model">${r.m.name}</td>
      <td style="white-space:normal;min-width:190px;font-size:12px;color:var(--muted)">${r.m.scheme}</td>
      <td style="white-space:normal;min-width:150px;font-size:12px;color:var(--muted)">${r.status}</td>
      <td class="r num">${fmt(r.cached)}</td>
      <td class="r num">${fmt(r.miss)}</td>
      <td class="r num" style="${r.storage>0?"color:var(--red);font-weight:700":""}">${fmt(r.storage)}</td>
      <td class="r num">${fmt(r.out)}</td>
      <td class="r num"><b>¥${fmt(r.totalCNY)}</b></td>`;
    detail.appendChild(tr);
  });
}
["calls","inTok","outTok","hit","interval","cacheHours","optBatch","optOffpeak","optWrite","optStorage","optLong"].forEach(id=>{
  const el=document.getElementById(id);
  el.addEventListener(el.type==="checkbox"?"change":"input",calc);
});
checks.addEventListener("change",calc);
document.getElementById("resetCalc").addEventListener("click",()=>{
  document.getElementById("calls").value=1000;
  document.getElementById("inTok").value=100000;
  document.getElementById("outTok").value=10000;
  document.getElementById("hit").value=90;
  document.getElementById("interval").value=0.5;
  document.getElementById("cacheHours").value=72;
  document.getElementById("optBatch").checked=false;
  document.getElementById("optOffpeak").checked=false;
  document.getElementById("optWrite").checked=true;
  document.getElementById("optStorage").checked=true;
  document.getElementById("optLong").checked=false;
  calc();
});
calc();

/* Nav highlight */
const secs=[...document.querySelectorAll("main section[id]")];
const links=[...document.querySelectorAll("#nav a")];
const io=new IntersectionObserver(es=>{
  es.forEach(e=>{if(e.isIntersecting){
    links.forEach(a=>a.classList.toggle("active",a.getAttribute("href")==="#"+e.target.id));
  }});
},{rootMargin:"-20% 0px -70% 0px"});
secs.forEach(s=>io.observe(s));
})();
