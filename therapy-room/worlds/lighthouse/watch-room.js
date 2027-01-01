
window.JourneyObjects['watch-room']={create(){
 const L=window.JourneyLighthouse,{T}=window.JourneyKit,root=new T.Group(),room=new T.Group();room.position.set(L.plan.TOWER[0],L.plan.Y.watch,L.plan.TOWER[1]);room.visible=false;root.add(room);
 return L.stand('watch',{root,parts:{room},footprint:{r:3,h:24},focus:[10,14,-12],cue(){},step(){},update(){}})
}};
