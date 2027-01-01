'use strict';
const continuations=['02 03','07g 07h','11p 11c','14 15','25b 25c','25f 25g','27 28'];
function walkBetween(a,b){
 return !continuations.some(pair=>pair===a.id+' '+b.id||pair===b.id+' '+a.id)
}
const gallery=$('#stations');
