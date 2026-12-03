const assert=require('node:assert/strict'),Ops=require('../site/assets/ops.js');
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7, a+' != '+b);
const cases=[
 ['order-profit',{sale:65,discount:10,paid:4,cogs:24,ship:6,pack:2,fee:3,returnRate:8,returnLoss:18},27.185],
 ['free-shipping',{margin:40,fee:3,shipping:6,handling:2,target:10,basket:40},18/.37],
 ['return-cost',{orders:500,rate:8,freight:5,handling:3,loss:12},800],
 ['fuel-surcharge',{base:120,rate:15,other:20,shipments:10},1580],
 ['logistics-unit-cost',{units:100,loss:5,freight:250,pack:80,storage:120,other:50},500/95],
 ['import-margin',{landed:24,sale:45,fee:12,fulfillment:4,target:25},11.6],
 ['fcl-lcl',{cbm:12,tonnes:8,rate:95,lcl:360,fcl:1600,other:280},1500],
 ['air-sea',{air:2200,sea:850,airDays:6,seaDays:28,daily:25},1550],
 ['cargo-insurance',{value:10000,rate:.6,minimum:40,fees:8},68],
 ['warehouse-space',{capacity:240,occupied:180,planned:30},87.5],
 ['storage-cost',{positions:30,days:20,rate:.65,moves:60,moveRate:2,fixed:50},560],
 ['reorder-point',{demand:14,lead:12,safety:35,stock:140,incoming:30,backorders:15},203],
 ['fulfillment-cost',{orders:400,storage:320,pick:1.2,pack:.8,ship:4.5,other:.3},7.6],
 ['transport-emissions',{mass:2,distance:500,factor:.1,units:200},100],
 ['logistics-converter',{cm:40,kg:10,m3:1},40/2.54],
 ['delay-cost',{actual:12,free:7,rate:85,units:2,other:60},910]
];
for(const [k,v,expected] of cases)close(Ops[k](v)[0],expected);
assert.equal(Ops['free-shipping']({margin:3,fee:3,shipping:6,handling:2,target:10,basket:40})[0],null);
assert.equal(Ops['logistics-unit-cost']({units:100,loss:100,freight:100,pack:0,storage:0,other:0})[0],null);
const im=Ops.importRows([{qty:100,unit:10,mass:.5,volume:.01,duty:100},{qty:60,unit:20,mass:1.5,volume:.03,duty:150}],900,'volume');
close(im.reduce((s,r)=>s+r.total,0),3350);close(im[0].allocation,900/2.8);
assert.deepEqual(Ops.quoteRows([{base:1200,extras:200,insurance:40,other:150},{base:1100,extras:300,insurance:65,other:100}]),[1590,1565]);
const pack=Ops.packingRows([{qty:12,mass:6,l:40,w:30,h:25},{qty:5,mass:9,l:50,w:35,h:30}]);close(pack.reduce((a,b)=>a+b.gross,0),117);close(pack.reduce((a,b)=>a+b.vol,0),.6225);
console.log('16 calculators and 3 multi-line models passed');
