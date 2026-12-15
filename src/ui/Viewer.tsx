import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Compass, Expand, Minus, Moon, Plus, RotateCcw, Sun } from 'lucide-react';
import { SECTORS,type SectorId } from '../model/layout.ts';
import type { View } from '../view/camera.ts';
import type { ViewState,mountStadium } from '../view/engine.ts';

const presets=[
  {id:'overview',name:'General'}, {id:'aerial',name:'Aérea'},
  {id:'entrance',name:'Exterior'}, {id:'pitch',name:'Cancha'},
] as const;
const titles:Record<View,string>={
  overview:'Estadio completo',aerial:'Vista aérea',entrance:'Plaza y acceso',pitch:'A nivel de cancha',
  pacifico:'Tribuna Pacífico',andes:'Tribuna Andes',norte:'Galería Norte',sur:'Galería Sur',
};

export function Viewer() {
  const canvas=useRef<HTMLCanvasElement>(null),surface=useRef<HTMLDivElement>(null);
  const engine=useRef<ReturnType<typeof mountStadium>|null>(null);
  const [current,setCurrent]=useState<ViewState>({view:'overview',light:'day',revision:0});
  const active=useRef(current);
  const [status,setStatus]=useState<'loading'|'ready'|'unavailable'>('loading');
  const [attempt,setAttempt]=useState(0);
  const selected=SECTORS.find(sector=>sector.id===current.view);

  const go=useCallback((view:View)=>setCurrent(state=>({...state,view,revision:state.revision+1})),[]);
  useEffect(()=>{active.current=current;engine.current?.update(current);},[current]);
  useEffect(()=>{
    const target=canvas.current;
    if(!target)return;
    let mounted=true;
    import('../view/engine.ts').then(({mountStadium})=>{
      if(!mounted)return;
      engine.current=mountStadium(target,{sector:(id:SectorId)=>go(id),lost:()=>setStatus('unavailable')},active.current);
      setStatus('ready');
    }).catch(()=>{if(mounted)setStatus('unavailable');});
    return ()=>{mounted=false;engine.current?.dispose();engine.current=null;};
  },[attempt,go]);

  function toggleFullscreen() {
    if(document.fullscreenElement) void document.exitFullscreen().catch(()=>{});
    else void surface.current?.requestFullscreen().catch(()=>{});
  }

  return <section id="explorador" tabIndex={-1} className="explorer" aria-label="Explorador 3D del estadio">
    <div className="stage" ref={surface} data-render={status} data-view={current.view} data-light={current.light}>
      <canvas key={attempt} ref={canvas} tabIndex={status==='ready'?0:-1} aria-label="Modelo 3D del Estadio Luis Valenzuela Hermosilla. Arrastra para girar y usa la rueda o pellizca para acercar."/>
      {status!=='ready'&&<div className="fallback" role="status">
        <img src="/foto-2.webp" width="1160" height="773" alt=""/>
        <div><strong>{status==='loading'?'Cargando el estadio…':'El visor 3D requiere WebGL 2.'}</strong>
          {status==='unavailable'&&<button type="button" onClick={()=>{setStatus('loading');setAttempt(value=>value+1);}}>Reintentar</button>}</div>
      </div>}
      <div className="hud-top">
        <span className="view-label" aria-live="polite"><Compass size={16} aria-hidden="true"/>{titles[current.view]}</span>
        <div className="tool-group lights" aria-label="Iluminación">
          <button aria-label="Iluminación diurna" title="Día" aria-pressed={current.light==='day'} onClick={()=>setCurrent(state=>({...state,light:'day'}))}><Sun size={17}/></button>
          <button aria-label="Iluminación nocturna" title="Noche" aria-pressed={current.light==='night'} onClick={()=>setCurrent(state=>({...state,light:'night'}))}><Moon size={17}/></button>
        </div>
      </div>
      <div className="tool-group zoom" aria-label="Controles de cámara">
        <button aria-label="Acercar" title="Acercar" disabled={status!=='ready'} onClick={()=>engine.current?.zoom(.83)}><Plus size={19}/></button>
        <button aria-label="Alejar" title="Alejar" disabled={status!=='ready'} onClick={()=>engine.current?.zoom(1.2)}><Minus size={19}/></button>
        <button aria-label="Restablecer cámara" title="Restablecer cámara" onClick={()=>go('overview')}><RotateCcw size={17}/></button>
        {document.fullscreenEnabled&&<button aria-label="Pantalla completa" title="Pantalla completa" onClick={toggleFullscreen}><Expand size={17}/></button>}
      </div>
      <div className="hud-bottom">
        <div className="tool-group presets" aria-label="Vistas del estadio">{presets.map(item=>
          <button key={item.id} aria-pressed={current.view===item.id} onClick={()=>go(item.id)}>{item.name}</button>
        )}</div>
        <span>Arrastra para girar · Rueda o pellizca para acercar</span>
      </div>
    </div>
    <aside className="sector-panel" aria-labelledby="sector-title">
      <div className="panel-head"><h2 id="sector-title">Tribunas</h2><p>Elige un sector para acercarte.</p></div>
      <div className="sector-list">{SECTORS.map(sector=>
        <button type="button" key={sector.id} aria-pressed={current.view===sector.id} onClick={()=>{
          go(sector.id);
          if(window.matchMedia('(max-width: 700px)').matches)surface.current?.scrollIntoView({block:'nearest'});
        }}><span>{sector.name}</span><ArrowUpRight size={16} aria-hidden="true"/></button>
      )}</div>
      <p className="sector-description" aria-live="polite">{selected?.description??'La cancha está bajo el nivel de la calle. Las tribunas se elevan hacia el parque y el barrio.'}</p>
      <p className="panel-note">Reconstrucción visual</p>
    </aside>
  </section>;
}
