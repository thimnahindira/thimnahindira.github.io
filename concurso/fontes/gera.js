// Gera ../conteudo/07-aulas.js a partir dos .md desta pasta: node gera.js
const fs=require('fs'),P=__dirname+'/';
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const inl=s=>s.split(/(`[^`]+`)/).map(p=>p[0]==='`'&&p.length>2?`<code>${esc(p.slice(1,-1))}</code>`:esc(p).replace(/\*\*\*(.+?)\*\*\*/g,'<b><i>$1</i></b>').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*([^*\s][^*]*?)\*/g,'<i>$1</i>')).join('');
const cel=l=>l.trim().replace(/^\||\|$/g,'').split('|').map(c=>inl(c.trim()));
const A={};
for(const f of fs.readdirSync(P).filter(x=>x.endsWith('.md')).sort()) for(const b of fs.readFileSync(P+f,'utf8').split(/^@@ /m).slice(1)){
  const L=b.split('\n'), id=L.shift().trim(), h=[], links=[]; let i=0;
  while(i<L.length){ let l=L[i], m;
    if(!l.trim()){ i++; continue; }
    if(l==='```'){ const c=[]; while(L[++i]!=='```'){ if(i>=L.length) throw id+' ```'; c.push(L[i]); } i++; h.push(`<pre>${esc(c.join('\n'))}</pre>`); continue; }
    if(m=l.match(/^> \[(.+)\]\((https:\S+)\) (\d+)$/)){ links.push([m[1],m[2],+m[3]]); i++; continue; }
    if(l.startsWith('> ')){ h.push(`<blockquote>${inl(l.slice(2))}</blockquote>`); i++; continue; }
    if(l.startsWith('## ')){ h.push(`<h2>${inl(l.slice(3))}</h2>`); i++; continue; }
    if(l.startsWith('? ')){ if(!L[i+1].startsWith('= ')) throw id+' sem resposta'; h.push(`<details class="tente"><summary><b>Tente antes de abrir</b>${inl(l.slice(2))}</summary><p>${inl(L[i+1].slice(2))}</p></details>`); i+=2; continue; }
    if(l[0]==='|'){ const r=[]; while(L[i]&&L[i][0]==='|') r.push(cel(L[i++])); if(new Set(r.map(x=>x.length)).size>1) throw id+' tabela '+JSON.stringify(r.map(x=>x.length)); h.push(`<div class="rola"><table><tr>${r[0].map(c=>`<th>${c}</th>`).join('')}</tr>${r.slice(1).map(x=>`<tr>${x.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`); continue; }
    if(/^- /.test(l)){ const r=[]; while(/^- /.test(L[i]||'')) r.push(`<li>${inl(L[i++].slice(2))}</li>`); h.push(`<ul>${r.join('')}</ul>`); continue; }
    if(/^\d+\. /.test(l)){ const r=[]; while(/^\d+\. /.test(L[i]||'')) r.push(`<li>${inl(L[i++].replace(/^\d+\. /,''))}</li>`); h.push(`<ol>${r.join('')}</ol>`); continue; }
    h.push(`<p>${inl(l)}</p>`); i++; }
  if(!links.length) throw id+' sem link'; A[id]={h:h.join(''),links};
}
const out='/* Gerado por fontes/gera.js. Edite os .md, não este arquivo. */\nconst AULAS='+JSON.stringify(A)+';\n';
fs.writeFileSync(P+'../conteudo/07-aulas.js',out);
const w=k=>A[k].h.replace(/<[^>]+>/g,' ').split(/\s+/).length; const ks=Object.keys(A); console.log(ks.length,'aulas;',ks.reduce((a,k)=>a+w(k),0),'palavras; mín',Math.min(...ks.map(w)),'; asteriscos soltos:',ks.filter(k=>/\*/.test(A[k].h.replace(/<(code|pre)>.*?<\/\1>/gs,''))).join());
