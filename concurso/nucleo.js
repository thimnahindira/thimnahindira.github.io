/* Regras de estudo e armazenamento. Tudo fica só neste navegador (localStorage). */
const CHAVE='rumo-bcb-v1', PROVA='2027-04-11', VESPERA='2027-04-10', RETA='2027-03-15', APROF='2027-02-01';
const META={G:22,E:45}, MINIMO={G:15,E:30}, TOTAL={G:30,E:60};
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
let hojeFixo=null;
const hoje=()=>hojeFixo||iso(new Date());
const dt=s=>{ const [a,m,d]=s.split('-').map(Number); return new Date(a,m-1,d,12); };
const soma=(s,n)=>{ const d=dt(s); d.setDate(d.getDate()+n); return iso(d); };
const dif=(a,b)=>Math.round((dt(b)-dt(a))/864e5);
const dm=s=>s.slice(8)+'/'+s.slice(5,7);
const NOVO=()=>({v:1,cfg:null,diag:{ok:false,r:{}},u:{},q:{},c:{},e:{},dias:{},hist:{},sims:[],disc:[],prova:null,chk:{},pts:0});
let S=NOVO(), semDisco=false;
function valido(o){ return o&&typeof o==='object'&&o.v===1&&['diag','u','q','c','e','dias','hist','chk'].every(k=>o[k]&&typeof o[k]==='object')&&Array.isArray(o.sims)&&Array.isArray(o.disc); }
function carregar(){ try{ const t=localStorage.getItem(CHAVE); if(t){ const o=JSON.parse(t); if(valido(o)) S=Object.assign(NOVO(),o); else localStorage.setItem(CHAVE+'-antigo',t); } }catch(e){ semDisco=true; } }
function salvar(){ try{ localStorage.setItem(CHAVE,JSON.stringify(S)); semDisco=false; }catch(e){ semDisco=true; } }

const MS=Object.values(MATERIAS);
const nivelIni=m=>S.diag.r[m]!=null?S.diag.r[m]:0.35;
const U=id=>S.u[id]||(S.u[id]={p:nivelIni(UNIDADES[id].m),n:0,ult:null,li:0});
const dom=m=>{ const us=MATERIAS[m].unidades; return us.reduce((a,u)=>a+(S.u[u.id]?S.u[u.id].p:nivelIni(m)),0)/us.length; };
const proj=(g,f=dom)=>MS.filter(m=>m.grupo===g).reduce((a,m)=>a+m.peso*f(m.id),0);
const dia=(d=hoje())=>S.dias[d]||(S.dias[d]={q:0,c:0,min:0,pts:0,ok:false,plano:null});

/* Domínio por unidade: média móvel que reage rápido no início e estabiliza depois. */
function atualizar(uid,acerto,dific=2){
  const u=U(uid), k=Math.max(.12,1/(u.n+3.5)); let alvo=acerto;
  if(acerto===1&&dific===1) alvo=.88; if(acerto===0&&dific===3) alvo=.15;
  u.p=Math.min(.97,Math.max(.05,u.p+k*(alvo-u.p))); u.n++; u.ult=hoje();
}
const CAIXAS=[1,3,7,15,30];
const limita=d=>d>VESPERA&&hoje()<=VESPERA?VESPERA:d;
function responder(q,certo,chute){
  const h=hoje(), r=certo?(chute?.35:1):0; atualizar(q.u,r,q.d);
  const D=dia(); D.q++; if(certo) D.c++;
  const g=certo?(chute?4:10):2; D.pts+=g; S.pts+=g;
  if(!q.ger){
    const x=S.q[q.id]||(S.q[q.id]={v:0,a:0,u:null}); x.v++; if(certo) x.a++; x.u=h;
    const e=S.e[q.id];
    if(!certo||chute) S.e[q.id]={b:0,d:limita(soma(h,1))};
    else if(e&&e.d<=h){ e.b++; if(e.b>=3) delete S.e[q.id]; else e.d=limita(soma(h,CAIXAS[e.b])); }
  }
  snapshot();
}
function snapshot(){ const o={}; MS.forEach(m=>o[m.id]=Math.round(dom(m.id)*100)); S.hist[hoje()]=o; }
function cartao(id,nota){ // 0 errei, 1 difícil, 2 lembrei
  const h=hoje(), c=S.c[id]||{b:-1}; c.b=nota===0?0:nota===1?Math.max(0,c.b):Math.min(4,c.b+1);
  c.d=nota===0?h:limita(soma(h,nota===1?1:CAIXAS[c.b])); if(nota===0) c.d=limita(soma(h,1)); S.c[id]=c; const p=nota?3:1; S.pts+=p; dia().pts+=p;
}
const errosHoje=()=>Object.keys(S.e).filter(k=>QUESTOES[k]&&S.e[k].d<=hoje());
function cartoesHoje(n=12,m=null){
  const h=hoje(), ok=c=>!m||c.m===m;
  const dev=Object.keys(S.c).filter(k=>CARTOES[k]&&S.c[k].d<=h&&ok(CARTOES[k])).sort((a,b)=>S.c[a].d<S.c[b].d?-1:1);
  const novos=embaralha(Object.values(CARTOES).filter(c=>!S.c[c.id]&&ok(c))).sort((a,b)=>(U0(b.u)-U0(a.u))||prio(b.u)-prio(a.u)).map(c=>c.id);
  return dev.slice(0,n).concat(novos.slice(0,Math.max(hoje()>=RETA?0:4,n-dev.length))).slice(0,n);
}
const U0=u=>S.u[u]&&S.u[u].li?1:0;
function embaralha(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }

/* Prioridade = peso na prova × quanto falta dominar × tempo sem ver. */
function prio(uid){ const u=UNIDADES[uid], M=MATERIAS[u.m], x=S.u[uid]; const p=x?x.p:nivelIni(u.m), d=x&&x.ult?dif(x.ult,hoje()):null;
  const tempo=d===null?2:Math.min(1.5,.35+d/12); return M.peso/M.unidades.length*(1.05-p)*tempo; }
const prioM=m=>MATERIAS[m].peso*(1-dom(m));
const fracas=()=>MS.slice().sort((a,b)=>prioM(b.id)-prioM(a.id));
function escolher(ids,n,evita=[]){ // menos vistas e mais erradas primeiro
  const s=k=>{ const x=S.q[k]; return x?x.v*1.0+(x.u===hoje()?3:0)-(x.v-x.a)*.6:0; };
  return embaralha(ids.filter(k=>!evita.includes(k))).sort((a,b)=>s(a)-s(b)).slice(0,n);
}
function questoesLicao(uid){
  const l=escolher(UNIDADES[uid].qs,6).map(k=>QUESTOES[k]); if(GERADORES[uid]) l.push(gerar(uid));
  const vistas=Object.keys(S.u).filter(k=>UNIDADES[k]&&k!==uid&&S.u[k].li&&UNIDADES[k].m!==UNIDADES[uid].m);
  if(vistas.length){ const v=vistas.sort((a,b)=>prio(b)-prio(a))[0]; escolher(UNIDADES[v].qs,1).forEach(k=>l.splice(Math.ceil(l.length/2),0,Object.assign({relampago:true},QUESTOES[k]))); }
  return l;
}
function misto(n){ const us=Object.keys(UNIDADES).sort((a,b)=>prio(b)-prio(a)); const r=[],cont={}; 
  for(const lim of [1,2,4]) for(const u of us){ if(r.length>=n) break; const m=UNIDADES[u].m; if((cont[m]||0)>=lim) continue; const k=escolher(UNIDADES[u].qs,1,r.map(x=>x.id))[0]; if(k){ r.push(QUESTOES[k]); cont[m]=(cont[m]||0)+1; } }
  return intercala(r); }
function reforco(m,n=12){ const us=MATERIAS[m].unidades.slice().sort((a,b)=>U(a.id).p-U(b.id).p); const r=[]; let i=0;
  const pool=us.flatMap((u,ix)=>escolher(u.qs,ix<2?5:3)); const l=pool.slice(0,n).map(k=>QUESTOES[k]); us.forEach(u=>{ if(GERADORES[u.id]&&l.length<n+2) l.push(gerar(u.id)); }); return embaralha(l).slice(0,n+2); }
function intercala(l){ const r=[], q=embaralha(l); while(q.length){ let i=q.findIndex(x=>!r.length||x.m!==r[r.length-1].m); if(i<0) i=0; r.push(q.splice(i,1)[0]); } return r; }
const MINI={port:2,ing:2,rlm:1,leg:1,bd:3,prog:1,eng:2,est:3,viz:1,ml:2,gov:1,dec:1};
function montarSimulado(tipo){
  const l=[]; MS.forEach(m=>{ const n=tipo==='mini'?MINI[m.id]:m.peso; const g=m.unidades.filter(u=>GERADORES[u.id]).map(u=>u.id);
    const ng=m.id==='rlm'||m.id==='est'?Math.floor(n*(tipo==='mini'?.34:.3)):0;
    let qs=[]; // textos juntos, distribuição entre unidades
    const filas=embaralha(m.unidades).map(u=>escolher(u.qs,99)); while(qs.length<n-ng&&filas.some(f=>f.length)) filas.forEach(f=>{ if(qs.length<n-ng&&f.length) qs.push(f.shift()); });
    qs=qs.map(k=>QUESTOES[k]); for(let i=0;i<ng;i++) qs.push(gerar(esc1(g)));
    qs.sort((a,b)=>(a.txt||'')<(b.txt||'')?-1:1); l.push(...qs); });
  return l;
}

/* Calendário de provas de treino, aos domingos. */
const AGENDA={'2027-01-31':['sim','full'],'2027-02-14':['real','cvm24'],'2027-03-07':['sim','full'],'2027-03-21':['real','epe24'],'2027-04-04':['sim','full']};
const NOMESIM={full:'Simulado completo (90 questões, 5h)',mini:'Mini-simulado (20 questões, 50 min)',cvm24:'Prova real: CVM 2024',epe24:'Prova real: EPE 2024'};
function fase(d=hoje()){
  if(d>PROVA) return ['fim','Prova realizada']; if(d===PROVA) return ['dia','Dia da prova']; if(d===VESPERA) return ['vesp','Véspera'];
  if(d>=RETA) return ['reta','Reta final']; if(d>=APROF) return ['aprof','Aprofundamento']; return ['base','Base']; }
function minutos(d=hoje()){ const c=S.cfg; if(!c) return 60; const fer=d<=c.ferFim&&d>=c.ini; let m=fer?c.minFer:c.min; const n=dif(c.ini,d); if(n<3) m=Math.min(m,[40,60,90][n]||40); return m; }
function criarPlano(d=hoje()){
  const f=fase(d)[0], P=[]; let m=minutos(d); const add=(t,x,min)=>{ P.push({t,x,min,ok:false}); m-=min; };
  if(f==='dia'||f==='fim') return P;
  if(f==='vesp'){ add('cards',20,15); add('check','vespera',10); return P; }
  add('cards',m<=30?10:14,m<=30?5:8);
  if(errosHoje().length) add('erros',null,Math.min(12,4+errosHoje().length));
  const ds=dt(d).getDay();
  if(ds===0){ const a=AGENDA[d]; if(a){ P.push({t:a[0],x:a[1],min:a[1]==='cvm24'?240:300,ok:false}); return P; } if(dif(S.cfg.ini,d)>2) add('sim','mini',50); }
  if(ds===6&&dif(S.cfg.ini,d)>2) add('disc',discDaSemana(),60);
  const rec=k=>S.u[k]&&S.u[k].li&&S.u[k].ult&&dif(S.u[k].ult,d)<3?1:0; // não repete lição vista há menos de 3 dias
  const us=Object.keys(UNIDADES).sort((a,b)=>rec(a)-rec(b)||prio(b)-prio(a)), usadas=[], ontem=((S.dias[soma(d,-1)]||{}).plano||[]).filter(p=>p.t==='reforco').map(p=>p.x); let i=0, L=0;
  while(m>=12&&i<8){ i++;
    if(L===2&&!P.some(p=>p.t==='misto')){ add('misto',12,15); continue; }
    if(L>=2&&m>=30&&!P.some(p=>p.t==='fora')){ add('fora',usadas[0],30); continue; }
    if(L===1&&(ds===2||ds===4)&&m>=25&&m<50&&!P.some(p=>p.t==='fora')){ add('fora',usadas[0],25); continue; }
    if(L>=4) break;
    if(f==='reta'){ const mm=fracas().map(x=>x.id).find(x=>!usadas.includes(x)&&!ontem.includes(x)); if(!mm) break; usadas.push(mm); add('reforco',mm,15); L++; continue; }
    const temG=usadas.some(x=>MATERIAS[x].grupo==='G'); 
    const u=us.find(k=>!usadas.includes(UNIDADES[k].m)&&(L!==1||temG||MATERIAS[UNIDADES[k].m].grupo==='G'))||us.find(k=>!usadas.includes(UNIDADES[k].m)); if(!u) break;
    usadas.push(UNIDADES[u].m); add('licao',u,15); L++;
  }
  if(!P.some(p=>['licao','reforco','sim','disc'].includes(p.t))){ const u=us[0]; f==='reta'?add('reforco',fracas()[0].id,15):add('licao',u,15); }
  return P;
}
function discDaSemana(){ const feitas=S.disc.map(x=>x.id); const l=DISCURSIVAS.filter(x=>!feitas.includes(x.id)); return (l.length?l.sort((a,b)=>prioM(b.m)-prioM(a.m))[0]:DISCURSIVAS[S.disc.length%DISCURSIVAS.length]).id; }
function planoHoje(){ const D=dia(); if(!D.plano){ D.plano=criarPlano(); salvar(); } return D.plano; }
function concluir(t,x){ const D=dia(); D.ok=true; const p=(D.plano||[]).find(p=>p.t===t&&!p.ok&&(x==null||p.x===x||p.x==null||typeof p.x==='number')); if(p) p.ok=true; salvar(); }
function sequencia(){ let d=hoje(), n=0; if(!(S.dias[d]&&S.dias[d].ok)) d=soma(d,-1); let folga=1; while(true){ if(S.dias[d]&&S.dias[d].ok){ n++; if(n%7===0) folga=1; } else if(n&&folga&&S.dias[soma(d,-1)]&&S.dias[soma(d,-1)].ok) folga--; else break; d=soma(d,-1); } return n; }
