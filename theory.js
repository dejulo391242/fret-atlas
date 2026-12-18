/* Fret Atlas: pitch-class math, independent of the interface. */
(function (root) {
  'use strict';
  const mod = n => ((n % 12) + 12) % 12;
  const SHARP = ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
  const FLAT = ['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
  const name = (pc, flats = false) => (flats ? FLAT : SHARP)[mod(pc)];
  const TUNINGS = {
    dadfac: { label: 'DADFAC', notes: [38,45,50,53,57,60] },
    standard: { label: 'Standard', notes: [40,45,50,55,59,64] }
  };
  // Intervals above the root, reduced to pitch classes for set comparisons.
  const CHORDS = [
    ['major','Major','',[0,4,7],'Triads'], ['minor','Minor','m',[0,3,7],'Triads'],
    ['dim','Diminished','dim',[0,3,6],'Triads'], ['aug','Augmented','aug',[0,4,8],'Triads'],
    ['sus2','Suspended 2','sus2',[0,2,7],'Suspended'], ['sus4','Suspended 4','sus4',[0,5,7],'Suspended'],
    ['5','Power chord','5',[0,7],'Suspended'],
    ['7','Dominant 7','7',[0,4,7,10],'Sevenths'], ['maj7','Major 7','maj7',[0,4,7,11],'Sevenths'],
    ['m7','Minor 7','m7',[0,3,7,10],'Sevenths'], ['mmaj7','Minor major 7','m(maj7)',[0,3,7,11],'Sevenths'],
    ['dim7','Diminished 7','dim7',[0,3,6,9],'Sevenths'], ['m7b5','Half diminished','m7♭5',[0,3,6,10],'Sevenths'],
    ['7sus4','Dominant 7 sus4','7sus4',[0,5,7,10],'Sevenths'],
    ['6','Major 6','6',[0,4,7,9],'Added tones'], ['m6','Minor 6','m6',[0,3,7,9],'Added tones'],
    ['add9','Add 9','add9',[0,2,4,7],'Added tones'], ['madd9','Minor add 9','m(add9)',[0,2,3,7],'Added tones'],
    ['69','Six nine','6/9',[0,2,4,7,9],'Added tones'],
    ['9','Dominant 9','9',[0,2,4,7,10],'Extensions'], ['maj9','Major 9','maj9',[0,2,4,7,11],'Extensions'],
    ['m9','Minor 9','m9',[0,2,3,7,10],'Extensions'],
    ['11','Dominant 11','11',[0,2,4,5,7,10],'Extensions'], ['m11','Minor 11','m11',[0,2,3,5,7,10],'Extensions'],
    ['13','Dominant 13','13',[0,2,4,5,7,9,10],'Extensions'],
    ['7b9','Dominant 7 flat 9','7♭9',[0,1,4,7,10],'Altered'],
    ['7s9','Dominant 7 sharp 9','7♯9',[0,3,4,7,10],'Altered'],
    ['7b5','Dominant 7 flat 5','7♭5',[0,4,6,10],'Altered'],
    ['7s5','Dominant 7 sharp 5','7♯5',[0,4,8,10],'Altered']
  ].map(([id,label,suffix,intervals,group])=>({id,label,suffix,intervals,group}));
  const SCALES = [
    ['Major / Ionian',[0,2,4,5,7,9,11]], ['Natural minor / Aeolian',[0,2,3,5,7,8,10]],
    ['Dorian',[0,2,3,5,7,9,10]], ['Phrygian',[0,1,3,5,7,8,10]],
    ['Lydian',[0,2,4,6,7,9,11]], ['Mixolydian',[0,2,4,5,7,9,10]],
    ['Locrian',[0,1,3,5,6,8,10]], ['Harmonic minor',[0,2,3,5,7,8,11]],
    ['Melodic minor (ascending)',[0,2,3,5,7,9,11]],
    ['Major pentatonic',[0,2,4,7,9]], ['Minor pentatonic',[0,3,5,7,10]],
    ['Blues',[0,3,5,6,7,10]], ['Whole tone',[0,2,4,6,8,10]],
    ['Diminished (half–whole)',[0,1,3,4,6,7,9,10]],
    ['Diminished (whole–half)',[0,2,3,5,6,8,9,11]],
    ['Phrygian dominant',[0,1,4,5,7,8,10]], ['Lydian dominant',[0,2,4,6,7,9,10]],
    ['Altered',[0,1,3,4,6,8,10]]
  ].map(([label,intervals],id)=>({id,label,intervals}));
  const unique = values => [...new Set(values)].sort((a,b)=>a-b);
  const chord = id => CHORDS.find(c=>c.id===id);
  const tones = (root, intervals) => unique(intervals.map(n=>mod(root+n)));
  function notesFor(tuning, frets) {
    return frets.flatMap((f,i)=> f === null ? [] : [{string:i, fret:f, midi:tuning[i]+f, pc:mod(tuning[i]+f)}]);
  }
  function identify(tuning, frets) {
    const notes = notesFor(tuning, frets), pcs=unique(notes.map(n=>n.pc));
    if (pcs.length < 2) return [];
    const bass=mod(Math.min(...notes.map(n=>n.midi))), results=[];
    for(let root=0;root<12;root++) for(const c of CHORDS) {
      const target=tones(root,c.intervals);
      if(!pcs.every(p=>target.includes(p))) continue;
      const missing=target.filter(p=>!pcs.includes(p));
      const missingIntervals=missing.map(p=>mod(p-root));
      // Never infer absent roots/thirds/sevenths. Only conventional optional tones.
      const permitted=c.id==='13' ? [2,5,7] : c.intervals.length>=4 ? [7] : [];
      if(missing.length && (!permitted.length || !missingIntervals.every(p=>permitted.includes(p)))) continue;
      results.push({root,chord:c,bass,missing,exact:missing.length===0,
        score:missing.length*100 + (root===bass?0:10)+c.intervals.length/10});
    }
    return results.sort((a,b)=>a.score-b.score);
  }
  function scaleMatches(pcs, preferredRoot) {
    if(!pcs.length) return [];
    const out=[];
    for(let root=0;root<12;root++) for(const s of SCALES) {
      const target=tones(root,s.intervals);
      if(pcs.every(p=>target.includes(p))) out.push({...s,root,tones:target});
    }
    return out.sort((a,b)=>(a.root===preferredRoot?0:1)-(b.root===preferredRoot?0:1)||a.id-b.id||a.root-b.root);
  }
  // Conservative estimate: individual fingers, or one lowest-fret barre plus fingers above it.
  function fingerCount(frets) {
    const pressed=frets.flatMap((f,i)=>f>0?[i]:[]);
    let best=pressed.length;
    if(!best) return 0;
    const base=Math.min(...pressed.map(i=>frets[i]));
    for(let a=0;a<6;a++) for(let b=a+1;b<6;b++) {
      if(frets[a]!==base || frets[b]!==base) continue;
      if(frets.slice(a,b+1).some(f=>f===null || f<base)) continue;
      const covered=pressed.filter(i=>i>=a && i<=b && frets[i]===base).length;
      best=Math.min(best,pressed.length-covered+1);
    }
    return best;
  }
  const cache=new Map();
  function voicings(tuning, root, id, limit=8) {
    const key=[...tuning,root,id].join(',');
    if(cache.has(key)) return cache.get(key).slice(0,limit);
    const c=chord(id), target=tones(root,c.intervals);
    // A 13th has seven pitch classes; guitar voicings omit fifth, ninth, and/or eleventh.
    const optional=c.id==='13'?[2,5,7]:c.intervals.length>=5?[7]:[];
    const required=tones(root,c.intervals.filter(i=>!optional.includes(i)));
    const found=new Map();
    for(let start=1;start<=12;start++) {
      const choices=tuning.map(n=>[null,0,start,start+1,start+2,start+3].filter((f,i,a)=>a.indexOf(f)===i && (f===null||target.includes(mod(n+f)))));
      const visit=(frets)=>{
        if(frets.length<6) { for(const f of choices[frets.length]) visit([...frets,f]); return; }
        const active=frets.filter(f=>f!==null).length;
        if(active<Math.max(2,required.length)||fingerCount(frets)>4) return;
        const ns=notesFor(tuning,frets), pcs=unique(ns.map(n=>n.pc));
        if(!required.every(p=>pcs.includes(p))) return;
        const missing=target.filter(p=>!pcs.includes(p));
        const pressed=frets.filter(f=>f>0), max=Math.max(0,...pressed), min=pressed.length?Math.min(...pressed):0;
        const bass=mod(Math.min(...ns.map(n=>n.midi)));
        const first=frets.findIndex(f=>f!==null), last=frets.findLastIndex(f=>f!==null);
        const innerMutes=frets.slice(first,last+1).filter(f=>f===null).length;
        const score=missing.length*70+innerMutes*18+(bass===root?0:7)+max*1.4+(max-min)*1.5+fingerCount(frets)*2+(6-active)*2-frets.filter(f=>f===0).length;
        const item={frets,missing,bass,score,fingers:fingerCount(frets)};
        found.set(frets.map(f=>f===null?'x':f).join('-'),item);
      };
      visit([]);
    }
    const sorted=[...found.values()].sort((a,b)=>a.score-b.score);
    cache.set(key,sorted.slice(0,60));
    return sorted.slice(0,limit);
  }
  const api={mod,name,SHARP,FLAT,TUNINGS,CHORDS,SCALES,unique,chord,tones,notesFor,identify,scaleMatches,fingerCount,voicings};
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  else root.Theory=api;
})(typeof globalThis!=='undefined'?globalThis:this);
