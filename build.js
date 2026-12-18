const fs=require('node:fs');
let html=fs.readFileSync('index.template.html','utf8');
html=html.replace('/* THEORY */',()=>fs.readFileSync('theory.js','utf8')).replace('/* APP */',()=>fs.readFileSync('app.js','utf8'));
fs.writeFileSync('index.html',html);
console.log('Built self-contained index.html');
