
window.JourneyObjects['table-den']={create(){
 const H=window.JourneyHosting,m=H.matter(),{T,V,PI,M,U,batch,sheet,slab,lathe,rod,contact,std,weave}=m,{mix,clamp}=H.plan,root=new T.Group(),X=-6.55,Z=-3.1,L=.88,D=.45,TOP=.77,lamp={value:1};
 const cloth=std({map:weave.map,normalMap:weave.normalMap,roughness:.97,side:T.DoubleSide},{uniforms:{lampK:Object.assign(lamp,{type:'float'})},mirror:`{vec3 w=ownP-vec3(${(X+.5).toFixed(2)},.16,${(Z+.2).toFixed(2)});float d=dot(w*vec3(.8,1.05,.8),w*vec3(.8,1.05,.8)),wv=.62+.5*ns(ownP.xy*vec2(160.,160.)+ownP.z*160.)+.25*(fb(ownP.xz*5.+ownP.y*3.)-.5);
   float fold=clamp((vColor.r/.485-.8)*5.,0.,1.);wv*=.35+.85*fold;float side=smoothstep(.55,.2,abs(normalize(ownN).y));totalEmissiveRadiance+=lampK*side*wv*(vec3(1.,.47,.13)*.30*exp(-d*9.)+vec3(1.,.42,.1)*.018*exp(-d*2.2));}`});
 const c=batch(cloth,{seed:71});
 const per=2*(2*L+2*D),at=s=>{s=((s%per)+per)%per;if(s<2*L)return [-L+s,D,0,1];s-=2*L;if(s<2*D)return [L,D-s,1,0];s-=2*D;if(s<2*L)return [L-s,-D,0,-1];s-=2*L;return [-L,-D+s,-1,0]},corner=s=>{let b=9;for(const q of [0,2*L,2*L+2*D,4*L+2*D,per])b=Math.min(b,Math.abs(s-q));return b};
 c.add(sheet((u,v)=>{const s=u*per,[x,z,nx,nz]=at(s),k=corner(((s%per)+per)%per),near=Math.exp(-((k/.11)**2)),y=TOP+.012-v*(TOP+.008),f=v*(.02+.024*Math.sin(s*11+1.5*Math.sin(s*2.3))+.009*Math.sin(s*27)+near*.045),dx=near*Math.sign(x)*.7,dz=near*Math.sign(z)*.7;return [X+x+(nx+dx)*f,Math.max(.004,y),Z+z+(nz+dz)*f,.9+.1*Math.sin(s*9)]},220,14,'#b9ae92'),{own:true,size:10,tone:0});
 c.add(sheet((u,v)=>[X+mix(-L,L,u),TOP+.012+.0025*Math.sin(u*25)*Math.sin(v*11),Z+mix(D,-D,v)],16,8,'#b9ae92'),{own:true,size:10,tone:0});const mesh=c.done(root,'cloth to the floor');contact(root,X,Z,1.35,.85);
 const cl=batch(M.clay,{seed:72});cl.add(lathe([[0,0],[.06,0],[.095,.05],[.1,.11],[.07,.18],[.045,.215],[.055,.245],[.049,.245],[.04,.215]],30),{at:[X-.55,TOP+.014,Z-.08],color:'#a9927a'});cl.add(new T.TorusGeometry(.05,.009,8,18,PI*1.1),{at:[X-.465,TOP+.15,Z-.08],turn:[0,0,-PI/2-.2],color:'#a9927a'});cl.done(root,'jug');
 const w=batch(M.wood,{seed:73}),cx=-7.45,cz=-1.2;for(const sx of [-1,1])for(const sz of [-1,1])w.add(rod(.017,sx<0?.92:.44,8),{at:[cx+sx*.18,sx<0?.46:.22,cz+sz*.18],color:'#6b5137',grain:1});w.add(slab(.42,.03,.42,.01),{at:[cx,.45,cz],color:'#7a5e40'});for(const y of [.62,.76,.88])w.add(slab(.018,.05,.36,.006),{at:[cx-.18,y,cz],color:'#7a5e40'});w.done(root,'chair');contact(root,cx,cz,.32);
 return H.stand('den',{root,parts:{cloth:mesh,glow:lamp},footprint:{r:1.2,h:1.1},focus:[X,.5,Z],cue(){},step(){},update(){}})
}};
