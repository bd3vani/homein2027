// Build-time: run cashflow.js once in Node with default assumptions and print {key: best} as JSON.
// The page uses these results until someone changes an assumption, then recomputes in the browser.
const fs=require("fs");
const code=fs.readFileSync(process.argv[2],"utf8");
const el=()=>new Proxy(function(){},{get:(t,k)=>{ if(k===Symbol.toPrimitive) return ()=>""; if(k==="querySelectorAll") return ()=>[]; if(k==="closest"||k==="querySelector") return ()=>null; return el(); },set:()=>true,apply:()=>el()});
global.window=global;
global.document={querySelector:()=>el(),querySelectorAll:()=>[],createElement:()=>el(),addEventListener:()=>{},body:el()};
global.localStorage={getItem:()=>null,setItem:()=>{}};
(0,eval)(code);
const keys=JSON.parse(code.match(/const CF=(\[[\s\S]*?\]);\n/)[1]).map(x=>x.key);
const out={};
for(const k of keys){ const b=window.__cfBest(k); if(b) out[k]=b; }
process.stdout.write(JSON.stringify(out));
