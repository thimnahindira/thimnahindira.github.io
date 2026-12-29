/* Registro do conteúdo. Os arquivos seguintes chamam TEXTO() e MATERIA(). */
const TEXTOS = {}, MATERIAS = {}, UNIDADES = {}, QUESTOES = {}, CARTOES = {};
function TEXTO(id, titulo, corpo){ TEXTOS[id] = { titulo, corpo }; }
function MATERIA(id, m){
  m.id = id; MATERIAS[id] = m;
  m.unidades.forEach(u => {
    u.m = id; UNIDADES[u.id] = u;
    u.qs = u.q.map((q,i) => { const k = u.id+'-'+i; QUESTOES[k] = { id:k, u:u.id, m:id, d:q[0], e:q[1], alts:q[2], c:q[3], txt:q[4]||null }; return k; });
    u.cs = u.f.map((f,i) => { const k = u.id+'-c'+i; CARTOES[k] = { id:k, u:u.id, m:id, f:f[0], v:f[1] }; return k; });
  });
}
/* Questões de cálculo geradas na hora: números novos a cada vez. */
const rnd = (a,b) => a + Math.floor(Math.random()*(b-a+1));
const esc1 = a => a[rnd(0,a.length-1)];
const br = (x,c=2) => (+x.toFixed(c)).toLocaleString('pt-BR',{maximumFractionDigits:c});
function alts(certa, outras){ const s=[String(certa)]; outras.map(String).forEach(o=>{ if(!s.includes(o)&&s.length<5) s.push(o); }); return s; }
function altsNum(v, dist, suf='', c=2){ const s=alts(br(v,c)+suf, dist.map(x=>br(x,c)+suf)); let k=1; while(s.length<5){ const o=br(v+k*(Math.abs(v)<5?0.5:Math.max(1,Math.round(Math.abs(v)*0.1))),c)+suf; if(!s.includes(o)) s.push(o); k++; } return s; }
const GERADORES = {
 rlm2:[()=>{ const a=esc1([10,20,25,40,50]), b=esc1([10,20,25,30]); const v=((1+a/100)*(1-b/100)-1)*100; return [2,`Um valor aumenta ${a}% e, em seguida, diminui ${b}%. A variação total foi de`,altsNum(v,[a-b,b-a,a+b,-v||5],'%'),`${br(1+a/100)} × ${br(1-b/100)} = ${br(1+v/100,4)}, ou seja, ${br(v)}%. Percentuais sucessivos se multiplicam.`]; },
  ()=>{ const t=rnd(50,90), n=rnd(4,12), i=rnd(6,15), a=rnd(i+8,i+22), b=t-n-a+i; return [2,`Em uma equipe de ${t} pessoas, ${a} dominam SQL, ${b} dominam Python e ${n} não dominam nenhum dos dois. Quantas dominam os dois?`,altsNum(i,[a+b-t,i+n,Math.abs(a-b),i+3]),`União = ${t} − ${n} = ${t-n}. Interseção = ${a} + ${b} − ${t-n} = ${i}.`]; },
  ()=>{ const n=rnd(6,9), p=rnd(2,3); const f=k=>k<2?1:k*f(k-1); const c=f(n)/(f(p)*f(n-p)); return [1,`De quantas maneiras se pode escolher uma comissão de ${p} pessoas entre ${n} candidatos?`,altsNum(c,[f(n)/f(n-p),n*p,c+n,Math.pow(n,p)]),`A ordem não importa: C(${n},${p}) = ${c}.`]; }],
 rlm3:[()=>{ const w='BANCO'.split(''), n=rnd(200,3000), r=(n-1)%5; return [2,`As letras da palavra BANCO são escritas repetidamente: BANCOBANCO... A letra na posição ${n} é`,[w[r],...w.filter((_,i)=>i!==r)],`Ciclo de 5. ${n} = 5 × ${Math.floor(n/5)} + ${n%5}. Resto ${n%5}: letra ${w[r]}.${n%5===0?' Resto 0 corresponde à última letra.':''}`]; },
  ()=>{ const n=rnd(4,8), m=rnd(10,20), k=rnd(1,3), x=m+k*(n-1); return [2,`A média de ${n} valores é ${m}. Retirado um deles, a média dos restantes passa a ${m-k}. O valor retirado é`,altsNum(x,[m,m+k,m-k,n*k]),`Somas: ${n*m} e ${(n-1)*(m-k)}. Diferença: ${x}.`]; }],
 est1:[()=>{ const p=esc1([1,2,5]), s=esc1([80,90,95]), f=esc1([5,10]); const a=p*s, b=(100-p)*f, v=100*a/(a+b); return [2,`Um evento ocorre em ${p}% dos casos. O teste o detecta em ${s}% das vezes e dá falso positivo em ${f}%. Dado um resultado positivo, a probabilidade do evento é de aproximadamente`,altsNum(v,[s,100-f,p,100-v],'%',0),`Em 10.000 casos: ${br(a)} verdadeiros positivos e ${br(b)} falsos positivos. ${br(a)}/${br(a+b)} ≈ ${br(v,0)}%.`]; },
  ()=>{ const a=rnd(2,4), vx=rnd(2,9), vy=rnd(2,9), v=a*a*vx+vy; return [2,`X e Y são independentes, com Var(X) = ${vx} e Var(Y) = ${vy}. Var(${a}X − Y) vale`,altsNum(v,[a*vx-vy,a*vx+vy,a*a*vx-vy,vx+vy]),`${a}² × ${vx} + ${vy} = ${v}. Na diferença, as variâncias se somam.`]; }],
 est2:[()=>{ const l=rnd(1,4), h=rnd(2,4); return [2,`Falhas ocorrem segundo Poisson, em média ${l} por hora. A probabilidade de não haver falha em ${h} horas é`,alts(`e^(−${l*h})`,[`e^(−${l})`,`1 − e^(−${l*h})`,`${l*h}·e^(−${l*h})`,`e^(−${h})`,`1/${l*h+1}`]),`λ no período = ${l} × ${h} = ${l*h}. P(0) = e^(−${l*h}).`]; },
  ()=>{ const n=esc1([50,100,200,400]), p=esc1([.1,.2,.5]); const v=n*p*(1-p); return [1,`Em uma binomial com n = ${n} e p = ${br(p)}, a variância é`,altsNum(v,[n*p,Math.sqrt(v),n*(1-p),n*p*p]),`np(1 − p) = ${n} × ${br(p)} × ${br(1-p)} = ${br(v)}.`]; }],
 est3:[()=>{ const r=esc1([4,5,6,8,10,20]), n=r*r, s=r*rnd(2,6), m=rnd(100,300), e=s/r, d=1.96*e; const f=(x)=>`${br(m-x)} a ${br(m+x)}`; return [2,`Amostra de ${n} elementos com média ${m} e desvio populacional ${s}. O IC de 95% para a média (z = 1,96) é`,alts(f(d),[f(e),f(1.96*s),f(1.645*e),f(2.58*e)]),`Erro padrão = ${s}/${r} = ${br(e)}. Margem = 1,96 × ${br(e)} = ${br(d)}.`]; }],
 bd5:[()=>{ const a=rnd(80,95), v=[a+5,a,a,a-10]; return [2,`Valores em ordem decrescente: ${v.join(', ')}. As funções RANK, DENSE_RANK e ROW_NUMBER atribuem ao último valor, respectivamente,`,[`4, 3 e 4`,`3, 4 e 4`,`4, 4 e 3`,`3, 3 e 4`,`4, 3 e 3`],`RANK pula após empate (1, 2, 2, 4), DENSE_RANK não pula (1, 2, 2, 3) e ROW_NUMBER numera sem empates.`]; }],
 ml3:[()=>{ const vp=rnd(4,9)*10, fp=esc1([10,20,30]), fn=esc1([10,20,40,60]), vn=rnd(5,9)*100; const p=100*vp/(vp+fp), r=100*vp/(vp+fn); const f=(a,b)=>`${br(a,0)}% e ${br(b,0)}%`; const ac=100*(vp+vn)/(vp+vn+fp+fn); return [2,`VP = ${vp}, FP = ${fp}, FN = ${fn}, VN = ${vn}. A precisão e a revocação valem, aproximadamente,`,alts(f(p,r),[f(r,p),f(ac,r),f(p,ac),f(100-p,r),f(p,100-r),f(ac,ac)]),`Precisão = ${vp}/${vp+fp}. Revocação = ${vp}/${vp+fn}.`]; }],
 dec1:[()=>{ const g=rnd(5,20)*10, p=rnd(2,8)*10, q=esc1([.3,.4,.6,.7]); const v=q*g-(1-q)*p; return [2,`Um projeto pode ganhar ${g} com probabilidade ${br(q)} ou perder ${p} com probabilidade ${br(1-q)}. O valor esperado é`,altsNum(v,[g-p,q*g,q*g+(1-q)*p,(g-p)/2]),`${br(q)} × ${g} − ${br(1-q)} × ${p} = ${br(v)}.`]; }],
 dec3:[()=>{ const vp=rnd(8,15)*10; let va=vp+esc1([-20,-10,10,20]), cr=va+esc1([-20,-10,10,20]); const c=va>cr?'abaixo do custo':'acima do custo', t=va>vp?'adiantado':'atrasado'; const o=[]; ['abaixo do custo','acima do custo'].forEach(x=>['adiantado','atrasado'].forEach(y=>o.push(`${x} e ${y}`))); return [2,`Valor agregado ${va}, custo real ${cr} e valor planejado ${vp}. O projeto está`,alts(`${c} e ${t}`,[...o,'dentro do custo e do prazo']),`CPI = ${va}/${cr} = ${br(va/cr)} e SPI = ${va}/${vp} = ${br(va/vp)}. Menor que 1 é desfavorável.`]; }]
};
function gerar(u){ const g=GERADORES[u]; if(!g) return null; let t; for(let i=0;i<20;i++){ t=esc1(g)(); if(t[2].length===5&&new Set(t[2]).size===5) break; } return { id:'g:'+u, u, m:UNIDADES[u].m, d:t[0], e:t[1], alts:t[2], c:t[3], txt:null, ger:true }; }
