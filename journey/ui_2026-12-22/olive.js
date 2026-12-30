
(function () {
  'use strict';
  window.createAtriumTree = function createAtriumTree(THREE) {
    const tree = new THREE.Group();
    tree.name = 'Courtyard olive';
    const V = (x,y,z) => new THREE.Vector3(x,y,z);
    const C = hex => new THREE.Color(hex);
    const tau = 2 * Math.PI;
    let seed = 182133;
    function rand() {
      seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    const range = (a,b) => a + (b-a) * rand();
    const blend = (a,b,t) => a.clone().lerp(b,t);
    const side = a => V(-Math.sin(a),0,Math.cos(a));
    const az = (a,r,h=0) => V(r*Math.cos(a),h,r*Math.sin(a));
    const sun = V(-9,16,7).normalize();
    const up = V(0,1,0);
    function batch(name, material) {
      const pos = [], rgb = [], idx = [];
      return {
        vertex(p,c) {
          pos.push(p.x,p.y,p.z);
          rgb.push(c.r,c.g,c.b);
          return pos.length/3-1;
        },
        indices(...values) { idx.push(...values); },
        finish() {
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(pos,3));
          g.setAttribute('color', new THREE.Float32BufferAttribute(rgb,3));
          g.setIndex(idx);
          g.computeVertexNormals();
          g.computeBoundingSphere();
          const mesh = new THREE.Mesh(g,new THREE.MeshStandardMaterial(material));
          mesh.name = name;
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          tree.add(mesh);
        }
      };
    }
    const wood = batch('Heartwood and shoots', {
      vertexColors:true,roughness:0.91,metalness:0,emissive:0x160e08
    });
    const leaves = batch('Olive leaves', {
      vertexColors:true,roughness:0.78,metalness:0,side:THREE.DoubleSide,emissive:0x1c230f
    });
    const dark = C(0x523326), bark = C(0xac7343), pale = C(0xd99e60);
    function limb(rows,steps,sides,twist=0.48) {
      const pts = rows.map(r=>V(r[0],r[1],r[2]));
      const radii = rows.map(r=>r[3]);
      const curve = new THREE.CatmullRomCurve3(pts,false,'centripetal');
      const phase = tau * rand();
      const bands = Array.from({length:sides},()=>range(-0.095,0.095));
      let axis, last;
      for(let i=0; i<=steps; i++) {
        const t=i/steps, p=curve.getPoint(t), dir=curve.getTangent(t);
        const q=t*(radii.length-1), k=Math.min(radii.length-2,Math.floor(q));
        const radius=radii[k]+(radii[k+1]-radii[k])*(q-k);
        if(!axis) axis=Math.abs(dir.y)>0.85?V(1,0,0):up.clone();
        axis.addScaledVector(dir,-axis.dot(dir)).normalize();
        const other=dir.clone().cross(axis);
        let first;
        for(let j=0; j<sides; j++) {
          const a=tau*j/sides+phase+twist*t;
          const grain=Math.cos(5*a-3.1*t+phase)*0.09+Math.sin(3*a+phase*0.5+1.7*t)*0.062+bands[j];
          const normal=axis.clone().multiplyScalar(Math.cos(a)).addScaledVector(other,Math.sin(a));
          const pt=p.clone().addScaledVector(normal,radius*(1+grain));
          const light=0.39 + grain*1.31 + normal.dot(sun)*0.16 + 0.14*t;
          const tone=blend(dark,bark,Math.max(0,light)).lerp(pale,Math.max(0,grain)*0.57);
          tone.multiplyScalar(0.62 + Math.min(1,Math.max(0,p.y)*1.6)*0.38);
          const id=wood.vertex(pt,tone);
          if(j===0)first=id;
          if(i && j)wood.indices(last+j-1,last+j,id-1, id-1,last+j,id);
        }
        if(i)wood.indices(last+sides-1,last,first+sides-1, first+sides-1,last,first);
        last=first;
      }
      const cap=wood.vertex(pts[pts.length-1],bark);
      for(let i=0;i<sides;i++)wood.indices(last+i,last+(i+1)%sides,cap);
    }
    limb([
      [0,-0.12,0,0.44],[-0.06,0.20,0.04,0.31],[-0.12,0.61,0.05,0.235],
      [0.05,1.11,0.04,0.211],[0.03,1.47,-0.06,0.183],[-0.24,1.90,-0.08,0.158],
      [-0.17,2.30,0.02,0.12],[0.08,2.69,-0.04,0.106],[0.1,3.07,-0.24,0.084],
      [-0.14,3.48,-0.31,0.067],[-0.39,3.95,-0.10,0.052],[-0.2,4.42,0.07,0.033],
      [-0.27,4.75,-0.01,0.012]
    ],36,19,1.67);
    limb([
      [-0.11,0.7,0.05,0.165],[0.22,1.08,0.13,0.164],[0.57,1.37,0.26,0.137],
      [0.78,1.90,0.21,0.122],[0.79,2.29,-0.02,0.095],[1.13,2.77,-0.08,0.079],
      [1.28,3.2,-0.14,0.05],[1.62,3.55,-0.34,0.018]
    ],19,12,1.07);
    limb([
      [0.03,1.18,-0.03,0.144],[-0.37,1.53,0.16,0.132],[-0.79,1.73,0.22,0.108],
      [-1.08,2.11,0.35,0.093],[-1.23,2.37,0.66,0.068],[-1.52,2.94,0.73,0.02]
    ],15,11);
    limb([
      [-0.22,1.79,-0.05,0.11],[-0.37,2.01,-0.44,0.095],[-0.3,2.14,-0.86,0.085],
      [-0.45,2.63,-1.20,0.067],[-0.8,3.01,-1.43,0.018]
    ],13,10);
    limb([
      [-0.20,2.21,-0.02,0.093],[-0.31,2.55,0.43,0.079],[-0.19,2.81,0.76,0.06],
      [-0.41,3.32,1.16,0.034],[-0.36,3.72,1.37,0.012]
    ],14,9);
    for(let i=0;i<9;i++) {
      const a=(i+range(-0.16,0.16))*tau/9;
      const r=range(0.78,1.16), v=az(a+range(-0.28,0.28),r,-0.022);
      const k=az(a-0.12,r*0.63,range(0.045,0.096));
      const j=az(a,0.28,range(0.15,0.29));
      limb([[-0.07,range(0.38,0.69),0.03,0.135],[j.x,j.y,j.z,0.131],
        [k.x,k.y,k.z,0.057],[v.x,v.y,v.z,0.014]],8,7);
    }
    function crown(p) {
      const r=Math.hypot(p.x,p.z);
      if(r>2.45) {
        const f=(2.45+0.19*Math.tanh((r-2.45)/0.19))/r;
        p.x*=f; p.z*=f;
      }
      if(p.y>5.14)p.y=5.14+0.16*Math.tanh((p.y-5.14)/0.16);
      if(p.y<2.49)p.y=2.49-0.12*Math.tanh((2.49-p.y)/0.12);
      return p;
    }
    const foliage=[0x487054,0x68874d,0x86a359,0xa8b863,0xb4c98b,0xe9bc5e].map(C);
    function leaf(p,angle,tilt,length,tone) {
      const along=az(angle,Math.cos(tilt)*length,Math.sin(tilt)*length);
      const width=side(angle).multiplyScalar(length*range(0.188,0.279));
      width.y=range(-0.142,0.142)*length;
      const tip=p.clone().add(along).addScaledVector(width,range(-0.32,0.32));
      const base=p.clone().lerp(tip,range(0.39,0.53));
      const spine=base.clone().addScaledVector(up,length*0.102);
      const a=leaves.vertex(crown(p),tone.clone().multiplyScalar(0.68));
      const b=leaves.vertex(crown(base.clone().add(width)),tone);
      const c=leaves.vertex(crown(spine),tone.clone().multiplyScalar(1.15));
      const d=leaves.vertex(crown(tip),tone.clone().lerp(foliage[4],0.135));
      const e=leaves.vertex(crown(base.clone().sub(width)),tone.clone().multiplyScalar(0.86));
      leaves.indices(a,b,c, b,d,c, d,e,c, e,a,c);
    }
    function pad(from,elbow,to,spread,rise,hue) {
      const start=V(...from), bend=V(...elbow), center=V(...to);
      const heading=Math.atan2(center.z-bend.z,center.x-bend.x);
      const base=center.clone().sub(az(heading,0.21,0.22));
      const stem=blend(bend,base,0.57).addScaledVector(side(heading),range(-0.105,0.105));
      stem.y-=0.058;
      const thick=Math.min(0.071,0.028+start.distanceTo(base)*0.021);
      const pack=(p,r)=>[p.x,p.y,p.z,r];
      limb([pack(start,thick),pack(bend,thick*0.69),pack(stem,thick*0.47),pack(base,0.017)],10,7);
      const slant=range(-0.25,0.25);
      for(let j=0;j<8;j++) {
        const theta=heading+j*2.39996+range(-0.26,0.26);
        const reach=spread*Math.sqrt((j+0.9)/8);
        const aim=az(theta,reach*0.80,range(-0.08,0.09)+rise*(0.37-reach/spread*0.57));
        aim.addScaledVector(side(heading),-0.22*aim.dot(side(heading)));
        aim.y+=slant*aim.z;
        const end=crown(center.clone().add(aim));
        const pivot=blend(base,end,0.46).addScaledVector(side(theta),range(-0.067,0.067));
        pivot.y-=0.041;
        limb([pack(base,0.016),pack(pivot,0.011),pack(end,0.005)],4,4);
        const warmth=rand();
        const shootTone=blend(foliage[hue],foliage[hue+1],warmth);
        for(let k=0;k<4;k++) {
          const growth=theta+range(-0.49,0.49)+(k-1.5)*1.25;
          const dist=range(0.17,0.34);
          const root=blend(pivot,end,(k+1)*0.25);
          const sprig=crown(root.clone().add(az(growth,dist,range(-0.16,rise*0.69))));
          const tip=wood.vertex(sprig,bark);
          const cross=side(growth).multiplyScalar(0.006);
          const a=wood.vertex(root.clone().add(cross),dark);
          const b=wood.vertex(root.clone().sub(cross),dark);
          const c=wood.vertex(root.clone().addScaledVector(up,0.007),bark);
          wood.indices(tip,a,b,tip,b,c,tip,c,a);
          const lit=0.57+0.25*sprig.y/5.3+0.11*sprig.dot(sun)+range(-0.05,0.06);
          for(let m=0;m<13;m++) {
            const t=(m+0.5)/13;
            const petiole=blend(root,sprig,t).addScaledVector(up,Math.sin(t*Math.PI)*0.019);
            const facing=growth+(m%2?1:-1)*range(0.31,1.69)*(1.12-0.56*t);
            const incline=range(-0.78,0.71)+0.15*Math.sin(m*3.21);
            const len=range(0.129,0.237)*(1-0.11*t);
            const idx=(t>0.58 && rand()<0.048)?5:Math.floor(range(0,5));
            const color=blend(shootTone,foliage[idx],idx===5?0.82:range(0.13,0.55));
            color.multiplyScalar(Math.max(0.46,lit*(0.78+t*0.28)+range(-0.09,0.1)));
            leaf(petiole,facing,incline,len,color);
          }
        }
      }
    }
    pad([-.99,2.00,.31],[-1.40,2.18,.16],[-2.02,2.81,.21],.72,.38,1);
    pad([-1.18,2.33,.61],[-1.20,2.69,1.08],[-1.36,2.91,1.51],.73,.39,1);
    pad([.63,1.51,.26],[.89,2.13,.98],[1.13,2.84,1.37],.80,.38,0);
    pad([.78,1.95,.18],[1.40,2.27,.37],[1.94,2.97,.55],.76,.33,1);
    pad([-.30,2.15,-.89],[.06,2.42,-1.49],[.57,2.86,-1.94],.81,.36,0);
    pad([-.43,2.60,-1.18],[-.91,2.69,-1.31],[-1.26,3.12,-1.58],.73,.34,1);
    pad([-.23,1.88,-.07],[-.84,2.55,-.44],[-1.68,3.45,-.81],.80,.46,2);
    pad([-1.09,2.12,.37],[-1.52,2.93,.73],[-1.72,3.45,.91],.65,.41,2);
    pad([-.20,2.80,.76],[.15,3.18,1.29],[.42,3.58,1.99],.84,.41,1);
    pad([-.40,3.27,1.10],[-.58,3.36,1.42],[-.68,3.64,1.77],.73,.39,2);
    pad([1.09,2.72,-.06],[1.27,3.22,-.74],[1.61,3.53,-1.30],.78,.43,1);
    pad([1.23,3.06,-.12],[1.57,3.36,-.23],[1.98,3.62,-.39],.61,.44,2);
    pad([.10,2.99,-.19],[.33,3.25,-.97],[.15,3.86,-1.73],.82,.43,1);
    pad([.80,2.22,.03],[.93,2.93,.68],[1.37,3.76,1.08],.66,.34,1);
    pad([-.14,3.46,-.31],[-.71,3.72,-.48],[-1.42,4.13,-.43],.79,.43,2);
    pad([-.20,2.52,.40],[-.68,3.43,.66],[-1.09,4.08,.75],.71,.41,1);
    pad([-.36,3.87,-.11],[-.64,4.03,-.61],[-.81,4.42,-1.06],.72,.44,2);
    pad([.08,3.02,-.23],[.55,3.63,-.71],[.96,4.13,-.89],.79,.38,1);
    pad([1.11,2.74,-.09],[1.16,3.78,.08],[1.43,4.26,.32],.65,.37,2);
    pad([-.26,3.69,-.2],[.25,3.88,.15],[.61,4.38,1.00],.77,.41,2);
    pad([-.36,3.94,-.09],[-.46,4.31,.42],[-.36,4.57,.87],.74,.38,2);
    pad([-.39,3.95,-.10],[.17,4.37,-.48],[.51,4.63,-.52],.73,.42,2);
    pad([-.22,4.41,.07],[-.25,4.58,.04],[-.32,4.91,-.03],.75,.33,3);
    wood.finish();
    leaves.finish();
    return tree;
  };
})();
