// Gera receitas/*.html, sitemap.xml e o bloco "google" do index.html a partir dos dados do index.html.
// Rode depois de mudar receitas, alimentos, fotos ou o endereço do site: node gera-paginas.mjs
import {readFileSync,writeFileSync,mkdirSync,rmSync,existsSync} from 'node:fs';

// Endereço público do site, com barra no fim. Se comprar um domínio, troque só aqui e rode de novo.
const BASE='https://kauamenezes412-beep.github.io/site-de-calorias-e-receitas-saudaveis/';

const SITE='Prato na medida',raiz=new URL('./',import.meta.url),arq=p=>new URL(p,raiz);
let html=readFileSync(arq('index.html'),'utf8');
const pega=(nome,fim)=>{const i=html.indexOf(`const ${nome}=`),f=html.indexOf('\n'+fim,i);if(i<0||f<0)throw Error('Não achei '+nome+' no index.html');
 return Function('return '+html.slice(i+`const ${nome}=`.length,f+1+fim.length-1))()};
const FOODS=pega('FOODS','];'),REC=pega('REC','];'),FOTO=pega('FOTO','};');
const F=Object.fromEntries(FOODS.map(f=>[f[0],f]));
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const nf=(x,d=0)=>x.toLocaleString('pt-BR',{maximumFractionDigits:d});
const json=o=>JSON.stringify(o).replace(/</g,'\\u003c');
const minus=s=>s.charAt(0).toLowerCase()+s.slice(1),maius=s=>s.charAt(0).toUpperCase()+s.slice(1);
const porcoes=n=>`${n} ${n>1?'porções':'porção'}`;
// kcal, proteína, carboidrato, gordura e fibra por porção: a mesma conta do site
const nut=r=>r.ing.reduce((a,[i,g])=>a.map((x,k)=>x+F[i][7+k]*g/100),[0,0,0,0,0]).map(x=>x/r.p);
const css=html.match(/<style>\n([\s\S]*?)<\/style>/)[1].split('\n').filter(l=>/^(:root[^.]*\{|\*|html|body\{margin|h1|p\{|\.band|\.note|:focus)/.test(l)).join('\n');
const icone=html.match(/<link rel="icon"[^\n]*>/)[0],fonte=html.match(/<link rel="stylesheet"[^\n]*>/)[0];

const pagina=({titulo,desc,url,img,tipo,ld,corpo})=>`<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta property="og:locale" content="pt_BR"><meta property="og:type" content="${tipo}">
${icone}
${fonte}
<script type="application/ld+json">${json(ld)}</script>
<style>
${css}
a{color:inherit;text-underline-offset:4px}
.topo{display:flex;flex-wrap:wrap;gap:0 16px;align-items:center;padding-block:8px;background:var(--manga)}
.topo a{padding:10px 0;font-weight:600}.topo a:first-child{font:400 20px "Lilita One",sans-serif;text-decoration:none;margin-right:auto}
.capa{width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;border-radius:18px;display:block}
.duas{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:clamp(22px,4vw,52px);align-items:start}
.duas+.duas{margin-top:36px}.intro p{margin-top:14px}h2{font-size:clamp(26px,3vw,34px);margin-bottom:12px}
.nums{display:flex;flex-wrap:wrap;gap:14px 24px;margin-top:20px}.nums b{display:block;font:400 26px "Lilita One",sans-serif}
li{margin-bottom:10px}ul,ol{padding-left:22px;margin:0}
.bot{display:inline-block;margin-top:22px;padding:12px 20px;border-radius:10px;background:var(--tomate);color:var(--on);font-weight:600;text-decoration:none}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:22px;list-style:none;padding:0;margin:18px 0 0}
.cards li{margin:0}.cards a{text-decoration:none;display:block}.cards b{display:block;margin-top:10px;font:400 20px/1.1 "Lilita One",sans-serif}
.sec{margin-top:44px}
</style></head><body>
<nav class="band topo" aria-label="Site"><a href="../">${SITE}</a><a href="../#prato">Calculadora</a><a href="./">Receitas</a></nav>
<main class="band">
${corpo}
</main>
<footer class="band"><p class="note">Valores nutricionais estimados a partir da TACO (4ª edição, NEPA/Unicamp) e do USDA. Ingredientes a gosto não entram na conta. Este site informa, não substitui orientação profissional. <a href="../#privacidade">Privacidade</a>, <a href="../#cookies">cookies</a> e <a href="../#termos">termos de uso</a>.</p></footer>
</body></html>
`;
const cartoes=L=>`<ul class="cards">${L.map(r=>`<li><a href="${r.id}.html"><img class="capa" src="../fotos/${r.id}.webp" width="880" height="660" alt="${esc(r.n)}" loading="lazy"><b>${esc(r.n)}</b><span class="note">${nf(nut(r)[0])} kcal por porção, ${r.t} min</span></a></li>`).join('\n')}</ul>`;

rmSync(arq('receitas'),{recursive:true,force:true});mkdirSync(arq('receitas'));
for(const r of REC){
 if(!FOTO[r.id]||!existsSync(arq(`fotos/${r.id}.webp`)))throw Error('Receita sem foto ou sem crédito: '+r.id);
 const n=nut(r),url=`${BASE}receitas/${r.id}.html`,img=`${BASE}fotos/${r.id}.webp`,kcal=nf(n[0]);
 const desc=`${r.n}: receita com ${kcal} kcal e ${nf(n[1])} g de proteína por porção. Veja os ingredientes em gramas e o modo de preparo.`;
 const tempo=`PT${r.t}M`,g=x=>`${+x.toFixed(1)} g`;
 const ld={'@context':'https://schema.org','@type':'Recipe',name:r.n,description:r.w,image:[img],url,inLanguage:'pt-BR',
  author:{'@type':'Organization',name:SITE,url:BASE},recipeCategory:r.r=='Café'?'Café da manhã':r.r,recipeYield:porcoes(r.p),
  // Quando a dica avisa que o descanso fica fora da conta, r.t é só o preparo
  [/não conta/i.test(r.d)?'prepTime':'totalTime']:tempo,
  recipeIngredient:[...r.ing.map(([i,q,m])=>`${nf(q)} g de ${minus(F[i][1])} (${m})`),...r.ex],
  recipeInstructions:r.pr.map(text=>({'@type':'HowToStep',text})),
  nutrition:{'@type':'NutritionInformation',servingSize:'1 porção',calories:`${Math.round(n[0])} kcal`,proteinContent:g(n[1]),carbohydrateContent:g(n[2]),fatContent:g(n[3]),fiberContent:g(n[4])},
  ...(r.tg=='v'?{suitableForDiet:'https://schema.org/VegetarianDiet'}:{})};
 const outras=REC.filter(x=>x.r==r.r&&x!=r),k=REC.indexOf(r)%outras.length,mais=[...outras.slice(k),...outras.slice(0,k)].slice(0,4);
 writeFileSync(arq(`receitas/${r.id}.html`),pagina({titulo:`${r.n}: receita com ${kcal} kcal | ${SITE}`,desc,url,img,tipo:'article',ld,corpo:`<article>
<div class="duas"><img class="capa" src="../fotos/${r.id}.webp" width="880" height="660" alt="${esc(r.n)}">
<div class="intro"><h1>${esc(r.n)}</h1><p>${esc(r.w)}</p><p><b>${ld.recipeCategory}, ${r.t} minutos, rende ${porcoes(r.p)}</b></p>
<div class="nums">${['kcal','proteína','carboidrato','gordura','fibra'].map((t,i)=>`<div><b>${nf(n[i])}${i?' g':''}</b>${t}</div>`).join('')}</div><p class="note">Valores por porção</p>
<a class="bot" href="../#receitas">Abrir as receitas na calculadora</a></div></div>
<div class="duas"><section><h2>Ingredientes</h2><ul>
${r.ing.map(([i,q,m])=>`<li><b>${nf(q)} g</b> de ${esc(minus(F[i][1]))} <span class="note">(${esc(m)})</span></li>`).join('\n')}
${r.ex.map(x=>`<li>${esc(maius(x))}</li>`).join('\n')}
</ul></section>
<section><h2>Modo de preparo</h2><ol>
${r.pr.map(p=>`<li>${esc(p)}</li>`).join('\n')}
</ol><p><b>Dica:</b> ${esc(r.d)}</p></section></div>
<p class="note sec">Foto de um prato igual ou parecido: <a href="${esc(FOTO[r.id][1])}">${esc(FOTO[r.id][0])}, no Flickr</a>, <a href="https://creativecommons.org/licenses/by/2.0/deed.pt-br">CC BY 2.0</a>, recortada e reduzida.</p>
</article>
<section class="sec"><h2>Mais receitas</h2>${cartoes(mais)}</section>`}));
}
const url=BASE+'receitas/',titulo=`${REC.length} receitas saudáveis com calorias | ${SITE}`,desc=`${REC.length} receitas saudáveis com foto, calorias e proteína por porção, ingredientes em gramas e modo de preparo. Café da manhã, almoço, lanche e jantar.`;
writeFileSync(arq('receitas/index.html'),pagina({titulo,desc,url,img:`${BASE}fotos/${REC[0].id}.webp`,tipo:'website',
 ld:{'@context':'https://schema.org','@type':'ItemList',name:titulo,itemListElement:REC.map((r,i)=>({'@type':'ListItem',position:i+1,url:`${BASE}receitas/${r.id}.html`}))},
 corpo:`<h1>Receitas saudáveis com calorias</h1><p style="margin-top:14px">Todas têm foto, ingredientes em gramas, modo de preparo e a conta de calorias por porção.</p>
${[['Café','Café da manhã'],['Almoço','Almoço'],['Lanche','Lanche'],['Jantar','Jantar']].map(([k,t])=>`<section class="sec"><h2>${t}</h2>${cartoes(REC.filter(r=>r.r==k))}</section>`).join('\n')}`}));

const urls=[BASE,url,...REC.map(r=>`${BASE}receitas/${r.id}.html`)];
writeFileSync(arq('sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u=>`<url><loc>${u}</loc></url>`).join('\n')}
</urlset>
`);
const bloco=/<!-- google -->[\s\S]*?<!-- \/google -->/;
if(!bloco.test(html))throw Error('Faltam as marcas <!-- google --> no index.html');
html=html.replace(bloco,()=>`<!-- google -->
<link rel="canonical" href="${BASE}">
<meta property="og:url" content="${BASE}">
<meta property="og:image" content="${BASE}fotos/${REC[0].id}.webp">
<script type="application/ld+json">${json({'@context':'https://schema.org','@type':'WebSite',name:SITE,url:BASE,inLanguage:'pt-BR'})}</script>
<!-- /google -->`);
writeFileSync(arq('index.html'),html);
console.log(`${REC.length} receitas, ${urls.length} endereços no sitemap`);
