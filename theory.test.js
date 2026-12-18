const {test}=require('node:test');
const assert=require('node:assert/strict');
const T=require('./theory');
test('DADFAC all open is Dm7 and F6/D',()=>{
 const matches=T.identify(T.TUNINGS.dadfac.notes,[0,0,0,0,0,0]);
 assert.deepEqual(matches.map(m=>[m.root,m.chord.id,m.bass,m.exact]),[[2,'m7',2,true],[5,'6',2,true]]);
});
test('familiar standard shapes and inversion',()=>{
 for(const [frets,root,id,bass] of [[[null,3,2,0,1,0],0,'major',0],[[0,2,2,0,0,0],4,'minor',4],[[null,null,0,2,1,2],2,'7',2],[[0,3,2,0,1,0],0,'major',4]]){
  assert(T.identify(T.TUNINGS.standard.notes,frets).some(m=>m.root===root&&m.chord.id===id&&m.bass===bass&&m.exact));
 }
});
test('actual lowest pitch, not first played string, determines bass',()=>{
 const frets=[24,3,2,0,1,0];
 const found=T.identify(T.TUNINGS.standard.notes,frets);
 assert(found.some(m=>m.root===0&&m.chord.id==='major'&&m.bass===0));
});
test('same frets mean different chords after retuning',()=>{
 const f=[0,0,0,0,0,0];
 assert.notDeepEqual(T.identify(T.TUNINGS.dadfac.notes,f),T.identify(T.TUNINGS.standard.notes,f));
});
test('empty and single pitch inputs do not invent chords',()=>{
 assert.deepEqual(T.identify(T.TUNINGS.standard.notes,Array(6).fill(null)),[]);
 assert.deepEqual(T.identify(T.TUNINGS.standard.notes,[0,null,null,null,null,0]),[]);
 assert.deepEqual(T.scaleMatches([]),[]);
});
test('every chord template is identified exactly, including symmetrical alternatives',()=>{
 for(let root=0;root<12;root++)for(const c of T.CHORDS.filter(c=>c.intervals.length<=6)){
  const tuning=c.intervals.map(i=>48+root+i);
  assert(T.identify(tuning,tuning.map(()=>0)).some(m=>m.root===root&&m.chord.id===c.id&&m.exact),root+' '+c.id);
 }
});
test('partial matches disclose omitted tones and never infer absent roots',()=>{
 const found=T.identify([48,52,58],[0,0,0]);
 const c7=found.find(m=>m.root===0&&m.chord.id==='7');
 assert(c7&&!c7.exact);assert.deepEqual(c7.missing,[7]);
 assert(!found.some(m=>m.root===2));
});
test('all generated voicings contain only their chord tones, cover required tones and respect limits',()=>{
 let checked=0;
 for(const t of Object.values(T.TUNINGS))for(let root=0;root<12;root++)for(const c of T.CHORDS){
  const voices=T.voicings(t.notes,root,c.id),target=T.tones(root,c.intervals);
  assert(voices.length,`${t.label} ${root} ${c.id} has a shape`);
  for(const v of voices){
   const pcs=T.unique(T.notesFor(t.notes,v.frets).map(n=>n.pc));
   assert(pcs.every(p=>target.includes(p)));
   assert(pcs.includes(root));
   assert.deepEqual(v.missing,target.filter(p=>!pcs.includes(p)));
   assert(T.identify(t.notes,v.frets).some(m=>m.root===root&&m.chord.id===c.id));
   const pressed=v.frets.filter(f=>f>0);
   assert(!pressed.length||Math.max(...pressed)-Math.min(...pressed)<=3);
   assert(v.frets.every(f=>f===null||Number.isInteger(f)&&f>=0&&f<=15));
   assert(T.fingerCount(v.frets)<=4);
   checked++;
  }
 }
 console.log(`Validated ${checked} voicings across 696 tuning/root/type combinations.`);
});
test('scale matching contains all played notes and ranks preferred root first',()=>{
 const matches=T.scaleMatches([2,5,9,0],2);
 assert.equal(matches[0].root,2);
 assert(matches.some(s=>s.root===2&&s.label==='Dorian'));
 assert(matches.some(s=>s.root===2&&s.label==='Natural minor / Aeolian'));
 assert(!matches.some(s=>s.root===2&&s.label==='Major / Ionian'));
 for(const m of matches)assert([2,5,9,0].every(n=>m.tones.includes(n)));
 assert.deepEqual(T.scaleMatches(Array.from({length:12},(_,i)=>i)),[]);
});
