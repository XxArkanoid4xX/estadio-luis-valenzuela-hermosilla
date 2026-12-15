export type Point = [x:number,y:number,z:number];
export type SectorId = 'pacifico'|'andes'|'norte'|'sur';
export const FIELD = { width:65, length:105 } as const;
export const STREET = 4.4;
export const ROW_RUN = .755;
export const ROW_RISE = .352;

export interface Sector {
  id:SectorId;
  name:string;
  description:string;
  front:number;
  span:number;
  rows:number;
  blocks:number;
  roof:{span:number;inner:number;outer:number;height:number;bays:number};
}

export const SECTORS:readonly Sector[] = [
  {id:'pacifico',name:'Tribuna Pacífico',description:'La cubierta principal se abre hacia el Parque Schneider y prolonga la plaza sombreada.',front:37.7,span:55.5,rows:18,blocks:8,roof:{span:61,inner:1,outer:23.6,height:12.2,bays:15}},
  {id:'andes',name:'Tribuna Andes',description:'Gradería longitudinal con una cubierta más estrecha y estructura metálica visible.',front:37.8,span:55.8,rows:15,blocks:8,roof:{span:60,inner:1.8,outer:13.1,height:10.75,bays:15}},
  {id:'norte',name:'Galería Norte',description:'Cabecera con gradería baja, vanos abiertos y filtro de perfiles metálicos.',front:56.2,span:36.1,rows:9,blocks:5,roof:{span:38.9,inner:.4,outer:10.1,height:10.25,bays:10}},
  {id:'sur',name:'Galería Sur',description:'Desde esta cabecera se aprecia la profundidad de la cancha y el ritmo de las cubiertas laterales.',front:56.7,span:36.0,rows:8,blocks:5,roof:{span:39,inner:.4,outer:9.7,height:10,bays:10}},
];

export function standPoint(sector:Sector,along:number,out:number,height:number):Point {
  const distance=sector.front+out;
  switch(sector.id) {
    case 'pacifico': return [-distance,height,along];
    case 'andes': return [distance,height,-along];
    case 'norte': return [-along,height,-distance];
    case 'sur': return [along,height,distance];
  }
}

export function step(row:number) {
  return {depth:row*ROW_RUN,height:1.26+row*ROW_RISE};
}

export function focusPoint(sector:Sector) {
  const row=step(Math.floor(sector.rows*.54));
  return standPoint(sector,0,row.depth,row.height+.25);
}

export function aisleCenters(sector:Sector) {
  return Array.from({length:sector.blocks-1},(_,index)=>-sector.span+(index+1)*2*sector.span/sector.blocks);
}
