{
const $=id=>document.getElementById(id),ids=["spool","grams","purge","hours","watts","tariff","printer","life","mins","wage","fail","pack","margin"];
const start=Object.fromEntries(ids.map(i=>[i,$(i).value])),KEY="geeklytic-calc-1";
const inr=n=>"₹"+n.toLocaleString("en-IN",{maximumFractionDigits:n<10?1:0});
const col=["#eef3fb","#ffd166","#5aa9ff","#1fd9c0","#ff6b5e","#8b9bb8","#b7f5ea"];
function price(v){
  const filament=(v.grams+v.purge)/1000*v.spool,power=v.watts/1000*v.hours*v.tariff,machine=v.printer/v.life*v.hours;
  const failed=(filament+power+machine)*(v.fail/100)/(1-v.fail/100),labour=v.mins/60*v.wage;
  const cost=filament+power+machine+labour+failed+v.pack,total=cost/(1-v.margin/100);
  return {total,parts:[["Filament",filament],["Electricity",power],["Printer wear",machine],["Your time",labour],["Failed prints",failed],["Packing",v.pack],["Profit",total-cost]]};
}
function draw(){
  const v=Object.fromEntries(ids.map(i=>[i,$(i).valueAsNumber]));
  const bad=ids.find(i=>!Number.isFinite(v[i])||v[i]<0||(i==="life"&&v[i]===0)||((i==="fail"||i==="margin")&&v[i]>95));
  $("err").textContent=bad?"Check “"+$(bad).labels[0].textContent.trim()+"”. Percentages go up to 95.":"";
  if(bad)return;
  try{localStorage.setItem(KEY,JSON.stringify(Object.fromEntries(ids.map(i=>[i,$(i).value]))))}catch{}
  const r=price(v);$("total").textContent=inr(r.total);
  $("parts").innerHTML=r.parts.map(([n,x],i)=>`<li><i style="background:${col[i]}"></i>${n}<b>${inr(x)}</b></li>`).join("");
  const N=46;let s="",ends=[],a=0;for(const [,x] of r.parts){a+=r.total?x/r.total:0;ends.push(a)}
  for(let k=0;k<N;k++){const t=(k+.5)/N;let i=ends.findIndex(e=>t<=e);if(i<0)i=6;
    const w=62+34*Math.sin(t*4.4+.35)+(t>.9?(t-.9)*150:0),y=300-k*6.1;
    s+=`<rect x="${110-w}" y="${y}" width="${2*w}" height="5.5" rx="2.75" fill="${col[i]}"/>`}
  $("vase").innerHTML='<rect x="4" y="307" width="212" height="9" rx="2" fill="#46536e"/>'+s;
}
try{const o=JSON.parse(localStorage.getItem(KEY)||"{}");ids.forEach(i=>{if(o[i]!=null)$(i).value=o[i]})}catch{}
ids.forEach(i=>$(i).addEventListener("input",draw));
$("reset").addEventListener("click",()=>{ids.forEach(i=>$(i).value=start[i]);draw()});
draw();
}
