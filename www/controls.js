/* Category navigation and leaderboard periods. */
let lbPeriod="week";
function setLeaderboardPeriod(p){if(!["week","month","year","all"].includes(p))return;
 const before=document.querySelector(".period-tabs"),top=before?.getBoundingClientRect().top;
 lbPeriod=p;render();const after=document.querySelector(".period-tabs");
 if(after&&Number.isFinite(top))window.scrollTo(0,Math.max(0,(window.scrollY||0)+after.getBoundingClientRect().top-top));
}
function scoreShareHistory(){
 const monthly={},daily={},cut=ymd(addD(sod(now()),-6));
 for(const e of scoreLedger().events){
  const m=e.d.slice(0,7),kind=e.kind==="visit"?1:0;
  const a=monthly[m]||(monthly[m]={p:0,c:0});a.p+=e.p;a.c+=kind;
  if(e.d>=cut){const b=daily[e.d]||(daily[e.d]={p:0,c:0});b.p+=e.p;b.c+=kind}
 }
 return {monthly,daily};
}
function readScoreHistory(h){
 if(!h||typeof h!=="object"||!h.monthly||!h.daily)return null;
 function collect(obj,pattern,limit){
  const out={};if(!obj||typeof obj!=="object")return out;
  Object.entries(obj).slice(0,limit).forEach(([k,v])=>{
   if(pattern.test(k)&&v&&Number.isInteger(v.p)&&v.p>=0&&Number.isInteger(v.c)&&v.c>=0)out[k]={p:v.p,c:v.c};
  });return out;
 }
 return {monthly:collect(h.monthly,/^\d{4}-(0[1-9]|1[0-2])$/,600),daily:collect(h.daily,/^\d{4}-\d{2}-\d{2}$/,8)};
}
function periodTotals(history,period){
 const today=ymd(sod(now())),week=ymd(weekStart(now())),month=today.slice(0,7),year=today.slice(0,4);
 const entries=period==="week"?Object.entries(history.daily).filter(([d])=>d>=week&&d<=today):
 Object.entries(history.monthly).filter(([m])=>period==="all"||(period==="month"?m===month:m.slice(0,4)===year));
 return entries.reduce((a,[,v])=>({p:a.p+v.p,c:a.c+v.c}),{p:0,c:0});
}
function leaderboardRows(period){
 const mine=periodTotals(scoreShareHistory(),period);
 const rows=[{u:me.id,n:me.name,...mine,me:true}];
 for(const f of friends){
  if(f.history){rows.push({u:f.u,n:f.n,...periodTotals(f.history,period)});continue}
  if(period==="week")continue;
  const monthly={};for(const [m,v] of Object.entries(f.ms||{}))monthly[m]={p:v.p,c:v.c};
  rows.push({u:f.u,n:f.n,...periodTotals({monthly,daily:{}},period)});
 }
 return rows.sort((a,b)=>b.p-a.p||b.c-a.c||a.n.localeCompare(b.n));
}
function selectCategory(c,button,fromHome){
 if(c!=="All"&&!Object.prototype.hasOwnProperty.call(CATS,c))return;
 const strip=button&&button.parentElement, left=strip?strip.scrollLeft:0;
 const oldTop=strip?strip.getBoundingClientRect().top:0;
 cat=c;if(fromHome){view="explore";openId=null;Q="";wh="all"}
 render();
 const next=document.querySelector(".category-chips");
 if(!next)return;
 if(!fromHome)next.scrollLeft=left;
 const selected=Array.from(next.querySelectorAll("button")).find(b=>b.getAttribute("onclick")?.includes("'"+c+"'"));
 if(selected){const a=selected.getBoundingClientRect().left-next.getBoundingClientRect().left+next.scrollLeft,b=a+selected.offsetWidth;
  if(a<next.scrollLeft)next.scrollLeft=a;else if(b>next.scrollLeft+next.clientWidth)next.scrollLeft=b-next.clientWidth;
 }
 const y=window.scrollY||0;
 window.scrollTo(0,Math.max(0,y+next.getBoundingClientRect().top-(fromHome?12:oldTop)));
}
