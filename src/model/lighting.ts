import * as T from 'three';
import { MeshBatch,metal } from './mesh.ts';
import { STREET } from './layout.ts';

export type LightMode='day'|'night';

export function buildLighting(shadows:boolean) {
  const group=new T.Group(),steel=new MeshBatch(),lamps=new MeshBatch();
  const ambient=new T.HemisphereLight('#e5edfc','#9e8e74',1.66);
  const sun=new T.DirectionalLight('#ffe3bf',2.15);
  sun.position.set(-95,107,-43);
  sun.castShadow=shadows;
  sun.shadow.mapSize.set(1536,1536);
  Object.assign(sun.shadow.camera,{left:-91,right:91,top:95,bottom:-95,near:1,far:305});
  sun.shadow.bias=-.00032;
  sun.shadow.normalBias=.139;
  sun.shadow.autoUpdate=false;
  sun.shadow.needsUpdate=true;
  const glow=new T.MeshStandardMaterial({vertexColors:true,emissive:'#e2f0ff',emissiveIntensity:0,roughness:.55});
  const spots:T.SpotLight[]=[];
  for(const [x,z] of [[-44.6,-60],[43.6,-60.7],[-44.5,59.8],[43.6,60.2]]) {
    const y=24.2, yaw=Math.atan2(-x,-z), s=Math.sin(yaw), c=Math.cos(yaw);
    steel.box([x,STREET-.22,z],[1.15,.47,1.15],'#89938c');
    steel.beam([x,STREET-.22,z],[x,y,z],.138,'#647975');
    steel.box([x,y+.49,z],[4.3,2.46,.30],'#566663',yaw);
    for (let col=0;col<6;col++) for(let row=0;row<4;row++){
      const along=(col-2.5)*.61;
      lamps.box([x+along*c+s*.2,y-.38+row*.56,z-along*s+c*.2],[.43,.37,.16],'#e6e9df',yaw);
    }
    const lamp=new T.SpotLight(0xdbeaff,0,178,.81,.79,1.34);
    lamp.position.set(x+s*.35,y+.42,z+c*.35);
    lamp.target.position.set(Math.sign(x)*7,.04,Math.sign(z)*20);
    spots.push(lamp);
    group.add(lamp,lamp.target);
  }
  group.add(steel.mesh(metal),lamps.mesh(glow,false),ambient,sun,sun.target);
  function setMode(mode:LightMode){
    const night=mode==='night';
    ambient.color.set(night?'#a9bae0':'#e5edfc');
    ambient.groundColor.set(night?'#4f566a':'#9e8e74');
    ambient.intensity=night?.86:1.66;
    sun.color.set(night?'#9bb4df':'#ffe3bf');
    sun.intensity=night?.19:2.15;
    glow.emissiveIntensity=night?3.95:0;
    for(const light of spots)light.intensity=night?475:0;
  }
  return {group,setMode};
}
