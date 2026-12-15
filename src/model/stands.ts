import * as T from 'three';
import { aisleCenters, SECTORS, standPoint, step, ROW_RUN, type Point, type Sector, type SectorId } from './layout.ts';
import { MeshBatch, mergedBoxes, metal } from './mesh.ts';

function band(batch:MeshBatch,s:Sector,a:number,b:number,start:number,end:number,y1:number,y2:number,tone:string) {
  batch.quad(standPoint(s,a,start,y1),standPoint(s,b,start,y1),standPoint(s,b,end,y2),standPoint(s,a,end,y2),tone);
}

function bar(batch:MeshBatch,s:Sector,a:number,b:number,d:number,y:number,top:number) {
  batch.beam(standPoint(s,a,d,y),standPoint(s,a,d,y+top),.034,'#747e78');
  batch.beam(standPoint(s,a,d,y+top),standPoint(s,b,d,y+top),.032,'#aab0a5');
}

const orientation:Record<SectorId,number>={pacifico:Math.PI/2,andes:-Math.PI/2,norte:0,sur:Math.PI};

export function buildStands() {
  const group=new T.Group(), concrete=new MeshBatch(), steel=new MeshBatch(), details=new MeshBatch();
  const hitMeshes:T.Mesh[]=[];
  const highlights=new Map<SectorId,T.Mesh>();
  const proxyMaterial=new T.MeshBasicMaterial({side:T.DoubleSide});
  const activeMaterial=new T.MeshBasicMaterial({color:'#f9786f',side:T.DoubleSide});
  const chairs:{point:Point;yaw:number;shade:number}[]=[];
  for(const s of SECTORS) {
    const a=-s.span,b=s.span,rowLast=step(s.rows-1);
    const aisles=aisleCenters(s);
    const pick=new MeshBatch(),line=new MeshBatch();
    for(let r=0;r<s.rows;r++){
      const {depth,height}=step(r);
      const below=r===0?.25:step(r-1).height;
      band(concrete,s,a,b,depth,depth+ROW_RUN+.005,height,height,r%2?'#b5b4a6':'#c0bdb0');
      band(concrete,s,a,b,depth,depth,below,height,'#999c8f');
      band(pick,s,a,b,depth,depth+ROW_RUN,height+.07,height+.07,'#ffffff');
      for(const aisle of aisles) {
        band(details,s,aisle-.62,aisle+.62,depth-.29,depth,height-.16,height-.16,'#b1aea0');
        if(r%3===0&&r<s.rows-1){
          const next=step(Math.min(r+3,s.rows-1));
          steel.beam(standPoint(s,aisle-.53,depth+.15,height),standPoint(s,aisle-.53,depth+.15,height+.82),.025,'#a1a79b');
          steel.beam(standPoint(s,aisle-.53,depth+.15,height+.82),standPoint(s,aisle-.53,next.depth+.15,next.height+.82),.024,'#a1a79b');
        }
      }

      for(let u=a+1.15;u<b-1.06;u+=.51) {
        if(aisles.some(aisle=>Math.abs(aisle-u)<.77))continue;
        const c=Math.floor(u/.51),pattern=((Math.floor((u + r*.31)/4.3)%4)+4)%4;
        const color=pattern===0?0:1+((Math.abs(c*53+r*97)%23)<2?2:pattern===3?1:0);
        chairs.push({point:standPoint(s,u,depth+ROW_RUN*.61,height),yaw:orientation[s.id],shade:color});
      }
    }
    band(concrete,s,a,b,-.45,-.45,.07,1.22,'#a1a497');
    band(concrete,s,a,b,-.51,.04,1.22,1.22,'#c0c0ae');
    band(line,s,a,b,-.46,-.17,1.237,1.237,'#ffffff');
    const last=rowLast.depth+ROW_RUN;
    band(concrete,s,a,b,last,last+1.65,rowLast.height,rowLast.height,'#b5b1a5');
    band(concrete,s,a,b,last+1.65,last+1.65,.06,rowLast.height,'#a1a196');
    for(let u=a;u<b;u+=2.4) {
      bar(steel,s,u,Math.min(u+2.4,b),-.47,1.23,.93);
      bar(steel,s,u,Math.min(u+2.4,b),last+1.55,rowLast.height,.92);
    }
    const proxy=pick.mesh(proxyMaterial,false);
    proxy.visible=false;proxy.userData.sector=s.id;
    hitMeshes.push(proxy);
    const glow=line.mesh(activeMaterial,false);
    glow.visible=false;
    highlights.set(s.id,glow);
    group.add(proxy,glow);
  }
  const seat=mergedBoxes([
    {size:[.435,.11,.37],position:[0,.285,.02]},
    {size:[.423,.32,.068],position:[0,.43,-.145],pitch:-.12},
    {size:[.14,.23,.10],position:[0,.12,-.065]},
  ]);
  const seatLayer=new T.InstancedMesh(seat,new T.MeshStandardMaterial({roughness:.75}),chairs.length);
  const pose=new T.Object3D(),colors=['#e0e2c8','#86a87c','#729371','#afbc95'].map(tone=>new T.Color(tone));
  chairs.forEach(({point,yaw,shade},index)=>{
    pose.position.set(...point);
    pose.rotation.y=yaw;
    pose.updateMatrix();
    seatLayer.setMatrixAt(index,pose.matrix);
    seatLayer.setColorAt(index,colors[shade]);
  });
  seatLayer.receiveShadow=true;
  seatLayer.computeBoundingSphere();
  group.add(seatLayer,concrete.mesh(),details.mesh(undefined,false),steel.mesh(metal,false));
  return { group, hitMeshes, highlights };
}
