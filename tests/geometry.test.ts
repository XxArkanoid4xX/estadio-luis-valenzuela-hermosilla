import assert from 'node:assert/strict';
import test from 'node:test';
import { aisleCenters, FIELD, focusPoint, SECTORS, standPoint, step, STREET } from '../src/model/layout.ts';

test('La cancha y sus cuatro tribunas mantienen los ejes y distancias del modelo',()=>{
  assert.deepEqual(FIELD,{width:65,length:105});
  assert.equal(SECTORS.length,4);
  for(const sector of SECTORS){
    const [x,,z]=standPoint(sector,0,0,0);
    assert.ok(Math.abs(x)>FIELD.width/2||Math.abs(z)>FIELD.length/2);
    assert.ok(sector.roof.span>=sector.span);
    assert.ok(sector.roof.outer>sector.roof.inner);
  }
});

test('Pacífico prolonga su cubierta hacia la plaza y la cancha queda bajo la calle',()=>{
  const west=SECTORS.find(sector=>sector.id==='pacifico')!;
  const east=SECTORS.find(sector=>sector.id==='andes')!;
  assert.ok(west.roof.outer>east.roof.outer+8);
  assert.ok(step(0).height<STREET);
  assert.ok(focusPoint(west)[0]<-FIELD.width/2);
});

test('Los pasillos dejan divisiones regulares entre bloques y las filas ascienden',()=>{
  for(const sector of SECTORS){
    const aisles=aisleCenters(sector);
    assert.equal(aisles.length,sector.blocks-1);
    assert.ok(aisles.every((point,index)=>Math.abs(point)<sector.span&&(!index||point-aisles[index-1]>2)));
    for(let row=1;row<sector.rows;row++){
      assert.ok(step(row).height>step(row-1).height);
      assert.ok(step(row).depth>step(row-1).depth);
    }
  }
});
