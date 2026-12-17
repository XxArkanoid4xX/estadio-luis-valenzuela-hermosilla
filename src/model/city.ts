import * as T from 'three';
import { MeshBatch, metal } from './mesh.ts';
import { STREET,type Point } from './layout.ts';

function seed(x:number,z:number) {
  const n=Math.sin(x*12.9898+z*71.363)*43758.5453;
  return n-Math.floor(n);
}

function landscaping() {
  const ground=new MeshBatch(),paint=new MeshBatch(),urban=new MeshBatch(),trunks=new MeshBatch();
  const street=STREET+.035;
  const slab=(x:number,z:number,width:number,depth:number,color:string,offset=0)=>ground.box([x,street+offset,z],[width,.11,depth],color);
  slab(-135,0,161,152,'#b4a48f');
  slab(130,0,147,152,'#b5a794');
  slab(0,-136,430,126,'#b2a68f');
  slab(0,139,430,130,'#b7a68f');
  ground.box([0,-.18,0],[115,.25,143],'#b5ad91');
  ground.box([-53.9,2.08,0],[.65,4.62,137.8],'#adafa1');
  ground.box([55.9,2.12,0],[.63,4.61,139],'#acada0');
  ground.box([0,2.10,67.5],[109.9,4.60,.72],'#a9aa9d');
  ground.box([0,2.10,-67.5],[109.9,4.60,.71],'#a9aa9d');
  const streetLines=[
    [-68,0,9.6,197],[-171,0,8.2,195],[0,-76,316,8.4],[0,78,321,8.6],
    [73,0,5.8,198],[130,0,8.5,196],[-106,-112,8.3,67],[31,-121,8.3,85],
    [-3,117,392,7.6],
  ];
  streetLines.forEach(([x,z,w,d])=>{
    slab(x,z,w,d,'#6c7067',.10);
    const longZ=d>w;
    const long=longZ?d:w;
    for(let a=-long*.5+4;a<long*.5-4;a+=7.5){
      if(longZ)paint.box([x,street+.161,z+a],[.075,.012,3.1],'#d1c9ab');
      else paint.box([x+a,street+.161,z],[3.1,.012,.075],'#d1c9ab');
    }
  });
  for(const z of [-70,70])for(let i=0;i<8;i++){
    paint.box([-72.2+i*1.16,street+.164,z],[.52,.014,2.75],'#d9d6c1');
  }

  // Parque Schneider. Se bosquejan la trama de senderos y la vegetación vistas en la imagen aérea.
  slab(-119.5,-4,88.5,112.5,'#c3b3a0',.08);
  const grove=new MeshBatch();
  // The park reaches the shaded frontage via its eastern walk, on the street datum.
  for (let step = 0; step < 4; step++) {
    const x = -92 + step * 2.95;
    const level = .115 - step * .022;
    grove.box([x, street + level, 7.4],[3.05,.14,9.5],'#c2b6a4');
    grove.box([x, street + level + .055, 2.45],[3,.16,.31],'#b3a58e');
  }
  for (const z of [2.2,12.8]) {
    grove.box([-91,street+.132,z],[7.4,.12,2.64],'#899471');
    grove.box([-88.1,street+.36,z],[1.04,.48,1.04],'#bcb099');
  }
  for(const [x,z,w,d] of [[-143,-29,31,32],[-112,-28,24,26],[-133,17,32,28],[-97,15,20,26],[-116,35,32,13],[-92,-31,24,23]]) {
    grove.box([x,street+.136,z],[w,.06,d],'#7c8966');
  }
  const paths:ReadonlyArray<readonly [number,number,number,number]>=[
    [-157,-40,-109,6],[-109,6,-87,36],[-160,35,-109,6],[-109,6,-87,-41],[-119,-57,-109,6],[-119,53,-109,6],
  ];
  for(const [x1,z1,x2,z2] of paths){
    const angle=Math.atan2(x2-x1,z2-z1);
    grove.box([(x1+x2)/2,street+.178,(z1+z2)/2],[2.45,.039,Math.hypot(x2-x1,z2-z1)],'#cec3af',angle);
  }

  const trees:{position:Point;scale:number;color:string}[]=[];
  const foliage=['#365741','#527558','#617c4b','#55735b','#64825d'];
  for(let x=-153;x<=-85;x+=6.8)for(let z=-48;z<=46;z+=7.4) {
    const f=seed(x,z), v=seed(z,x);
    if(f<.23||Math.abs(x+109-(z-6)*.45)<3)continue;
    const px=x+(v-.5)*4,pz=z+(f-.5)*5, height=3.1+v*2.25;
    trunks.beam([px,street,pz],[px,street+height,pz],.089,'#645c50');
    trees.push({position:[px,street+height,pz],scale:1.11+f*1.05,color:foliage[Math.floor(v*foliage.length)]});
    trees.push({position:[px-1.14,street+height*.88,pz+.67],scale:.95+v*.75,color:foliage[Math.floor(f*foliage.length)]});
  }
  for(const [x,z] of [[-63,-67],[-63,66],[-63,42],[68,14],[65,-36],[104,66],[-90,-75],[-147,72],[78,-67]]){
    trunks.beam([x,street,z],[x,street+3.65,z],.11,'#645c50');
    trees.push({position:[x,street+3.7,z],scale:1.9,color:'#4d6d4d'});
  }
  const leaves=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:1}),trees.length);
  const object=new T.Object3D();
  trees.forEach(({position,scale,color},index)=>{
    object.position.set(...position);
    object.scale.set(scale,scale*.82,scale);
    object.updateMatrix();
    leaves.setMatrixAt(index,object.matrix);
    leaves.setColorAt(index,new T.Color(color));
  });
  leaves.computeBoundingSphere();

  // Canchas del costado oriente y el volumen del polideportivo vecino.
  for(const z of [-42,-9,24]) {
    slab(96.5,z,26.6,28.4,'#4a829a',.081);
    const y=street+.148;
    paint.box([96.5,y,z],[22.3,.015,.075],'#d7e4da');
    for(const sign of [-1,1]){
      paint.box([96.5+sign*11.15,y,z],[.076,.015,25.6],'#d7e4da');
      paint.box([96.5,y,z+sign*12.8],[22.3,.015,.075],'#d7e4da');
      urban.beam([96.5,street,z+sign*12.2],[96.5,street+3.28,z+sign*12.2],.055,'#aeb7ae');
    }
  }
  urban.box([96,street+3.7,58.5],[29.6,7.4,25.6],'#a49780');
  urban.box([96,street+7.59,57.9],[30.2,.55,26.8],'#c7bfa9');
  urban.box([80.9,street+1.18,57.9],[.45,2.34,8.3],'#67746c');
  for (let n = 0; n < 7; n++) {
    const z = 48 + n * 3.45;
    urban.box([80.58,street+5.26,z],[.12,1.45,2.75],'#4e6561');
    urban.box([80.45,street+5.26,z-.93],[.15,1.64,.12],'#c3b9a9');
  }
  for (let step = 0; step < 3; step++) {
    urban.box([78.45 + step * .48,street + .065 + step * .057,57.9],[.98,.14,9.3],'#aaa493');
  }

  const wall=['#b5a68f','#c2b49d','#b1a494','#bdad91','#a79a86'];
  const roof=['#b0a18c','#958471','#b98f7c','#b4ac9b','#ddd0b4'];
  for(const region of [-1,1]) {
    for(let row=0;row<4;row++)for(let i=0;i<19;i++){
      const x=-166+i*16.2+4.1*(row%2),z=region*(87+row*12);
      if(row===2&&Math.abs(x)<16)continue;
      if(region===1&&row<2&&x>48&&x<128)continue;
      const f=seed(x,z),g=seed(z,x),w=8.5+f*4.0,d=7.2+g*2.75,h=2.6+f*2.4;
      urban.box([x,street+h*.5,z],[w,h,d],wall[Math.floor(f*wall.length)]);
      urban.box([x,street+h+.15,z],[w+.41,.30,d+.37],roof[Math.floor(g*roof.length)]);
      urban.box([x-w*.51,street+h*.63,z-.74],[.14,.84,1.5],'#626a62');
      urban.box([x+.72,street+h*.44,z+d*.506],[1.35,1.32,.11],'#636f65');
      if(g>.72){
        urban.box([x-w*.28,street+h+.52,z],[2.9,.6,3.65],wall[Math.floor(g*wall.length)]);
      }
    }
  }
  for(let i=0;i<10;i++) {
    const d=-63+i*13.4;
    trunks.beam([-76.6,street,d],[-76.6,street+4.8,d],.06,'#6d7868');
    trunks.beam([-76.6,street+4.8,d],[-74.8,street+5.0,d],.045,'#6d7868');
    trunks.box([-74.75,street+4.94,d],[.43,.17,.24],'#a6aa93');
  }

  const group=new T.Group();
  group.add(ground.mesh(undefined,false),paint.mesh(undefined,false),grove.mesh(undefined,false),urban.mesh(),
    trunks.mesh(metal,false),leaves);
  return group;
}

export function buildCity() {
  const mountains=new T.PlaneGeometry(1320,1320,96,96);
  mountains.rotateX(-Math.PI/2);
  const pos=mountains.getAttribute('position'),tints:number[]=[];
  const low=new T.Color('#b7a28c'),high=new T.Color('#9b7d65'),tone=new T.Color();
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),radius=Math.hypot(x*.94,z);
    const valley=T.MathUtils.smoothstep(radius,222,457);
    const east=Math.exp(-((x-336)*(x-336))/25000)*(54+21*Math.sin(z*.014)+10*Math.sin(z*.035));
    const west=Math.exp(-((x+405)*(x+405))/34000)*(38-16*Math.cos(z*.017));
    const north=Math.exp(-((z+430)*(z+430))/42000)*(52+15*Math.sin(x*.023));
    const erosion=Math.sin(x*.047+z*.021)*3.4+(seed(x,z)-.5)*5.1;
    const y=-2.2+valley*Math.max(0,east+west+north+erosion);
    pos.setY(i,y);
    tone.copy(low).lerp(high,T.MathUtils.clamp(valley*.6+Math.sin(x*.069-z*.035)*valley*.25,0,1));
    tints.push(tone.r,tone.g,tone.b);
  }
  mountains.setAttribute('color',new T.Float32BufferAttribute(tints,3));
  mountains.computeVertexNormals();
  const group=new T.Group();
  group.add(new T.Mesh(mountains,new T.MeshStandardMaterial({vertexColors:true,roughness:1})),landscaping());
  return group;
}
