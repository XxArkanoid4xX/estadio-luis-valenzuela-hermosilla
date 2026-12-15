import assert from 'node:assert/strict';
import test from 'node:test';
import { findSeat, locations, rowOptions, seatDistance, seatsInRow } from '../src/data/locations.ts';
import { aisleCenters, ROW_RUN, step } from '../src/model/layout.ts';
import { createCamera } from '../src/view/camera.ts';
import { seatPose, SEATED_EYE_HEIGHT } from '../src/view/seat-camera.ts';

test('El catálogo representa todas las butacas del modelo y deja libres los pasillos',()=>{
  const ids=new Set<string>();
  for(const stand of locations){
    const aisles=aisleCenters(stand);
    let chairsPerRow=0;
    for(let along=-stand.span+1.15;along<stand.span-1.06;along+=.51){
      if(!aisles.some(aisle=>Math.abs(aisle-along)<.77))chairsPerRow++;
    }
    for(let row=1;row<=stand.rows;row++){
      const chairs=stand.sections.flatMap(block=>seatsInRow(block,row));
      assert.equal(chairs.length,chairsPerRow);
      for(const seat of chairs){
        const [x,y,z]=seat.position;
        const along=stand.id==='norte'?-x:stand.id==='sur'?x:stand.id==='andes'?-z:z;
        const distance=stand.id==='pacifico'||stand.id==='andes'?Math.abs(x):Math.abs(z);
        assert.equal(y,step(row-1).height);
        assert.ok(Math.abs(distance-stand.front-step(row-1).depth-ROW_RUN*.61)<1e-9);
        assert.ok(!aisles.some(aisle=>Math.abs(aisle-along)<.76));
        assert.ok(!ids.has(seat.id),seat.id);
        ids.add(seat.id);
        assert.equal(findSeat(seat.id),seat);
      }
    }
    for(const block of stand.sections)assert.equal(rowOptions(block).length,stand.rows);
  }
  assert.ok(ids.size>8000);
  assert.equal(findSeat(' p b3 f5 a7 ')?.id,'P-B03-F05-A07');
  assert.equal(findSeat('P-B00-F01-A01'),undefined);
  assert.equal(findSeat('N-B01-F01-A00'),undefined);
  assert.equal(findSeat('S-B02-F33-A01'),undefined);
  assert.equal(findSeat('A-B01-F01-A99'),undefined);
});

test('Las vistas cambian con la posición, la distancia y la altura del asiento',()=>{
  const near=findSeat('P-B03-F01-A07')!;
  const other=findSeat('P-B03-F01-A08')!;
  const far=findSeat('P-B03-F15-A07')!;
  const north=findSeat('N-B02-F03-A07')!;
  assert.equal(seatPose(near,1.5).position[1],near.position[1]+SEATED_EYE_HEIGHT);
  assert.equal(seatPose(near,1.5).position[1],seatPose(other,1.5).position[1]);
  assert.notEqual(seatPose(near,1.5).position[2],seatPose(other,1.5).position[2]);
  assert.ok(seatPose(far,1.5).position[1]>seatPose(near,1.5).position[1]);
  assert.ok(seatDistance(far)>seatDistance(near));
  assert.ok(seatPose(north,1.5).position[2]<-52.5);
  assert.deepEqual(seatPose(north,1.5).target,[0,.35,0]);
});

test('El control ancla el origen, restablece el encuadre y anima el cambio de localidad',t=>{
  const windowDescriptor=Object.getOwnPropertyDescriptor(globalThis,'window');
  let reduced=true;
  Object.defineProperty(globalThis,'window',{value:{matchMedia:()=>({matches:reduced})},configurable:true});
  t.after(()=>{
    if(windowDescriptor)Object.defineProperty(globalThis,'window',windowDescriptor);
    else Reflect.deleteProperty(globalThis,'window');
  });
  const canvas=Object.assign(new EventTarget(),{
    style:{},clientHeight:560,getRootNode:()=>new EventTarget(),ownerDocument:new EventTarget(),
  }) as unknown as HTMLCanvasElement;
  const rig=createCamera(canvas,()=>{});
  t.after(()=>rig.dispose());
  const first=findSeat('P-B03-F01-A07')!;
  const second=findSeat('N-B02-F03-A07')!;
  rig.go('seat',first,true);
  const origin=seatPose(first,rig.camera.aspect).position;
  assert.deepEqual(rig.camera.position.toArray(),origin);
  const direction=rig.camera.quaternion.toArray();
  canvas.dispatchEvent(Object.assign(new Event('keydown'),{key:'ArrowRight'}));
  const initialFov=rig.camera.fov;
  rig.zoom(.83);
  assert.ok(rig.camera.fov<initialFov);
  assert.notDeepEqual(rig.camera.quaternion.toArray(),direction);
  rig.resize(.84,first);
  assert.deepEqual(rig.camera.position.toArray(),origin);
  rig.go('seat',first,true);
  assert.deepEqual(rig.camera.quaternion.toArray(),direction);
  assert.equal(rig.camera.fov,seatPose(first,.84).fov);
  reduced=false;
  rig.go('seat',second);
  const end=seatPose(second,.84).position;
  const time=performance.now();
  assert.equal(rig.update(time+205),true);
  assert.notDeepEqual(rig.camera.position.toArray(),origin);
  assert.notDeepEqual(rig.camera.position.toArray(),end);
  assert.equal(rig.update(time+510),false);
  assert.deepEqual(rig.camera.position.toArray(),end);
  rig.go('aerial',second,true);
  assert.ok(rig.camera.position.y>280);
});
