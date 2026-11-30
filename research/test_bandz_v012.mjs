// Node.js built-in only. Run from repository root: node research/test_bandz_v012.mjs
// Static and synthetic model checks; not native Pine execution.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
function verify(src){
 const passed=[];
 function test(name,ok){if(!ok)throw Error("FAIL: "+name);passed.push(name);}
 function slice(s,a,b){let i=s.indexOf(a),j=b?s.indexOf(b,i+1):s.length;if(i<0||j<0||i>=j)throw Error("Missing slice marker: "+a+" / "+b);return s.slice(i,j);}
 const pairs=[["Bandz_Po3_v0.1.1.pine","Bandz_Po3_v0.1.2.pine"],["Bandz_Po3_P2B_Alerts.pine","Bandz_Po3_P2B_Alerts_v0.1.2.pine"]];
 for(const [oldName,newName] of pairs){
  const a=src[oldName],b=src[newName],label=newName.includes("P2B")?"P2B":"Visual";
  test(label+" lifecycle/transport source byte-identical",slice(a,"type PoP2Event")===slice(b,"type PoP2Event"));
  test(label+" auto correlation mappings byte-identical",slice(a,"poAutoSet() =>","[poAutoA,")===slice(b,"poAutoSet() =>","[poAutoA,"));
  test(label+" detection and sequence code byte-identical",slice(a,"// ── HTF candle tracking","// ── Rendering")===slice(b,"// ── HTF candle tracking","// ── Rendering"));
  test(label+" four safe manual asset defaults",["EURUSD","GBPUSD","AUDUSD","NZDUSD"].every((p,i)=>new RegExp("poMS"+(i+1)+' = input.symbol\\("FOREXCOM:'+p+'"').test(b)));
  test(label+" no added security request sites",(a.match(/request\.security\(/g)||[]).length===1&&(b.match(/request\.security\(/g)||[]).length===1);
  test(label+" all four calls runtime-gated",[1,2,3,4].every(i=>b.includes("bool poFeed"+i+" = poCrossAssets and (poUse"+i+" or useComparison"+i+")")&&b.includes("if poFeed"+i+"\n")&&b.includes("poRequestCmp(comparisonTicker"+i+")")));
  test(label+" inactive ticker IDs fall back without construction",[1,2,3,4].every(i=>b.includes("string comparisonTicker"+i+" = poFeed"+i+" ? poTickerOf(poSym"+i+") : syminfo.tickerid")));
  test(label+" comparison demand expression",b.includes("bool poComparisonNeeded = poCrossAssets and (po3ShowSmt or po3ShowPsp or poPspOnly)"));
  test(label+" effective SSMT bias is gated",b.includes('string poSsmtBias = poSsmtOn ? poSsmtBiasInput : "Off"'));
  test(label+" default alert Off and direction Both",/p2Mode = input.string\("Off"/.test(b)&&/p2Side = input.string\("Both"/.test(b));
  test(label+" alert event default flags unchanged",["p2Raw","p2Early","p2C2","p2Qualified","p2Reclaim","p2Reject","p2LinkEnd","p2SeqEnd"].every(n=>{const re=new RegExp(n+" = input.bool\\((true|false)");return a.match(re)?.[1]===b.match(re)?.[1]&&!!b.match(re)}));
  test(label+" alert child controls grey out",["p2Raw","p2Early","p2C2","p2Qualified","p2Reclaim","p2Reject","p2LinkEnd","p2SeqEnd","p2Side"].every(n=>b.split("\n").find(x=>x.startsWith("bool "+n+" =")||x.startsWith("string "+n+" ="))?.includes('active=p2Mode != "Off"')));
 }
 const v=src[pairs[0][1]],p=src[pairs[1][1]],vold=src[pairs[0][0]];
 test("P2B qualification smoke-test switch preserved",p.includes('bool p2QualifiedLive = input.bool(false')&&p.includes('active=p2Mode == "Live" and p2Qualified'));
 test("P2B preview window preserved",p.includes('active=p2Mode == "Preview"')&&p.includes('p2Mode == "Preview" and time_close >= p2From and time_close < p2To'));
 test("Visual separator timestamp predicates unchanged",slice(vold,"bool poVAuto15 =","float poHi300")===slice(v,"bool poVAuto15 =","float poHi300"));
 test("Visual separator retention unchanged",slice(vold,"// Observe actual trading days","// ── Rendering")===slice(v,"// Observe actual trading days","// ── Rendering"));
 test("NY AM/PM and non-NY label formatting",v.includes('str.replace_all(str.format_time(po.time, "h a", "America/New_York"), " ", "")')&&v.includes('str.format_time(po.time, "HH:mm", poTz)'));
 test("Follow and aligned badge options present",v.includes('options=["Aligned", "Follow candles"]')&&v.includes('float badgeTop = rowTop')&&v.includes('float badgeBot = rowBot')&&v.includes('badgeTop := math.max(badgeTop, bc.h)')&&v.includes('badgeBot := math.min(badgeBot, bc.l)'));
 // Model checks mirror the source predicates; no Pine execution.
 for(let mask=0;mask<32;mask++){
  const [master,smt,ssmt,psp,pspOnly]=[0,1,2,3,4].map(bit=>!!(mask&(1<<bit)));
  const effectiveSmt=master&&smt, effectivePsp=master&&psp, effectiveSsmt=effectiveSmt&&ssmt;
  const need=master&&(effectiveSmt||effectivePsp||pspOnly);
  const expected=master&&(smt||psp||pspOnly);
  test("Dependency model "+[master,smt,ssmt,psp,pspOnly].map(Number).join(""),need===expected&&(!effectiveSsmt||need)&&(!master?(!need&&!effectiveSmt&&!effectivePsp&&!effectiveSsmt):true));
 }
 for(const [h,expected] of [[1,"1AM"],[5,"5AM"],[9,"9AM"],[13,"1PM"],[17,"5PM"],[21,"9PM"]]){
  const formatted=(h%12||12)+(h>=12?"PM":"AM");test("NY clock label model "+h,formatted===expected);
 }
 function bounds(hi,lo,rowHi,rowLo,tick,pct,showTimes){let range=Math.max(hi-lo,tick*10);let pad=Math.max(range*pct/100,Math.max((rowHi-rowLo)*(showTimes?.015:.01),tick*10));return [hi+pad,lo-pad];}
 const b1=bounds(1.1,1.09,1.15,1.08,.00001,7,true);
 test("Badge model follows local lane",b1[0]>1.1&&b1[0]<1.15&&b1[1]<1.09&&b1[1]>1.08);
 const b2=bounds(1,1,1,1,.00001,7,false);
 test("Badge model handles flat prices",b2[0]>1&&b2[1]<1);
 return passed;
}
const names = ["Bandz_Po3_v0.1.1.pine","Bandz_Po3_v0.1.2.pine","Bandz_Po3_P2B_Alerts.pine","Bandz_Po3_P2B_Alerts_v0.1.2.pine"];
const sources = Object.fromEntries(names.map(name => [name, readFileSync(resolve("indicators", name), "utf8")]));
const passed = verify(sources);
for (const name of passed) console.log("PASS", name);
console.log(passed.length + "/" + passed.length + " checks passed (static + synthetic model).");
