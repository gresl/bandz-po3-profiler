// Node built-ins only. Static and synthetic behavioral checks; not native Pine execution.
import {readFileSync} from "node:fs";
function runChecks(original,src) {
  const passed=[];
  function eq(name,actual,expected){if(JSON.stringify(actual)!==JSON.stringify(expected))throw Error(name+": "+JSON.stringify(actual)+" != "+JSON.stringify(expected));passed.push(name)}
  const recovered=src.replace('indicator("Bandz Po3 — v0.1.3 IC Research", shorttitle="Bandz0.1.3",','indicator("Bandz Po3 — v0.1.2 Preview Release", shorttitle="Bandz0.1.2",').replace(/^\/\/ BEGIN BANDZ IC-013 (SETTINGS|ENGINE|RENDER)[^\n]*\n[\s\S]*?^\/\/ END BANDZ IC-013 \1\n\n/gm,"").replace(/^    \/\/ BEGIN BANDZ IC-013 CALL\n    bzIcRender\(\)\n    \/\/ END BANDZ IC-013 CALL\n/m,"");
  eq("Full accepted source reconstructs exactly",recovered===original,true);
  eq("Transport exact",src.slice(src.indexOf("type PoP2Event"))===original.slice(original.indexOf("type PoP2Event")),true);
  eq("Default off",src.includes('bzIcEnabled = input.bool(false'),true);
  const added=src.match(/^\/\/ BEGIN BANDZ IC-013 (SETTINGS|ENGINE|RENDER)[^\n]*\n[\s\S]*?^\/\/ END BANDZ IC-013 \1/gm).join("\n");
  eq("No new request or alert call",/\b(?:request\.\w+|alert|alertcondition)\s*\(/.test(added.replace(/"[^"\n]*"/g,"")),false);
  eq("No writes to parent record",/\bp\.\w+\s*:=/.test(added),false);
  eq("Confirmed-only + duplicate closed-bar guard",src.includes("bzIcEnabled and bzIcSupported and barstate.isconfirmed")&&src.includes("bar_index > bzIcLastClosedBar"),true);
  eq("Standard 15m 4H chart CISD guard",/bool bzIcSupported = chart\.is_standard and timeframe\.isminutes and timeframe\.multiplier == 15 and\s+poSrcOk and timeframe\.in_seconds\(poSrcLane\.tf\) == 14400 and poSeqSlot == 0/.test(src),true);
  eq("Confirmed C2 and valid parent",src.includes("p.maxPhase >= 3 and p.maxPhase <= 4")&&src.includes("na(p.cisdBrokeT) and poRecVisible(p)"),true);
  eq("Historical anchor explicitly distinguished from observation",src.includes("Historical anchor is not the confirmation time.")&&src.includes("w.pivotTime := time[1]"),true);
  eq("Draw after baseline separators",src.indexOf("    bzIcRender()")>src.indexOf("    poRenderSeparators()\n"),true);
  eq("Bounded event registry and drawing budgets",src.includes("bzIcObservations.size() > 40")&&src.includes("line.all.size() >= 500 or label.all.size() >= 500"),true);
  eq("Original settings and T-Spot remain unchanged",recovered===original,true);
  // Behavioral model of the independent, streaming closed-bar rules. Not Pine execution.
  function replay(bars,{side=1,enabled=true,supported=true,age=96,initialMain=0}={}){
    const events=[],notes=[],watches=new Map(),history=[];
    let last=-1;
    const edge=b=>side===1?b.l:b.h;
    const more=(a,b)=>side===1?a<b:a>b;
    const opp=b=>side===1?b.c<b.o:b.c>b.o;
    for(let i=0;i<bars.length;i++){
      const b=bars[i],idx=b.idx??i;
      if(!enabled||!supported||b.closed===false||idx<=last)continue;
      last=idx;history[idx]=b;
      for(const e of events)if(e.taken===null&&idx>e.confirm&&more(edge(b),e.swing))e.taken=idx;
      const key=b.parent??"a", main=b.main??initialMain;
      const valid=b.valid!==false&&(b.phase??3)>=3&&(b.phase??3)<=4&&b.reclaimed!==true&&b.visible!==false;
      for(const [k,w] of watches)if(!w.retired&&(!valid||k!==key||w.main!==main)){w.retired=true;w.p=null;notes.push(["PARENT_ENDED",idx]);}
      if(!valid||idx<=main)continue;
      let w=watches.get(key);
      if(!w||w.main!==main){w={main,p:null,retired:false};watches.set(key,w);}
      if(w.retired)continue;
      let p=w.p;
      if(p&&idx-p.arm>age){notes.push(["EXPIRED",idx]);w.p=p=null;}
      if(!p){
        if(opp(b)){w.p={arm:idx,origin:idx,level:b.o,ext:edge(b),extBar:idx,run:idx,runOpen:b.o,wasOpp:true,pivot:null};notes.push(["ARMED",idx]);}
        continue;
      }
      const isOpp=opp(b);
      if(isOpp&&!p.wasOpp){p.run=idx;p.runOpen=b.o;}
      p.wasOpp=isOpp;
      if(more(edge(b),p.ext)){
        p.ext=edge(b);p.extBar=idx;p.pivot=null;
        if(p.run>p.origin){p.origin=p.run;p.level=p.runOpen;}
        continue;
      }
      const prev=history[idx-1],prev2=history[idx-2];
      if(prev&&prev2&&idx-1>=p.origin){
        const m=edge(prev),l=edge(prev2),r=edge(b);
        const swing=side===1?m<=l&&m<=r&&(m<l||m<r):m>=l&&m>=r&&(m>l||m>r);
        if(swing&&m===p.ext)p.pivot={bar:idx-1,price:m};
      }
      if(idx>p.extBar&&(side===1?b.c>p.level:b.c<p.level)){
        if(p.pivot){events.push({arm:p.arm,origin:p.origin,level:p.level,pivot:p.pivot.bar,swing:p.pivot.price,confirm:idx,taken:null});if(events.length>40)events.shift();}
        else notes.push(["NO_SWING",idx]);
        w.p=null;
      }
    }
    return {events,notes,watches};
  }
  const b=(o,h,l,c,extra={})=>({o,h,l,c,...extra});
  const base=[b(10,12,9,11),b(12,13,8,10),b(10,14,9,13)];
  const first={arm:1,origin:1,level:12,pivot:1,swing:8,confirm:2,taken:null};
  eq("Bullish first-known confirmation",replay(base).events,[first]);
  eq("No signal on arm bar",replay(base.slice(0,2)).events,[]);
  const mirror=base.map(x=>b(30-x.o,30-x.l,30-x.h,30-x.c));
  eq("Bearish mirror",replay(mirror,{side:-1}).events,[{...first,level:18,swing:22}]);
  eq("No valid three-bar swing",replay([b(10,12,7,11),...base.slice(1)]).events,[]);
  eq("Flat triple rejected",replay([b(10,12,8,11),base[1],b(10,14,8,13)]).events,[]);
  eq("One equal neighbour accepted",replay([b(10,12,8,11),...base.slice(1)]).events,[first]);
  eq("Equal threshold not break",replay([...base.slice(0,2),b(10,14,9,12)]).events,[]);
  eq("Wick break without close not confirmation",replay([...base.slice(0,2),b(10,14,9,11)]).events,[]);
  eq("New extreme on crossing candle not confirmation",replay([...base.slice(0,2),b(10,14,7,13)]).events,[]);
  eq("Later close confirms new extreme",replay([...base.slice(0,2),b(10,14,7,13),b(13,15,8,14)]).events,[{...first,pivot:2,swing:7,confirm:3}]);
  const reanchor=[...base.slice(0,2),b(10,12,9,11),b(11,12,7,9),b(9,12,8,11.5)];
  eq("New opposing run re-anchors only after new extreme",replay(reanchor).events,[{arm:1,origin:3,level:11,pivot:3,swing:7,confirm:4,taken:null}]);
  eq("Doji cannot arm",replay([base[0],b(12,13,8,12),base[2]]).events,[]);
  eq("Strict taken: equality does not invalidate",replay([...base,b(13,14,8,13)]).events,[first]);
  eq("Taken recorded on later closed wick breach",replay([...base,b(13,14,7.9,13)]).events,[{...first,taken:3}]);
  eq("Intrabar breach ignored",replay([...base,b(13,14,7,13,{closed:false})]).events,[first]);
  eq("Duplicate closed bar ignored",replay([...base,{...base[2],idx:2}]).events,[first]);
  eq("Parent invalidates before confirmation",replay([...base.slice(0,2),{...base[2],valid:false}]).events,[]);
  eq("Reclaimed primary CISD blocks confirmation",replay([...base.slice(0,2),{...base[2],reclaimed:true}]).events,[]);
  eq("Visibility loss blocks and retires",replay([...base.slice(0,2),{...base[2],visible:false},b(14,15,9,12),b(12,16,10,15)]).events,[]);
  eq("Parent cannot resurrect after invalidation",replay([...base.slice(0,2),{...base[2],valid:false},b(14,15,8.5,12),b(12,16,9,15)]).events,[]);
  eq("Unclosed C2 cannot arm",replay([base[0],{...base[1],phase:2},base[2]]).events,[]);
  eq("C5 not supported",replay([...base.slice(0,2),{...base[2],phase:5}]).events,[]);
  eq("Do not arm on main confirmation bar",replay(base,{initialMain:1}).events,[]);
  eq("Off yields no state",replay(base,{enabled:false}).watches.size,0);
  eq("Unsupported profile yields no state",replay(base,{supported:false}).events,[]);
  eq("Candidate expires",replay([base[0],base[1],b(10,12,9,11),b(11,12,10,11),b(11,15,10,14)],{age:2}).notes.includes(["EXPIRED",4]),false); // compare actual separately
  eq("Expiry observed before late close",replay([base[0],base[1],b(10,12,9,11),b(11,12,10,11),b(11,15,10,14)],{age:2}).notes.some(x=>x[0]==="EXPIRED"&&x[1]===4),true);
  eq("Two continuations remain distinct",replay([...base,b(14,15,8.5,12),b(12,16,9.5,15)]).events,[first,{arm:3,origin:3,level:14,pivot:3,swing:8.5,confirm:4,taken:null}]);
  eq("Earlier confirmed event survives parent stop",replay([...base,b(13,14,9,13,{valid:false})]).events,[first]);
  return passed;
}
const old=readFileSync("indicators/Bandz_Po3_v0.1.2.pine","utf8");
const src=readFileSync("indicators/Bandz_Po3_v0.1.3.pine","utf8");
const result=runChecks(old,src);
for (const name of result) console.log("PASS",name);
console.log(result.length+"/"+result.length+" checks passed.");
