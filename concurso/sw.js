/* Rede primeiro (para receber atualizações), cópia local quando estiver sem internet. */
const C='rumo-bc-3';
const A=['./','index.html','estilo.css','nucleo.js','app.js','manifest.webmanifest','icone.svg','icone-192.png','conteudo/00-base.js','conteudo/01-portugues-ingles.js','conteudo/02-logica-legislacao.js','conteudo/03-bancos-programacao-engenharia.js','conteudo/04-estatistica-visualizacao.js','conteudo/05-ia-governanca-decisao.js','conteudo/06-discursivas-provas.js','conteudo/07-aulas.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('rumo-bc-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin) return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{ if(r.ok){ const k=r.clone(); caches.open(C).then(c=>c.put(e.request,k)); } return r; })
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('index.html'):Response.error()))));
});
