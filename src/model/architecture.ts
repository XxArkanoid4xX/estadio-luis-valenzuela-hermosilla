import * as T from 'three';
import { ROW_RUN, SECTORS, standPoint, STREET, type Point } from './layout.ts';
import { MeshBatch, metal } from './mesh.ts';

const steel='#687c78';
const moss='#577967';

function panel(label:string,background:string,foreground:string,width:number,height:number,point:Point,yaw:number) {
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=192;
  const context=canvas.getContext('2d')!;
  context.fillStyle=background;context.fillRect(0,0,768,192);
  context.fillStyle=foreground;
  context.textAlign='center';
  context.textBaseline='middle';
  context.font='700 57px system-ui';
  context.fillText(label,384,91,728);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const mesh=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshStandardMaterial({map,roughness:.81}));
  mesh.position.set(...point);
  mesh.rotation.y=yaw;
  return mesh;
}

export function buildArchitecture() {
  const group=new T.Group();
  const concrete=new MeshBatch(),frame=new MeshBatch(),deck=new MeshBatch(),screens=new MeshBatch(),glass=new MeshBatch();
  for(const sector of SECTORS){
    const {span,inner,outer,height,bays}=sector.roof;
    const roofAt=(u:number,d:number,dy=0)=>standPoint(sector,u,d,height+(d-inner)*.065+dy);
    const bay=2*span/bays;
    const rafter=(i:number)=>-span+bay*i;
    const columns=outer-(sector.id==='pacifico'?2.20:.9);
    for(let i=0;i<=bays;i++){
      const u=rafter(i);
      const base=standPoint(sector,u,columns,sector.id==='pacifico'?STREET-.12:3.55);
      const top=roofAt(u,columns,sector.id==='pacifico'?1.4:1.01);
      frame.beam(base,top,sector.id==='pacifico'?.145:.115,steel);
      frame.beam(roofAt(u,inner-.16),roofAt(u,outer+.22),.09,'#65736d');
      frame.beam(roofAt(u,inner+.05,-.57),roofAt(u,columns,-.57),.063,'#7b8981');
      for(let j=0;j<5;j++){
        const d0=T.MathUtils.lerp(inner,columns,j/5);
        const d1=T.MathUtils.lerp(inner,columns,(j+1)/5);
        frame.beam(roofAt(u,d0,-.56),roofAt(u,d1),.037,'#8a958b');
      }
      frame.beam(roofAt(u,columns,1.36),roofAt(u,inner+.30,-.05),.026,'#7e8b81');
      if(i===bays)continue;
      for(const d of [inner,inner+(outer-inner)*.4,outer-.25]){
        frame.beam(roofAt(u,d),roofAt(rafter(i+1),d),.107,steel);
      }
      for(let j=0;j<7;j++){
        const at=u+(j+.13)*bay/7,next=u+(j+.89)*bay/7;
        deck.quad(roofAt(at,inner,.027),roofAt(next,inner,.027),roofAt(next,outer,.027),roofAt(at,outer,.027),
          ['#acae9d','#bfc0ad','#a2aa9b','#8a998d'][(i+j)%4]);
      }
      // En Pacífico la celosía queda detrás de la plaza cubierta. En las
      // cabeceras el filtro coincide con el borde exterior del sombreadero.
      if(sector.id!=='andes'){
        const west=sector.id==='pacifico';
        const d=west?17.3:outer-.07;
        if(west&&(Math.abs(u+bay*.5-20)<4.1||Math.abs(u+bay*.5+42)<4.1))continue;
        for(let q=0;q<14;q++){
          const at=u+(q+.3)*bay/14,offset=.25*Math.sin(i*1.2+q*.79);
          const bottom=west?5.15:4.45,top=height-.52;
          screens.quad(standPoint(sector,at,d,bottom),standPoint(sector,at+.22,d,bottom),
            standPoint(sector,at+.21+offset,d-.1,top),standPoint(sector,at+offset,d-.1,top),
            ['#456550','#b1a15b','#748873','#9a9b81'][((i+q*13)%13)===0?1:q%3===0?3:q%2===0?0:2]);
        }
      }
    }
  }

  // Volumen de servicios en la tribuna principal y circulación bajo la cubierta.
  concrete.box([-55.4,5.43,-.2],[5.6,2.22,79.1],'#b2b2a3');
  concrete.box([-56,7.1,-.3],[5.6,.31,83.3],'#829585');
  concrete.box([-55.68,8.68,-.4],[4.1,.28,75.6],'#aab1a1');
  for(let i=0;i<21;i++){
    const z=(i-10)*3.59;
    glass.box([-53.59,7.89,z],[.13,1.23,3.32],i%3?'#405753':'#53695d');
    concrete.box([-53.53,7.91,z+1.72],[.20,1.41,.17],'#a7afa1');
  }
  const g=STREET;
  for(const z of [-55.4,55.2]){
    concrete.box([-54.5,g+1.2,z],[6.1,2.4,7.7],moss);
    concrete.box([-54.5,g+2.44,z],[6.45,.24,8.05],'#a0a18f');
    frame.box([-57.58,g+.86,z],[.10,1.65,2.65],'#444f48');
  }
  for(const [x,z] of [[-39,-60],[41,-59],[-39,60],[41,60]]) {
    concrete.box([x,5.25,z],[3.4,9.15,3.3],moss);
    concrete.box([x,9.91,z],[3.6,.26,3.5],'#a0a997');
  }
  for(const x of [-42,43]) for(const z of [-54,54]) {
    for(let i=0;i<6;i++)concrete.box([x,3.13+i*.22,z+(i-2.5)*.52],[2.8,.25,.62],'#b7b0a0');
  }

  const ramps:[number,number][]=[[-20,18],[28,54]];
  for (const [a,b] of ramps) {
    concrete.quad([-62,g,a],[-56,g+.24,a],[-56,g+.29,b],[-62,g,b],'#b9b5a2');
    frame.beam([-60.4,g+.95,a],[-60.4,g+.95,b],.044,'#8d9b8f');
    for(let z=a;z<b;z+=3.25)frame.beam([-60.4,g,z],[-60.4,g+.95,z],.034,'#879587');
  }
  for(let z=-58;z<59;z+=2.9) {
    frame.beam([-62.8,g,z],[-62.8,g+1.73,z],.038,'#828e83');
    frame.beam([-62.8,g+1.73,z],[-62.8,g+1.73,z+2.9],.024,'#858d80');
  }

  const bollards=new T.InstancedMesh(new T.SphereGeometry(.35,10,6),
    new T.MeshStandardMaterial({color:'#b6b1a0',roughness:.95}),23);
  const form=new T.Matrix4();
  for(let i=0;i<bollards.count;i++)bollards.setMatrixAt(i,form.makeTranslation(-63.48,g+.35,(i-11)*4.9));
  group.add(bollards);

  // La referencia interior muestra la pantalla detrás del último peldaño.
  for(const [sector,side,z] of [[SECTORS[0],-1,-20],[SECTORS[1],1,19]] as const) {
    const x=side*(sector.front+sector.rows*ROW_RUN+.74), y=8.25;
    concrete.box([x,y,z],[.44,3.05,7.2],'#505755');
    group.add(panel('','#192423','#dae6da',6.78,2.67,[x-side*.24,y,z],side===-1?Math.PI/2:-Math.PI/2));
    frame.beam([x,y-1.6,z-2.9],[x,y-2.64,z-2.9],.078,steel);
    frame.beam([x,y-1.6,z+2.9],[x,y-2.64,z+2.9],.078,steel);
  }
  group.add(panel('LUIS VALENZUELA HERMOSILLA','#2e453b','#ecebdd',19.2,1.35,[-62.28,g+2.82,-18],-Math.PI/2));

  for(const z of [-15.25,15.25]){
    concrete.box([-35.1,.17,z],[1.76,.27,7.25],'#a09b87');
    concrete.box([-35.36,.49,z],[.47,.17,6.54],'#63836c');
    for(const end of [-1,1]){
      frame.beam([-35.97,.16,z+end*3.52],[-35.97,1.79,z+end*3.52],.049,steel);
      frame.beam([-35.97,1.79,z+end*3.52],[-34.23,1.89,z+end*3.52],.047,steel);
    }
    glass.quad([-35.99,1.76,z-3.65],[-35.99,1.76,z+3.65],[-34.24,1.86,z+3.65],[-34.24,1.86,z-3.65],'#b6c7bb');
    glass.quad([-35.99,.19,z-3.51],[-35.99,.19,z+3.51],[-35.99,1.77,z+3.51],[-35.99,1.77,z-3.51],'#87998b');
  }
  group.add(concrete.mesh(),frame.mesh(metal),deck.mesh(metal),screens.mesh(metal,false),
    glass.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.38,side:T.DoubleSide,transparent:true,opacity:.82}),false));
  return group;
}
