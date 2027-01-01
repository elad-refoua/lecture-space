
(() => {
 'use strict';
 const K=window.JourneyKit,{T,V}=K,PI=Math.PI,RAD=PI/180;
 const D={R:8,cy:1.2,slit:{x:1.7,z1:2.9,sill:1.34},well:{r:3.44,inner:3.04,h:.92},model:{y:.36,scale:1.17},
  door:{w:1.3,h:3.4},way:{z0:8,z1:14.1,drop:1.05,top:9,bottom:11.7,steps:6,gate:13.2},
  niche:{at:[4.91,-5.27],w:.52,sill:.72,top:1.75,deep:1.12},
  ribs:[-122,-99,-68,-37,37,68,99,122]};
 const floorAt=z=>z<=D.way.top?0:z>=D.way.bottom?-D.way.drop:-D.way.drop*Math.min(D.way.steps,Math.floor((z-D.way.top)/(D.way.bottom-D.way.top)*D.way.steps)+1)/D.way.steps;
 const slope=z=>-D.way.drop*K.clamp((z-D.way.top)/(D.way.bottom-D.way.top));
 const STARS=[['Darwin',1859,'roots',52,28],['James',1890,'roots',31.6,28],['Freud',1900,'author',25,53],['Watson',1913,'actor',16.5,35],['Murray',1932,'author',3.9,53],['Skinner',1938,'actor',0,35],
  ['Allport',1940,'actor',-1.3,31],['Rogers',1945,'agent',-4.6,44],['Cattell',1950,'actor',-7.9,35],['Maslow',1954,'agent',-10.5,44],['Eysenck',1957,'actor',-12.5,31],['Erikson',1959,'author',-13.8,53],
  ['Kelly',1963,'agent',-16.5,44],['Bandura',1963,'agent',-16.5,40],['Beck',1964,'agent',-17.1,47],['Mischel',1968,'agent',-19.7,40],['Bowlby',1969,'author',-20.4,53],['Costa & McCrae',1987,'actor',-32.3,35],
  ['Buss',1989,'roots',-33.6,28],['Young',1990,'agent',-34.2,44],['McAdams',1993,'author',-36.2,53],['Haidt',2006,'roots',-44.8,28],['Dweck',2017,'agent',-52,44]]
  .map(([name,year,group,az,el])=>({name,year,group,az,el}));
 const onDome=(az,el,r=D.R)=>V(Math.sin(az*RAD)*Math.cos(el*RAD)*r,D.cy+Math.sin(el*RAD)*r,Math.cos(az*RAD)*Math.cos(el*RAD)*r);
 for(const s of STARS)s.at=onDome(s.az,s.el).toArray();
 const LENS=44,WIDE=16/9;
 const STOPS={
  dial:{label:'מעל המודל',eye:[0,3.05,6.6],to:[0,1.5,-1.6],turn:14,fov:48,page:[.437,.40,3.6,.50],plate:[.78,-.76,3.2],object:[0,.5,0]},
  table:{label:'השולחן',eye:[-4.9,1.62,3.75],to:[-6.3,1.22,1.4],turn:22,page:[.33,.08,2.2,.6],plate:[.8,-.72,1.9],object:[-6.3,.8,1.4],yaw:-160},
  hoist:{label:'המשקולת ושני החבלים',eye:[-3.99,1.7,-1.61],to:[-6.68,1.35,-2.7],turn:23,page:[.33,.06,2.2,.6],plate:[.8,-.72,1.9],object:[-6.68,0,-2.7],yaw:67,stock:'two-routes'},
  basin:{label:'קערת המים',eye:[3.82,1.9,5.26],to:[2.4,1.3,3.3],turn:21,page:[.35,.1,2,.58],plate:[.8,-.7,1.75],object:[2.53,0,3.48],yaw:36,stock:'x-4'},
  houses:{label:'בתי מזג האוויר',eye:[4.23,1.65,-.75],to:[7.09,1.6,-1.25],turn:23,page:[.33,.06,2.2,.6],plate:[.8,-.72,1.9],object:[7.09,1.6,-1.25],yaw:-80,stock:'daily-needs'},
  prism:{label:'המנסרה והקיר',eye:[2.93,1.65,-3.14],to:[4.91,1.5,-5.27],turn:23,page:[.33,.06,2.2,.6],plate:[.8,-.72,1.9],object:[4.91,0,-5.27],yaw:-43,stock:'met-by-another'},
  bells:{label:'ארבעת הפעמונים',eye:[-2.59,1.6,-3.43],to:[-4.33,1.9,-5.75],turn:23,page:[.33,-.02,2.2,.6],plate:[.8,-.74,1.9],object:[-4.33,0,-5.75],yaw:37,stock:'modes'},
  shell:{label:'הכיפה המנוקבת',eye:[0,2.4,-4.6],to:[0,5.2,6.6],turn:0,page:[0,-.52,3.6,.44],plate:[.6,-.72,3],object:[0,0,0],stock:'three-selves'}};
 function solve(s,dir='rtl'){
  const side=dir==='ltr'?-1:1,e=V(...s.eye),f=V(...s.to).sub(e),far=f.length(),fov=s.fov||LENS,ty=Math.tan(fov/2*RAD),tx=ty*WIDE;
  f.applyAxisAngle(V(0,1,0),-s.turn*RAD*side).normalize();
  const r=V().crossVectors(f,V(0,1,0)).normalize(),u=V().crossVectors(r,f),place=([a,b,d])=>e.clone().addScaledVector(f,d).addScaledVector(r,a*side*tx*d).addScaledVector(u,b*ty*d);
  const c=place(s.page),q=place(s.plate),flat=Math.atan2(-f.x,-f.z),yaw=p=>p===c?flat:Math.atan2(e.x-p.x,e.z-p.z)   ,n=v=>v.toArray().map(x=>+x.toFixed(3));
  return {eye:n(e),aim:n(e.clone().addScaledVector(f,far)),fov,sheet:{at:n(c),yaw:+yaw(c).toFixed(4),width:+(s.page[3]*2*tx*s.page[2]).toFixed(3)},plate:[...n(q),+yaw(q).toFixed(4)]}
 }
 window.ObservatoryPlan={D,STARS,STOPS,solve,onDome,floorAt,slope,RAD}
})();
