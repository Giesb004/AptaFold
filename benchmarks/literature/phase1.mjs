// Diagnostic only. No refolding and no NUPACK parameters.
// Usage and interpretation in phase1.md. Integer units of 0.01 kcal/mol.
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

function audit(data,ranking,files) {
  function check(ok,msg){ if(!ok) throw Error(msg); }
  check(data.version==="2.8.0" && data.tempC===25 && data.saltM===1 &&
    data.parameters==="Mathews 2004" && data.rows.length===31,"Unexpected dataset");
  const order=["CG","GC","GT","TG","AT","TA"];
  const scale=(g,h)=>Math.trunc(h-(h-g)*((273.15+25)/310.15));
  function model(file){
    function section(name,n){
      const body=file.replace(/\r/g,"").split("# "+name+"\n")[1]?.split("#")[0];
      check(body,"Missing "+name);
      const values=body.replace(/\/\*.*?\*\//gs,"").trim().split(/\s+/).map(Number);
      check(values.length===n && values.every(Number.isInteger),name);
      return values;
    }
    const g=section("stack",49), h=section("stack_enthalpies",49);
    const [u,uh,c,ch,b,bh]=section("ML_params",6);
    return {stack:g.map((v,i)=>scale(v,h[i])),u:scale(u,uh),c:scale(c,ch),b:scale(b,bh)};
  }
  const [old,now]=files.map(model);
  function components(seq,db,m){
    check(seq.length===db.length && /^[().]+$/.test(db),"Bad structure");
    let pos=0,stack=0,ml=0,loops=[];
    function pair(i,j){
      const k=order.indexOf(seq[i]+seq[j]);
      check(k>=0,"Nonstandard pair");
      return k;
    }
    function loop(i){
      const children=[];
      let free=0;
      while(pos<db.length && db[pos]!==")"){
        const start=pos++;
        if(db[start]===".") free++;
        else children.push([start,loop(start)]);
      }
      if(i<0){ check(pos===db.length,"Extra closing pair"); return; }
      check(pos<db.length && pos-i>=4,"Invalid loop");
      const j=pos++, type=pair(i,j);
      if(children.length===1 && !free){
        const [p,q]=children[0];
        stack+=m.stack[7*type+pair(q,p)];
      }
      if(children.length>=2){
        const degree=children.length+1;
        ml+=m.c+degree*m.b+free*m.u;
        loops.push([degree,free]);
      }
      return j;
    }
    loop(-1);
    return {stack,ml,loops};
  }
  const cents=x=>Math.round(x*100);
  return data.rows.map(r=>{
    const ctrl=ranking.find(a=>a.id===r.id).controls;
    const base=r.standard[0];
    check(ctrl.standard.db===base.db && ctrl.standard.mfe===base.e,"MFE disagreement");
    const ref=r.standard.find(s=>s.db===r.db);
    const terms=[old,now].map(m=>{
      const a=components(r.seq,r.db,m), b=components(r.seq,base.db,m);
      return {stack:a.stack-b.stack,ml:a.ml-b.ml,refLoops:a.loops,mfeLoops:b.loops};
    });
    const [a,b]=terms;
    const gap=ref?cents(ref.e)-cents(base.e):null;
    const same=ctrl.Mathews1999.db===base.db;
    return {id:r.id,same,exact99:ctrl.Mathews1999.db===r.db,exact04:r.db===base.db,
      gap,rest:gap===null?null:gap-b.stack-b.ml,
      refLoops:b.refLoops,mfeLoops:b.mfeLoops,stack99:a.stack,stack04:b.stack,ml99:a.ml,ml04:b.ml};
  });
}

function test(a) {
  assert.equal(a.filter(x=>!x.same).length,22);
  assert.equal(a.filter(x=>x.exact04).length,4);
  assert.equal(a.filter(x=>x.exact99).length,5);
  assert.equal(a.filter(x=>x.gap!==null).length,12);
  for (const x of a.filter(x=>x.exact04)) {
    assert.deepEqual([x.gap,x.stack99,x.stack04,x.ml99,x.ml04,x.rest],[0,0,0,0,0,0]);
  }
  const example=a.find(x=>x.id==="E2-5-2GC");
  assert.deepEqual(example.refLoops,[[3,7]]);
  assert.deepEqual(example.mfeLoops,[]);
  // At 25 C, truncate each parameter before multiplying.
  assert.equal(example.ml04,323+3*19+7*19);
  assert.equal(example.ml99,1230-3*57);
  assert.equal(example.gap,15);
}

const hashes = ["a31c75d8c0bd9cc793521d588a9ad5af433d8f27","4bc6cb07f07f510e9158d0e98a3db5c53c1400b2"];
const files = hashes.map((expected,i)=>{
  const raw=readFileSync(process.argv[2+i]);
  const sha=createHash("sha1").update("blob "+raw.length+"\0").update(raw).digest("hex");
  assert.equal(sha,expected,"Use exact upstream Git blobs in order 1999, 2004");
  return raw.toString("utf8");
});
const read = file => JSON.parse(readFileSync(new URL(file,import.meta.url),"utf8"));
const rows=audit(read("results.json"),read("ranking.json"),files);
test(rows);
console.log(JSON.stringify(rows,null,2));
