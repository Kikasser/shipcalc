'use strict';
/* Portfolio usage events: only trusted actions and affirmative consent; no inputs or result values. */
const portfolioEvent = (() => {
  const sent = new Set();
  return (name) => {
    try {
      if (!['calculator_used','result_generated','download_requested','comparison_completed','file_processed'].includes(name) || sent.has(name) || location.hostname !== 'shipcalc-98u.pages.dev' || navigator.globalPrivacyControl === true  || !Array.isArray(window.dataLayer)) return;
      const fc = window.googlefc, statuses = fc?.ConsentModePurposeStatusEnum;
      if (!statuses || typeof statuses.CONSENT_MODE_PURPOSE_STATUS_GRANTED !== 'number' || fc.getGoogleConsentModeValues?.()?.analyticsStoragePurposeConsentStatus !== statuses.CONSENT_MODE_PURPOSE_STATUS_GRANTED) return;
      if (!window.google_tag_manager?.['GTM-K2ZHS7DB']) return;
      window.dataLayer.push({event:name}); sent.add(name);
    } catch (_) { /* Measurement must never interrupt a tool. */ }
  };
})();

/* Shared Google Tag Manager: load only on the production domain after affirmative analytics consent. */
(function () {
  if (location.hostname !== 'shipcalc-98u.pages.dev' || !window.gtag || !window.dataLayer ||
      !document.querySelector('script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]')) return;
  window.googlefc = window.googlefc || {};
  window.googlefc.callbackQueue = window.googlefc.callbackQueue || [];
  window.googlefc.callbackQueue.push({CONSENT_MODE_DATA_READY: function () {
    var fc = window.googlefc;
    var statuses = fc.ConsentModePurposeStatusEnum;
    var consent = fc.getGoogleConsentModeValues && fc.getGoogleConsentModeValues();
    if (!statuses || !consent || consent.analyticsStoragePurposeConsentStatus !== statuses.CONSENT_MODE_PURPOSE_STATUS_GRANTED) return;
    if (document.getElementById('google-tag-manager') || document.querySelector('script[src*="googletagmanager.com/gtm.js?id=GTM-K2ZHS7DB"]')) return;
    window.gtag('consent', 'update', {analytics_storage: 'granted'});
    window.dataLayer.push({'gtm.start': Date.now(), event: 'gtm.js'});
    var tag = document.createElement('script');
    tag.id = 'google-tag-manager'; tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-K2ZHS7DB';
    document.head.appendChild(tag);
  }});
})();

const ES=document.documentElement.lang==='es', tr=(a,b)=>ES?b:a;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const nf=new Intl.NumberFormat(ES?'es-ES':'en-US',{maximumFractionDigits:4});
const fmt=v=>typeof v==='number'?nf.format(v):v;
function solve(id,v){
 const volume=(a,b,c)=>a*b*c/1e6, dim=(a,b,c,d)=>a*b*c/d, V=volume(v.l,v.w,v.h), max=Math.max, floor=x=>Math.floor(x+1e-9), ceil=Math.ceil;
 const R=(a,b,value,unit='')=>({label:tr(a,b),value,unit});
 const round=x=>v.round>0?ceil(x/v.round-1e-10)*v.round:x;
 const orientations=(a,b,c)=>[[a,b,c],[a,c,b],[b,a,c],[b,c,a],[c,a,b],[c,b,a]];
 const grid=()=>orientations(v.l,v.w,v.h).map(([a,b,c])=>({a:floor(v.pl/a),b:floor(v.pw/b),c:floor(v.ph/c),x:a,y:b,z:c})).sort((x,y)=>y.a*y.b*y.c-x.a*x.b*x.c)[0];
 let r=[], chart=[], layout=null;
 const bar=(a,b,x,y,z)=>chart=[{label:tr(a,b),value:x},{label:tr(y,z),value:0}];
 switch(id){
 case 'dim-weight': {let d=dim(v.l,v.w,v.h,v.div), bill=round(max(v.mass,d));r=[R('Billable weight','Peso facturable',bill*v.qty,'kg'),R('Actual weight','Peso real',v.mass*v.qty,'kg'),R('DIM weight','Peso volumétrico',d*v.qty,'kg'),R('Total volume','Volumen total',V*v.qty,'m³'),R('Billable per carton','Facturable por caja',bill,'kg')];chart=[r[1],r[2],r[0]];break;}
 case 'box-optimizer':{let old=max(v.mass,dim(v.l,v.w,v.h,v.div)), next=max(v.mass,dim(v.l2,v.w2,v.h2,v.div));r=[R('Monthly savings','Ahorro mensual',(old-next)*v.rate*v.qty,'money'),R('Current billable','Facturable actual',old,'kg'),R('New billable','Nuevo facturable',next,'kg'),R('Annual savings','Ahorro anual',(old-next)*v.rate*v.qty*12,'money'),R('Volume reduction','Reducción de volumen',(1-volume(v.l2,v.w2,v.h2)/V)*100,'%')];chart=[r[1],r[2]];break;}
 case 'shipping-cost':{let base=max(v.minimum,v.weight*v.rate), fuel=base*v.fuel/100, pre=base+fuel+v.handling, tax=pre*v.tax/100;r=[R('Total shipment','Envío total',(pre+tax)*v.qty,'money'),R('Per parcel','Por caja',pre+tax,'money'),R('Base per parcel','Base por caja',base,'money'),R('Fuel per parcel','Combustible por caja',fuel,'money'),R('Tax per parcel','Impuesto por caja',tax,'money')];chart=[r[2],r[3],R('Handling','Gestión',v.handling,'money'),r[4]];break;}
 case 'length-girth':{let [a,b,c]=[v.l,v.w,v.h].sort((a,b)=>b-a), g=2*(b+c), t=a+g;r=[R('Length + girth','Largo + perímetro',t,'cm'),R('Girth','Perímetro',g,'cm'),R('Longest side','Lado mayor',a,'cm'),R('Remaining allowance','Margen restante',v.limit-t,'cm'),R('Limit check','Comprobación',t<=v.limit?tr('Within limit','Dentro del límite'):tr('Over limit','Supera el límite'))];chart=[r[0],R('Entered limit','Límite indicado',v.limit,'cm')];break;}
 case 'cbm':r=[R('Total volume','Volumen total',V*v.qty,'m³'),R('Cubic feet','Pies cúbicos',V*v.qty/0.028316846592,'ft³'),R('Litres','Litros',V*v.qty*1000,'L'),R('Per carton','Por caja',V,'m³')];break;
 case 'pallet-load':{let a=floor(v.pl/v.l),b=floor(v.pw/v.w),x=v.l,y=v.w;if(floor(v.pl/v.w)*floor(v.pw/v.l)>a*b){a=floor(v.pl/v.w);b=floor(v.pw/v.l);x=v.w;y=v.l;}let layers=max(0,floor((v.maxh-v.ph)/v.h)),cap=Math.min(a*b*layers,max(0,floor((v.maxmass-v.tare)/v.mass))), used=a*b&&cap?ceil(cap/(a*b)):0; r=[R('Cartons per pallet','Cajas por palé',cap),R('Cartons per layer','Cajas por capa',a*b),R('Layers at capacity','Capas a capacidad',used),R('Pallets required','Palés necesarios',cap?ceil(v.qty/cap):tr('No fit','No caben')),R('Loaded gross weight','Peso bruto cargado',cap*v.mass+v.tare,'kg'),R('Loaded height','Altura cargada',v.ph+used*v.h,'cm')];layout={a,b,x,y,pl:v.pl,pw:v.pw,count:Math.min(cap,a*b)};break;}
 case 'box-fit':case 'container-fit':{let g=grid(),geo=g.a*g.b*g.c, cap=id==='container-fit'?Math.min(geo,floor(v.maxmass/v.mass)):geo; r=[R('Estimated capacity','Capacidad estimada',cap),R('Geometric grid','Cuadrícula geométrica',geo),R('Grid L × W × H','Cuadrícula L × A × H',`${g.a} × ${g.b} × ${g.c}`),R('Volume utilisation','Uso del volumen',cap*V/volume(v.pl,v.pw,v.ph)*100,'%'),R('Orientation (cm)','Orientación (cm)',`${fmt(g.x)} × ${fmt(g.y)} × ${fmt(g.z)}`)];if(id==='container-fit')r.push(R('Loaded mass','Peso de carga',cap*v.mass,'kg'));layout={...g,pl:v.pl,pw:v.pw,count:Math.min(cap,g.a*g.b)};break;}
 case 'cargo-density':{let d=v.mass/V;r=[R('Freight density','Densidad de carga',d,'kg/m³'),R('Imperial density','Densidad imperial',d*.0624279606,'lb/ft³'),R('Gross mass','Peso bruto',v.mass*v.qty,'kg'),R('Occupied volume','Volumen ocupado',V*v.qty,'m³')];break;}
 case 'air-freight':{let gross=v.mass*v.qty,d=dim(v.l,v.w,v.h,v.div)*v.qty,b=max(gross,d);r=[R('Estimated charge','Coste estimado',b*v.rate+v.fixed,'money'),R('Chargeable weight','Peso facturable',b,'kg'),R('Gross weight','Peso bruto',gross,'kg'),R('Volumetric weight','Peso volumétrico',d,'kg'),R('Shipment volume','Volumen del envío',V*v.qty,'m³')];chart=[r[2],r[3],r[1]];break;}
 case 'lcl-freight':{let b=max(v.volume,v.mass/1000,v.minimum);r=[R('Estimated charge','Coste estimado',b*v.rate+v.fixed,'money'),R('Revenue tonnes (W/M)','Toneladas facturables (W/M)',b),R('Measure basis','Base por volumen',v.volume,'m³'),R('Weight basis','Base por peso',v.mass/1000,'t'),R('Freight before fees','Flete antes de cargos',b*v.rate,'money')];break;}
 case 'loading-metres':{let area=v.l*v.w*v.qty/1e4,m=area/(v.tw/100);r=[R('Loading metres','Metros lineales',m,'m'),R('Footprint','Superficie',area,'m²'),R('Theoretical floor share','Ocupación teórica',m/(v.tl/100)*100,'%'),R('Remaining length','Largo restante',v.tl/100-m,'m')];chart=[r[0],R('Trailer length','Largo remolque',v.tl/100,'m')];break;}
 case 'freight-quote-comparison':{let a=v.qty*v.a+v.af,b=v.qty*v.b+v.bf,delta=v.a-v.b,cross=delta?(v.bf-v.af)/delta:-1;r=[R('Lower-cost option','Opción de menor coste',Math.abs(a-b)<1e-8?tr('Tie','Empate'):a<b?'A':'B'),R('Monthly cost A','Coste mensual A',a,'money'),R('Monthly cost B','Coste mensual B',b,'money'),R('Monthly savings','Ahorro mensual',Math.abs(a-b),'money'),R('Annual savings at same volume','Ahorro anual al mismo volumen',Math.abs(a-b)*12,'money'),R('Break-even shipments per month','Umbral de envíos mensuales',cross>=0?cross:tr('No unique feasible crossover','Sin umbral viable único'))];chart=[r[1],r[2]];break;}
 case 'landed-cost':{let duty=v.customs*v.duty/100,total=v.goods+v.freight+v.insurance+duty+v.fees+v.tax;r=[R('Landed cost per unit','Coste total por unidad',total/v.qty,'money'),R('Total landed cost','Coste total de importación',total,'money'),R('Estimated duty','Arancel estimado',duty,'money'),R('Additional cost beyond goods','Costes adicionales a la compra',total-v.goods,'money')];chart=[R('Goods','Compra',v.goods,'money'),R('Freight and insurance','Flete y seguro',v.freight+v.insurance,'money'),r[2],R('Other fees and taxes','Otros gastos e impuestos',v.fees+v.tax,'money')];break;}
 case 'packaging-cost':{let mat=(v.box+v.fill+v.label)*(1+v.waste/100),lab=v.mins/60*v.wage,fixed=v.fixed/v.qty,total=mat+lab+fixed;r=[R('Packaging cost per order','Coste de embalaje por pedido',total,'money'),R('Monthly packaging cost','Coste mensual de embalaje',total*v.qty,'money'),R('Materials per order','Materiales por pedido',mat,'money'),R('Labour per order','Mano de obra por pedido',lab,'money'),R('Overhead per order','Gastos fijos por pedido',fixed,'money'),R('Packing hours per month','Horas de embalaje al mes',v.mins*v.qty/60,'h')];chart=[r[2],r[3],r[4]];break;}
 default:throw Error('unknown tool');}
 return {r,chart,layout};
}
if(typeof module!=='undefined')module.exports={solve};
const form=$('#calc-form');
if(form){
 const id=form.dataset.tool, unit=$('#units'), curr=$('#currency'), output=$('#results'), error=$('#error');let last=null, imperial=false;
 const factor=t=>t==='cm'?2.54:t==='kg'?.45359237:t==='m3'?.028316846592:1;
 function read(){let v={};for(const e of $$('input[data-type]')){let n=e.valueAsNumber,t=e.dataset.type;if(!Number.isFinite(n)||n<0||n>1e9||(t==='int'&&!Number.isInteger(n))||(e.dataset.positive==='true'&&n<=0))throw Error(tr('Enter valid non-negative values; dimensions, quantities and divisors must be positive.','Introduce valores válidos no negativos; dimensiones, cantidades y divisores deben ser positivos.'));v[e.name]=n*(imperial?factor(t):1);}return v;}
 function renderValue(r){if(r.unit==='money')return new Intl.NumberFormat(ES?'es-ES':'en-US',{style:'currency',currency:curr.value,maximumFractionDigits:2}).format(r.value);return fmt(r.value)+(r.unit?' '+r.unit:'');}
 function recalc(event){if(event?.isTrusted)portfolioEvent('calculator_used');try{const v=read();last=solve(id,v);if(last.r.some(r=>typeof r.value==='number'&&!Number.isFinite(r.value)))throw Error(tr('Result outside supported range.','Resultado fuera de rango.'));error.textContent='';output.replaceChildren();last.r.forEach((r,i)=>{const a=document.createElement('div');a.className=i===0?'metric primary':'metric';const label=document.createElement('span'),val=document.createElement('strong');label.textContent=r.label;val.textContent=renderValue(r);a.append(label,val);output.append(a);});const ch=$('#chart');ch.replaceChildren();if(last.chart.length){const max=Math.max(1,...last.chart.map(x=>Math.abs(x.value)));last.chart.forEach(r=>{const row=document.createElement('div');row.className='barrow';let label=document.createElement('span');label.textContent=r.label+' · '+renderValue(r);let track=document.createElement('div');track.className='track';let fill=document.createElement('i');fill.style.width=Math.max(0,r.value/max*100)+'%';track.append(fill);row.append(label,track);ch.append(row);});}if(last.layout){const g=last.layout;let note=document.createElement('p');note.className='small';note.textContent=tr('Top view · uniform layer, not a certified load plan','Vista superior · capa uniforme, no plan de carga certificado');ch.append(note);let svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox',`0 0 ${g.pl} ${g.pw}`);svg.setAttribute('class','loadmap');let bg=document.createElementNS(svg.namespaceURI,'rect');bg.setAttribute('width',g.pl);bg.setAttribute('height',g.pw);bg.setAttribute('fill','#dfe7e5');svg.append(bg);if(g.count<=400)for(let i=0;i<g.count;i++){let q=document.createElementNS(svg.namespaceURI,'rect');q.setAttribute('x',(i%g.a)*g.x+g.x*.02);q.setAttribute('y',Math.floor(i/g.a)*g.y+g.y*.02);q.setAttribute('width',g.x*.96);q.setAttribute('height',g.y*.96);q.setAttribute('fill','#e7a954');svg.append(q);}else{let t=document.createElementNS(svg.namespaceURI,'text');t.setAttribute('x',g.pl*.05);t.setAttribute('y',g.pw*.5);t.setAttribute('font-size',Math.min(g.pl,g.pw)*.08);t.textContent=tr('Grid too dense to draw','Cuadrícula demasiado densa');svg.append(t);}ch.append(svg);}$('#export').disabled=false;window.__last=last;if(event?.isTrusted)portfolioEvent('result_generated');}catch(e){last=null;window.__last=null;error.textContent=e.message;output.replaceChildren();$('#chart').replaceChildren();$('#export').disabled=true;}}
 form.addEventListener('input',recalc);form.addEventListener('submit',e=>{e.preventDefault();recalc(e);});curr.addEventListener('change',recalc);
 unit.addEventListener('change',()=>{let next=unit.value==='imperial';if(next===imperial)return;$$('input[data-type]').forEach(e=>{let f=factor(e.dataset.type);if(f!==1&&Number.isFinite(e.valueAsNumber))e.value=String(Number((e.valueAsNumber*(next?1/f:f)).toPrecision(12)));let label=e.parentElement.querySelector('.unit');if(label&&f!==1)label.textContent=next?({cm:'in',kg:'lb',m3:'ft³'}[e.dataset.type]):({cm:'cm',kg:'kg',m3:'m³'}[e.dataset.type]);});imperial=next;recalc();});
 $('#reset').addEventListener('click',()=>{HTMLFormElement.prototype.reset.call(form);imperial=false;$$('input[data-type]').forEach(e=>{let l=e.parentElement.querySelector('.unit');if(l)l.textContent=({cm:'cm',kg:'kg',m3:'m³',money:tr('currency','moneda'),percent:'%'})[e.dataset.type]||'';});recalc();});
 $('#export').addEventListener('click',()=>{if(!last)return;const csv=[[tr('Metric','Métrica'),tr('Value','Valor'),tr('Unit','Unidad')],...last.r.map(r=>[r.label,r.value,r.unit==='money'?curr.value:r.unit]),[],[tr('Input (metric base)','Entrada (base métrica')],...Object.entries(read())].map(a=>a.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(',')).join('\r\n');let url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));let a=document.createElement('a');a.href=url;a.download='shipcalc-'+id+'.csv';a.click();portfolioEvent('download_requested');setTimeout(()=>URL.revokeObjectURL(url),1000);});
 if(id==='dim-weight'&&location.hash.startsWith('#dims=')){const a=location.hash.slice(6).split(',').map(Number);if(a.length===4&&a.every(Number.isFinite)&&a.slice(0,3).every(n=>n>0&&n<=1e9)&&a[3]>=0&&a[3]<=1e9){['l','w','h','mass'].forEach((k,i)=>form.elements[k].value=String(a[i]));}}
 recalc();
}
const filter=$('#tool-search');if(filter){let category='all';const apply=()=>{let q=filter.value.toLowerCase().trim(),n=0;$$('.tool-card').forEach(e=>{let show=(category==='all'||category===e.dataset.category)&&e.textContent.toLowerCase().includes(q);e.hidden=!show;if(show)n++;});$('#empty').hidden=n!==0;};filter.addEventListener('input',apply);$$('[data-filter]').forEach(b=>b.addEventListener('click',()=>{category=b.dataset.filter;$$('[data-filter]').forEach(c=>c.setAttribute('aria-pressed',String(c===b)));apply();}));}
const quick=$('#quick-form');if(quick){const calc=()=>{let values=[...quick.querySelectorAll('input')].map(e=>e.valueAsNumber);let [l,w,h,m]=values;let valid=values.every(Number.isFinite)&&l>0&&w>0&&h>0&&m>=0&&values.every(x=>x<=1e9);$('#quick-result').textContent=valid?fmt(Math.max(m,l*w*h/5000))+' kg':'—';$('#quick-dim').textContent=valid?fmt(l*w*h/5000)+' kg':'—';const link=quick.querySelector('a');link.href=link.getAttribute('href').split('#')[0]+(valid?'#dims='+values.join(','):'');};quick.addEventListener('input',calc);quick.addEventListener('submit',e=>{e.preventDefault();calc();});calc();}

/* Author/contact navigation: direct links to a first-party page; no automatic mail client. */
;(()=>{const labels={"es": "Sobre mí y contacto", "en": "About me and contact", "fr": "À propos de moi et contact", "de": "Über mich und Kontakt", "pt": "Sobre mim e contacto", "it": "Chi sono e contatti"};const fix=()=>{const lang=document.documentElement.lang.split('-')[0],label=labels[lang]||labels.en,target=(lang==="en"?"/":"/"+lang+"/")+"contact/";if(location.pathname.replace(/\/$/,"")===target.replace(/\/$/,""))return;
const navs=[...document.querySelectorAll('header a,footer a,nav a,.nova-contact a')];for(const a of navs){const href=a.getAttribute('href')||"",txt=a.textContent.trim(),low=txt.toLowerCase();if((href.startsWith("mailto:franvidalmartinezz@gmail.com")&&!low.includes("@"))||(/\/(legal|aviso-legal)(?:\/|\.html)?$/.test(href)&&/contact|kontakt|contatt|corr[eé]o/i.test(low))||/\/contact\/$/.test(href)){a.setAttribute("href",target);a.textContent=label}}
const footer=document.querySelector("footer");if(footer&&!footer.querySelector('a[href="'+target+'"]')){const a=document.createElement("a");a.href=target;a.textContent=label;(footer.querySelector("nav:not(.locale-links):not(.language-links),.footlinks")||footer).append(a)}};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fix);else fix();window.addEventListener("load",fix);})();
