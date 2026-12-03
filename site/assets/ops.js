'use strict';
const Ops={
 'order-profit':v=>{let rev=v.sale*(1-v.discount/100)+v.paid,r=v.returnRate/100*v.returnLoss,c=rev-v.cogs-v.ship-v.pack-rev*v.fee/100-r;return [c,rev?c/rev*100:null,r,rev]},
 'free-shipping':v=>{let rate=(v.margin-v.fee)/100,f=v.shipping+v.handling,t=rate>0?(f+v.target)/rate:null;return [t,v.basket*rate-f,t===null?null:Math.max(0,t-v.basket)]},
 'return-cost':v=>{let n=v.orders*v.rate/100,c=v.freight+v.handling+v.loss;return [n*c,n,v.rate/100*c]},
 'fuel-surcharge':v=>{let n=v.base*v.rate/100,p=v.base+n+v.other;return [p*v.shipments,n,p]},
 'logistics-unit-cost':v=>{let n=v.units*(1-v.loss/100),c=v.freight+v.pack+v.storage+v.other;return [n>0?c/n:null,n,c]},
 'import-margin':v=>{let c=v.sale*(1-v.fee/100)-v.landed-v.fulfillment,d=1-(v.fee+v.target)/100;return [c,v.sale?100*c/v.sale:null,d>0?(v.landed+v.fulfillment)/d:null]},
 'fcl-lcl':v=>{let l=Math.max(v.cbm,v.tonnes)*v.rate+v.lcl,f=v.fcl+v.other;return [Math.min(l,f),l,f,Math.abs(l-f)]},
 'air-sea':v=>{let a=v.air+v.airDays*v.daily,s=v.sea+v.seaDays*v.daily;return [Math.min(a,s),a,s,Math.abs(v.airDays-v.seaDays)]},
 'cargo-insurance':v=>[Math.max(v.minimum,v.value*v.rate/100)+v.fees,v.value*v.rate/100,v.value],
 'warehouse-space':v=>[100*(v.occupied+v.planned)/v.capacity,100*v.occupied/v.capacity,v.capacity-v.occupied-v.planned],
 'storage-cost':v=>{let s=v.positions*v.days*v.rate,h=v.moves*v.moveRate+v.fixed;return [s+h,s,h]},
 'reorder-point':v=>{let r=Math.ceil(v.demand*v.lead+v.safety),p=v.stock+v.incoming-v.backorders;return [r,p,p-r]},
 'fulfillment-cost':v=>{let fixed=v.storage/v.orders,n=fixed+v.pick+v.pack+v.ship+v.other;return [n,n*v.orders,fixed]},
 'transport-emissions':v=>{let tk=v.mass*v.distance,c=tk*v.factor;return [c,tk,c/v.units]},
 'logistics-converter':v=>[v.cm/2.54,v.kg/0.45359237,v.m3/0.028316846592,v.m3*1000],
 'delay-cost':v=>{let d=Math.max(0,v.actual-v.free),p=v.rate*v.units;return [d*p+v.other,d,p]},
 importRows:(rows,shared,basis)=>{let bases=rows.map(r=>basis==='value'?r.qty*r.unit:basis==='mass'?r.qty*r.mass:basis==='volume'?r.qty*r.volume:r.qty),sum=bases.reduce((a,b)=>a+b,0);return sum>0?rows.map((r,i)=>({allocation:shared*bases[i]/sum,total:r.qty*r.unit+shared*bases[i]/sum+r.duty,unit:(r.qty*r.unit+shared*bases[i]/sum+r.duty)/r.qty})):null},
 quoteRows:rows=>rows.map(r=>r.base+r.extras+r.insurance+r.other),
 packingRows:rows=>rows.map(r=>({gross:r.qty*r.mass,vol:r.qty*r.l*r.w*r.h/1e6}))
};
if(typeof module!=='undefined')module.exports=Ops;
if(typeof document!=='undefined'){
 const es=document.documentElement.lang==='es',tr=(a,b)=>es?b:a, root=document.querySelector('[data-ops]'), fmt=n=>new Intl.NumberFormat(es?'es-ES':'en-US',{maximumFractionDigits:4}).format(n);
 document.querySelectorAll('.ops-nav details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)document.querySelectorAll('.ops-nav details[open]').forEach(a=>{if(a!==d)a.open=false})}));
 document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.ops-nav details[open]').forEach(d=>{d.open=false;d.querySelector('summary').focus()})});
 document.addEventListener('click',e=>{if(!e.target.closest('.ops-nav'))document.querySelectorAll('.ops-nav details[open]').forEach(d=>d.open=false)});
 if(root){
 const kind=root.dataset.ops, currency=root.querySelector('select[data-currency]'),status=root.querySelector('.ops-status'),error=root.querySelector('.ops-error'),table=root.querySelector('tbody'),template=root.querySelector('template'),storage='shipcalc-ops-'+kind+'-'+document.documentElement.lang;
 const money=n=>new Intl.NumberFormat(es?'es-ES':'en-US',{style:'currency',currency:currency?.value||'EUR'}).format(n),valid=inputs=>inputs.every(i=>Number.isFinite(i.valueAsNumber)&&i.valueAsNumber>=Number(i.min||0)&&(!i.max||i.valueAsNumber<=Number(i.max)));
 const rows=()=>[...(table?.rows||[])].map(tr=>Object.fromEntries([...tr.querySelectorAll('[data-col]')].map(i=>[i.dataset.col,i.type==='number'?i.valueAsNumber:i.value.trim()])));
 function addRow(v={}){const r=template.content.firstElementChild.cloneNode(true);r.querySelectorAll('[data-col]').forEach(i=>{if(i.dataset.col in v)i.value=v[i.dataset.col]});table.append(r)}
 const outputs=vals=>root.querySelectorAll('[data-result]').forEach((el,i)=>{let n=vals[i],u=el.dataset.result;el.textContent=typeof n==='number'&&Number.isFinite(n)?(u==='money'?money(n):fmt(n)+(u?' '+(u==='days'&&es?'días':u):'')):tr('Not defined','No definido')});
 function calculate(){let ins=[...root.querySelectorAll('input[type=number]')];if(!valid(ins)){error.hidden=false;error.textContent=tr('Check all numeric inputs and their limits.','Comprueba los valores numéricos y sus límites.');outputs([]);table?.querySelectorAll('[data-cell]').forEach(el=>el.textContent='—');return null}error.hidden=true;
 const vals=Object.fromEntries([...root.querySelectorAll('[data-key]')].map(i=>[i.dataset.key,i.type==='number'?i.valueAsNumber:i.value]));
 if(!table){const o=Ops[kind](vals);outputs(o);return {vals,out:o}}
 const rs=rows();let o,totals, rowOut;
 if(kind==='profit-studio'){o=rs.map(r=>Ops['order-profit'](r));const cs=o.map(r=>r[0]);totals=[Math.max(...cs),Math.min(...cs),Math.max(...cs)-Math.min(...cs)];rowOut=o.map(r=>[money(r[0]),r[1]===null?'—':fmt(r[1])+' %'])}
 else if(kind==='import-studio'){o=Ops.importRows(rs,vals.shared,vals.basis);if(!o){error.hidden=false;error.textContent=tr('Allocation basis must be positive.','La base de reparto debe ser positiva.');outputs([]);table.querySelectorAll('[data-cell]').forEach(el=>el.textContent='—');return null}totals=[o.reduce((a,b)=>a+b.total,0),vals.shared,rs.reduce((a,b)=>a+b.qty,0)];rowOut=o.map(r=>[money(r.allocation),money(r.total),money(r.unit)])}
 else if(kind==='freight-studio'){o=Ops.quoteRows(rs);totals=[Math.min(...o),Math.max(...o),Math.max(...o)-Math.min(...o)];rowOut=o.map(x=>[money(x)])}
 else {o=Ops.packingRows(rs);totals=[rs.reduce((a,b)=>a+b.qty,0),o.reduce((a,b)=>a+b.gross,0),o.reduce((a,b)=>a+b.vol,0),rs.reduce((a,b)=>a+b.qty*b.items,0)];rowOut=o.map(r=>[fmt(r.gross),fmt(r.vol)])}
 outputs(totals);[...table.rows].forEach((r,i)=>r.querySelectorAll('[data-cell]').forEach((c,j)=>c.textContent=rowOut[i][j]));return {vals,rs,out:totals,rowOut}
 }
 const saveText=(s)=>status.textContent=s;
 function csv(data){const esc=v=>'"'+String(v??'').replace(/"/g,'""')+'"',safe=v=>typeof v==='string'&&/^[=+\-@\t\r]/.test(v)?"'"+v:v,lines=[];if(table){lines.push([...table.closest('table').querySelectorAll('th')].slice(0,-1).map(x=>x.textContent));data.rs.forEach((r,i)=>lines.push([...Object.values(r).map(safe),...data.rowOut[i]]));lines.push([])}else{lines.push([tr('Input','Entrada'),tr('Value','Valor')]);root.querySelectorAll('[data-key]').forEach(el=>lines.push([el.closest('label')?.querySelector('span')?.textContent||el.dataset.key,data.vals[el.dataset.key]]));lines.push([])}root.querySelectorAll('[data-result]').forEach((el,i)=>lines.push([el.previousElementSibling.textContent,data.out[i],el.dataset.result==='money'?currency.value:el.dataset.result]));
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+lines.map(r=>r.map(esc).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='shipcalc-'+kind+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
 root.addEventListener('input',calculate);root.addEventListener('change',calculate);root.addEventListener('click',e=>{let b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action;if(a==='add'){if(table.rows.length<200)addRow();calculate()}else if(a==='remove'){if(table.rows.length>1)b.closest('tr').remove();calculate()}else if(a==='print')window.print();else if(a==='csv'){let d=calculate();if(d)csv(d)}else if(a==='save'){let d=calculate();if(d)try{localStorage.setItem(storage,JSON.stringify({vals:d.vals,rs:d.rs,currency:currency?.value}));saveText(tr('Saved on this device.','Guardado en este dispositivo.'))}catch{saveText(tr('Storage not available.','Almacenamiento no disponible.'))}}else if(a==='load'){try{let d=JSON.parse(localStorage.getItem(storage)||'null');if(!d){saveText(tr('No saved scenario.','No hay escenario guardado.'));return}root.querySelectorAll('[data-key]').forEach(i=>{if(i.dataset.key in d.vals)i.value=d.vals[i.dataset.key]});if(currency&&d.currency)currency.value=d.currency;if(table&&Array.isArray(d.rs)&&d.rs.length){table.replaceChildren();d.rs.slice(0,200).forEach(addRow)}calculate();saveText(tr('Scenario loaded.','Escenario cargado.'))}catch{saveText(tr('Storage not available.','Almacenamiento no disponible.'))}}else if(a==='delete'){try{localStorage.removeItem(storage);saveText(tr('Saved scenario deleted.','Escenario guardado borrado.'))}catch{saveText(tr('Storage not available.','Almacenamiento no disponible.'))}}});calculate()
 }
 const search=document.querySelector('#guide-search');if(search)search.addEventListener('input',()=>{const q=search.value.toLowerCase().trim();let n=0;document.querySelectorAll('.guide-card').forEach(c=>{c.hidden=!c.textContent.toLowerCase().includes(q);if(!c.hidden)n++});document.querySelector('#guide-empty').hidden=n>0});
}
