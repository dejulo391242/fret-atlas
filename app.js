'use strict';
const T=Theory,$=id=>document.getElementById(id);
const state={tuning:'dadfac',root:2,family:'Triads',flats:false,view:'library',frets:[0,0,0,0,0,0],scaleRoot:'all',scaleKey:null};
const positions={};
try{const saved=JSON.parse(localStorage.getItem('fret-atlas')||'null');if(saved)loadState(saved);}catch{}
try{if(location.hash.length>1)loadState(JSON.parse(decodeURIComponent(location.hash.slice(1))));}catch{}
function loadState(s){
  if(T.TUNINGS[s.tuning])state.tuning=s.tuning;
  if(Number.isInteger(s.root)&&s.root>=0&&s.root<12)state.root=s.root;
  if(['All chords',...T.CHORDS.map(c=>c.group)].includes(s.family))state.family=s.family;
  if(typeof s.flats==='boolean')state.flats=s.flats;
  if(['library','finder'].includes(s.view))state.view=s.view;
  if(Array.isArray(s.frets)&&s.frets.length===6&&s.frets.every(f=>f===null||Number.isInteger(f)&&f>=0&&f<=24))state.frets=s.frets;
}
const tuning=()=>T.TUNINGS[state.tuning].notes;
const note=n=>T.name(n,state.flats);
const chordName=(root,c,bass=root)=>note(root)+c.suffix+(bass!==root?'/'+note(bass):'');
function persist(){try{localStorage.setItem('fret-atlas',JSON.stringify(state));}catch{}}
function diagram(frets,root,label){
  const pressed=frets.filter(f=>f>0),min=pressed.length?Math.min(...pressed):1,max=Math.max(1,...pressed),start=max<=5?1:min,rows=Math.max(5,max-start+1),height=92+rows*30;
  const ns=T.notesFor(tuning(),frets);
  let svg=`<svg class="diagram" viewBox="0 0 230 ${height}" role="img" aria-label="${label}: ${frets.map(f=>f===null?'muted':f).join(', ')}; thickest to thinnest"><text x="12" y="70" fill="#b0bcb3" font-size="12">${start}</text>`;
  for(let j=0;j<=rows;j++)svg+=`<line x1="40" y1="${50+j*30}" x2="200" y2="${50+j*30}" stroke="${j===0&&start===1?'#b0bcb3':'#4a5a52'}" stroke-width="${j===0&&start===1?4:1}"/>`;
  for(let i=0;i<6;i++){
    const x=40+i*32,f=frets[i],pc=ns.find(n=>n.string===i)?.pc,isRoot=pc===root;
    svg+=`<line x1="${x}" y1="50" x2="${x}" y2="${50+rows*30}" stroke="#67766d" stroke-width="${1.6-i*.15}"/><text x="${x}" y="${75+rows*30}" fill="#b0bcb3" text-anchor="middle" font-size="13">${note(tuning()[i])}</text>`;
    if(f===null||f===0)svg+=`<text x="${x}" y="32" text-anchor="middle" font-size="21" fill="${isRoot?'#c5ee9b':'#b0bcb3'}">${f===null?'×':'○'}</text>`;
    else {const y=50+(f-start+.5)*30;svg+=`<circle cx="${x}" cy="${y}" r="12" fill="${isRoot?'#c5ee9b':'#d0c4f3'}"/><text x="${x}" y="${y+4}" text-anchor="middle" fill="#162014" font-size="12" font-weight="650">${f}</text>`;}
  }
  return svg+'</svg>';
}
function header(){
  $('tuning').value=state.tuning;$('spelling').value=state.flats?'flat':'sharp';
  $('tuning-notes').innerHTML=tuning().map(n=>`<span>${note(n)}</span>`).join('');
  for(const v of ['library','finder']){$(`tab-${v}`).classList.toggle('active',state.view===v);$(`tab-${v}`).setAttribute('aria-pressed',state.view===v);$(`${v}-view`).hidden=state.view!==v;}
}
function render(){header();if(state.view==='library')renderLibrary();else renderFinder();persist();}
function renderLibrary(){
  $('family').value=state.family;
  $('roots').innerHTML=Array.from({length:12},(_,i)=>`<button data-root="${i}" class="${state.root===i?'active':''}" aria-pressed="${state.root===i}">${note(i)}</button>`).join('');
  const chords=T.CHORDS.filter(c=>state.family==='All chords'||c.group===state.family);
  $('library-heading').textContent=note(state.root)+' · '+state.family.toLowerCase();
  $('library-count').textContent=chords.length+' chord types · '+T.TUNINGS[state.tuning].label;
  $('cards').innerHTML=chords.map(c=>{
    const vs=T.voicings(tuning(),state.root,c.id),index=(positions[c.id]||0)%Math.max(1,vs.length),v=vs[index];
    if(!v)return `<article class="card"><h3 class="chord-name">${chordName(state.root,c)}</h3><p class="empty">No shape found within the current reach and finger limits.</p></article>`;
    const pcs=T.unique(T.notesFor(tuning(),v.frets).map(n=>n.pc));
    return `<article class="card"><div class="card-head"><div><h3 class="chord-name">${chordName(state.root,c)}</h3><p class="chord-quality">${c.label}</p></div>${v.frets.includes(0)?'<span class="badge">OPEN</span>':''}</div>${diagram(v.frets,state.root,chordName(state.root,c))}<div class="notes-line">${pcs.map(note).join(' · ')}</div><p class="voicing-meta">${v.missing.length?'Omits '+v.missing.map(note).join(', '):v.bass!==state.root?'Bass: '+note(v.bass)+' · inversion':'All chord tones'}</p><div class="card-actions"><div class="stepper"><button data-step="-1" data-id="${c.id}" aria-label="Previous ${chordName(state.root,c)} shape">‹</button><span>${index+1}/${vs.length}</span><button data-step="1" data-id="${c.id}" aria-label="Next ${chordName(state.root,c)} shape">›</button></div><button class="inspect" data-inspect="${c.id}">Explore</button></div></article>`;
  }).join('');
}
function renderFinder(){
  const notes=T.notesFor(tuning(),state.frets),pcs=T.unique(notes.map(n=>n.pc)),matches=T.identify(tuning(),state.frets),best=matches[0];
  $('finder-diagram').innerHTML=diagram(state.frets,best?.root,'Your shape');
  $('string-inputs').innerHTML=state.frets.map((f,i)=>`<label><span>String ${6-i}</span><strong>${note(tuning()[i])}</strong><select data-string="${i}" aria-label="String ${6-i}, ${note(tuning()[i])}, fret"><option value="x" ${f===null?'selected':''}>×</option>${Array.from({length:25},(_,n)=>`<option value="${n}" ${f===n?'selected':''}>${n}</option>`).join('')}</select></label>`).join('');
  $('played-notes').innerHTML=pcs.length?`<div class="note-tags">${pcs.map(n=>`<span class="note-tag">${note(n)}</span>`).join('')}</div><p class="small muted">${notes.length} strings · ${pcs.length} distinct notes · lowest note ${note(Math.min(...notes.map(n=>n.midi)))}</p>`:'<p class="empty">Every string is muted. Open a string or choose a fret to begin.</p>';
  $('play').disabled=!notes.length;
  $('matches').innerHTML=pcs.length<2?`<p class="empty">${pcs.length?'Add another distinct note to look for a chord.':'Your chord matches will appear here.'}</p>`:!matches.length?'<p class="empty">No exact or supported omitted-note match in this chord dictionary. Your shape is still valid; use its notes and scale matches to explore it.</p>':`<h3>${matches.some(m=>m.exact)?'Chord matches':'Possible names with omitted tones'}</h3><p class="small muted">${matches.length>1?'Several names fit. Bass-root matches are listed first within each match type.':'One match in this dictionary.'}</p><div class="result-scroll">${matches.map((m,i)=>`<article class="match ${i===0?'best':''}"><div class="match-head"><span class="badge">${m.exact?'EXACT NOTES':'OMITTED TONES'}</span><span class="small muted">${m.bass===m.root?'Root in bass':'Slash chord'}</span></div><h3 class="chord-name">${chordName(m.root,m.chord,m.bass)}</h3><p class="small muted">${note(m.root)} ${m.chord.label.toLowerCase()}${m.bass!==m.root?' · '+note(m.bass)+' in the bass':''}${m.missing.length?' · missing '+m.missing.map(note).join(', '):''}</p></article>`).join('')}</div>`;
  renderScales(pcs,best?.root);
}
function renderScales(pcs,preferredRoot){
  const all=T.scaleMatches(pcs,preferredRoot);
  $('scale-count').textContent=all.length+' matching scales';
  if(!pcs.length){$('scale-content').innerHTML='<p class="empty">Play some notes to see scale options.</p>';return;}
  if(!all.length){$('scale-content').innerHTML='<p class="empty">None of the included scales contains every played note. Try changing a note, or explore the shape as a chromatic sound.</p>';return;}
  const availableRoots=T.unique(all.map(s=>s.root));
  if(state.scaleRoot!=='all'&&!availableRoots.includes(Number(state.scaleRoot)))state.scaleRoot='all';
  const matches=all.filter(s=>state.scaleRoot==='all'||s.root===Number(state.scaleRoot));
  const selected=matches.find(s=>`${s.root}-${s.id}`===state.scaleKey)||matches[0];state.scaleKey=`${selected.root}-${selected.id}`;
  $('scale-content').innerHTML=`<div class="scale-controls"><label>Scale root<select id="scale-root"><option value="all">Any root</option>${availableRoots.map(r=>`<option value="${r}" ${String(r)===state.scaleRoot?'selected':''}>${note(r)}</option>`).join('')}</select></label><label class="scale-select">Choose a scale<select id="scale-choice">${matches.map(s=>`<option value="${s.root}-${s.id}" ${s===selected?'selected':''}>${note(s.root)} ${s.label}</option>`).join('')}</select></label></div><p class="scale-notes">${selected.intervals.map(i=>note(selected.root+i)).join(' · ')}</p><div class="legend"><span><i class="root-dot"></i>Scale root</span><span>Violet = other scale notes</span><span>Thinnest string at top</span></div><div class="board-wrap"><div class="board">${board(selected)}</div></div><p class="small muted">Frets 0–12 · 0 is an open string. Scale matches use pitch classes, so octave placement doesn’t affect the list.</p>`;
}
function board(scale){
  let html='<div></div>'+Array.from({length:13},(_,i)=>`<div class="fret-label">${i}</div>`).join('');
  for(let i=5;i>=0;i--){html+=`<div class="string-label">${note(tuning()[i])}</div>`;for(let f=0;f<=12;f++){const pc=T.mod(tuning()[i]+f),on=scale.tones.includes(pc);html+=`<div class="cell ${on?'on':''} ${pc===scale.root?'tonic':''}" aria-label="String ${6-i}, fret ${f}${on?', '+note(pc):''}">${on?`<span>${note(pc)}</span>`:''}</div>`;}}
  return html;
}
$('tuning').addEventListener('change',e=>{state.tuning=e.target.value;state.scaleKey=null;render();});
$('spelling').addEventListener('change',e=>{state.flats=e.target.value==='flat';render();});
for(const v of ['library','finder'])$(`tab-${v}`).addEventListener('click',()=>{state.view=v;render();});
$('roots').addEventListener('click',e=>{const b=e.target.closest('[data-root]');if(b){state.root=Number(b.dataset.root);renderLibrary();persist();}});
$('family').addEventListener('change',e=>{state.family=e.target.value;renderLibrary();persist();});
$('cards').addEventListener('click',e=>{
  const step=e.target.closest('[data-step]'),inspect=e.target.closest('[data-inspect]');
  if(step){const id=step.dataset.id,count=T.voicings(tuning(),state.root,id).length;positions[id]=((positions[id]||0)+Number(step.dataset.step)+count)%count;renderLibrary();}
  if(inspect){const id=inspect.dataset.inspect,vs=T.voicings(tuning(),state.root,id);state.frets=[...vs[(positions[id]||0)%vs.length].frets];state.view='finder';state.scaleRoot='all';state.scaleKey=null;render();$('tab-finder').focus();}
});
$('string-inputs').addEventListener('change',e=>{if(e.target.matches('[data-string]')){const i=Number(e.target.dataset.string);state.frets[i]=e.target.value==='x'?null:Number(e.target.value);state.scaleKey=null;renderFinder();persist();document.querySelector(`[data-string="${i}"]`).focus();}});
$('open-all').addEventListener('click',()=>{state.frets=Array(6).fill(0);state.scaleKey=null;renderFinder();persist();});
$('mute-all').addEventListener('click',()=>{state.frets=Array(6).fill(null);renderFinder();persist();});
$('scale-content').addEventListener('change',e=>{if(e.target.id==='scale-root')state.scaleRoot=e.target.value;else if(e.target.id==='scale-choice')state.scaleKey=e.target.value;else return;const focus=e.target.id;renderFinder();$(focus)?.focus();});
let audioContext;
$('play').addEventListener('click',async()=>{
  try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('unsupported');audioContext ||= new AC();await audioContext.resume();const ns=T.notesFor(tuning(),state.frets),start=audioContext.currentTime+.03;
    ns.forEach((n,i)=>{const o=audioContext.createOscillator(),g=audioContext.createGain(),time=start+i*.075;o.type='triangle';o.frequency.value=440*Math.pow(2,(n.midi-69)/12);g.gain.setValueAtTime(0,time);g.gain.linearRampToValueAtTime(.11/Math.sqrt(ns.length),time+.01);g.gain.exponentialRampToValueAtTime(.0001,time+1.8);o.connect(g);g.connect(audioContext.destination);o.start(time);o.stop(time+1.9);o.onended=()=>{o.disconnect();g.disconnect();};});$('status').textContent='Synthesized pitch preview';
  }catch{$('status').textContent='Audio is unavailable in this browser. Your notes and diagrams still work.';}
});
$('share').addEventListener('click',async()=>{
  const hash=encodeURIComponent(JSON.stringify({tuning:state.tuning,frets:state.frets,flats:state.flats,view:'finder'}));
  try{history.replaceState(null,'','#'+hash);await navigator.clipboard.writeText(location.href);$('status').textContent='Link copied with this tuning and shape.';}catch{$('status').textContent=location.protocol==='file:'?'Open the hosted page to share a public link.':'The address bar now contains your shape. Copy its URL to share.';}
});
render();
