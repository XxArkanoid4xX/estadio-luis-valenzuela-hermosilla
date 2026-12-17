import * as T from 'three';
import { artificialPower, type SolarReading } from './solar.ts';
import { MeshBatch,metal } from './mesh.ts';
import { STREET } from './layout.ts';

export type LightMode='day'|'night';

export function buildLighting(shadows:boolean) {
  const group=new T.Group(),steel=new MeshBatch(),lamps=new MeshBatch();
  const ambient=new T.HemisphereLight('#e5edfc','#9e8e74',1.66);
  const sun=new T.DirectionalLight('#ffe3bf',2.15);
  sun.position.set(-95,107,-43);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(shadows ? 1536 : 1024);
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
    const lamp = new T.SpotLight(0xe0edff, 0, 178, .75, .91, 1.32);
    lamp.position.set(x+s*.35,y+.42,z+c*.35);
    lamp.target.position.set(-Math.sign(x)*11, 0, Math.sign(z)*23);
      lamp.castShadow = x * z > 0;
      if (lamp.castShadow) {
        lamp.shadow.mapSize.setScalar(shadows ? 1024 : 512);
        lamp.shadow.camera.near = 2.5;
        lamp.shadow.camera.far = 139;
        lamp.shadow.normalBias = 0.09;
        lamp.shadow.bias = -.00027;
        lamp.shadow.intensity = .67;
      }
    spots.push(lamp);
    group.add(lamp,lamp.target);
  }
  group.add(steel.mesh(metal),lamps.mesh(glow,false),ambient,sun,sun.target);
  function setMode(mode: LightMode, light?: SolarReading) {
    const power = light ? artificialPower(light.altitude) : mode === 'night' ? 1 : 0;
    const daylight = light ? T.MathUtils.smoothstep(light.altitude, -7, 14) : 1 - power;
    ambient.color.set('#a7bbde').lerp(new T.Color('#e5edfc'), daylight);
    ambient.groundColor.set('#5f6776').lerp(new T.Color('#9e8e74'), daylight);
    ambient.intensity = T.MathUtils.lerp(1, 1.66, daylight);
    if (light) sun.position.set(...light.direction).multiplyScalar(177);
    else sun.position.set(-95, 107, -43);
    sun.visible = light ? light.altitude > 0 : mode === 'day';
    sun.intensity = light ? 2.78 * Math.pow(Math.max(0, light.direction[1]), .52) : 2.15;
    sun.color.set(light && light.altitude < 15 ? '#ffd4ae' : '#ffe3bf');
    sun.shadow.needsUpdate = sun.visible;
    glow.emissiveIntensity = 3.95 * power;
    for (const projector of spots) {
      projector.visible = power > .002;
      projector.intensity = (projector.castShadow ? 665 : 512) * power;
    }
  }
  return {group,setMode};
}
