import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import { findSeat, locations, rowOptions, seatsInRow, type Block, type Seat } from '../data/locations.ts';
import { FIELD, ROW_RUN, standPoint, type SectorId } from '../model/layout.ts';

export interface Placement {
  stand: SectorId|null;
  block: Block|null;
  row: number|null;
}

interface Props {
  placement: Placement;
  seat: Seat|null;
  onStand: (id: SectorId) => void;
  onBlock: (block: Block|null) => void;
  onRow: (row: number|null) => void;
  onSeat: (seat: Seat) => void;
  onPreview: (seat: Seat) => void;
}

const labels: Record<SectorId, { name: string; x: number; z: number }> = {
  pacifico: { name: 'Pacífico', x: -47, z: 0 },
  andes: { name: 'Andes', x: 47, z: 0 },
  norte: { name: 'Norte', x: 0, z: -61 },
  sur: { name: 'Sur', x: 0, z: 61 },
};
const bounds={x:67,z:73};
const example='P-B03-F05-A07';
const diagram=locations.map(stand=>({
  id:stand.id,
  blocks:stand.sections.map(block=>{
    const back=stand.rows*ROW_RUN;
    const points=[standPoint(stand,block.start,0,0),standPoint(stand,block.end,0,0),
      standPoint(stand,block.end,back,0),standPoint(stand,block.start,back,0)];
    return {block,points:points.map(([x,,z])=>x+','+z).join(' ')};
  }),
}));

export function SeatPlan({placement,seat,onStand,onBlock,onRow,onSeat,onPreview}:Props) {
  const [query,setQuery]=useState('');
  const [error,setError]=useState(false);
  const {block,row}=placement;
  const stand=locations.find(item=>item.id===placement.stand);
  const seats=block&&row ? seatsInRow(block,row) : [];

  function search(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const chosen=findSeat(query);
    setError(!chosen);
    if(chosen){
      setQuery(chosen.id);
      onSeat(chosen);
      requestAnimationFrame(()=>document.getElementById('preview-seat')?.focus());
    }
  }

  return <aside id="plano" className="seat-plan" aria-labelledby="plan-title" tabIndex={-1}>
    <div className="plan-title">
      <h3 id="plan-title">Plano de asientos</h3>
      <span>Referencial</span>
    </div>
    <p className="plan-note">Los sectores del plano, las filas y los códigos identifican localidades del modelo.</p>
    <div className="seat-map" role="group" aria-label="Tribunas en el plano">
      <svg viewBox={[-bounds.x,-bounds.z,bounds.x*2,bounds.z*2].join(' ')} aria-hidden="true">
        <rect x={-FIELD.width/2} y={-FIELD.length/2} width={FIELD.width} height={FIELD.length} rx="1" className="map-pitch"/>
        <g fill="none" stroke="#91a198" strokeWidth=".65" pointerEvents="none">
          <path d={`M${-FIELD.width/2} 0 h${FIELD.width} M-20 -52.5 v16 h40 v-16 M-20 52.5 v-16 h40 v16`}/>
          <circle r="9.15"/>
        </g>
        {diagram.map(item=><g key={item.id} data-active={placement.stand===item.id}>
          {item.blocks.map(entry=><polygon key={entry.block.id} points={entry.points} data-active={entry.block.id===block?.id}
            onClick={()=>onBlock(entry.block)}/>)}
        </g>)}
        {seat&&<circle className="plan-pin" cx={seat.position[0]} cy={seat.position[2]} r="2.5"/>}
      </svg>
      {locations.map(item=>{
        const label=labels[item.id];
        return <button type="button" key={item.id} aria-label={item.name+' en el plano'}
          aria-pressed={placement.stand===item.id} onClick={()=>onStand(item.id)}
          style={{left:(label.x+bounds.x)/(bounds.x*2)*100+'%',top:(label.z+bounds.z)/(bounds.z*2)*100+'%'}}>
          {label.name}
        </button>;
      })}
    </div>
    <div className="plan-fields">
      <div><label htmlFor="plan-sector">Sector</label>
        <select id="plan-sector" value={block?.id??''} disabled={!stand}
          onChange={event=>onBlock(stand?.sections.find(item=>item.id===event.target.value)??null)}>
          <option value="">{stand?'Elige un sector':'Elige una tribuna'}</option>
          {stand?.sections.map(item=><option key={item.id} value={item.id}>Sector {item.number}</option>)}
        </select>
      </div>
      <div><label htmlFor="plan-row">Fila</label>
        <select id="plan-row" disabled={!block} value={row??''} onChange={event=>onRow(Number(event.target.value)||null)}>
          <option value="">Elige una fila</option>
          {block&&rowOptions(block).map(number=><option key={number} value={number}>Fila {number}</option>)}
        </select>
      </div>
    </div>
    {seats.length>0&&<div className="plan-seats">
      <p>Asientos · Fila {row}</p>
      <div className="plan-numbers" role="group" aria-label={`Asientos de fila ${row}`}>
        {seats.map(item=><button type="button" key={item.id} aria-label={'Asiento '+item.number}
          aria-pressed={seat?.id===item.id} onClick={()=>onSeat(item)}>{item.number}</button>)}
      </div>
    </div>}
    {seat&&<div className="plan-selection">
      <div aria-live="polite">
        <strong>{stand?.name} · Sector {seat.block.number}</strong>
        <span>Fila {seat.row} · Asiento {seat.number} · {seat.id}</span>
      </div>
      <button type="button" className="button primary" id="preview-seat" onClick={()=>onPreview(seat)}>
        Ver desde mi asiento <ArrowUpRight size={15} aria-hidden="true"/>
      </button>
    </div>}
    <form className="seat-search" onSubmit={search} role="search" aria-label="Buscar un asiento">
      <label htmlFor="seat-code">Buscar por código</label>
      <div><input id="seat-code" autoComplete="off" autoCapitalize="characters" spellCheck={false} required
        maxLength={32} placeholder={example} value={query} onChange={event=>{setQuery(event.target.value);setError(false);}}
        aria-invalid={error} aria-describedby="code-help"/>
        <button type="submit" aria-label="Buscar asiento"><Search size={18} aria-hidden="true"/></button></div>
      <p id="code-help" role={error?'alert':undefined}>
        {error?'No encontramos ese asiento. Revisa el código del plano.':'Ejemplo de código referencial: '+example}
      </p>
    </form>
    <details className="seat-guide">
      <summary>Del plano a la cancha</summary>
      <ol><li>Elige una tribuna, un sector, una fila y un asiento.</li>
        <li>Abre «Ver desde mi asiento». Arrastra para mirar y usa el zoom.</li>
        <li>Vuelve al plano y elige otra localidad para comparar.</li></ol>
    </details>
  </aside>;
}
