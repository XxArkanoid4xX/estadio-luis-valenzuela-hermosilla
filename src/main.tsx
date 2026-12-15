import { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDown,ArrowUpRight,CircleHelp,MapPin,Menu,X } from 'lucide-react';
import { Viewer } from './ui/Viewer.tsx';
import { Gallery } from './ui/Gallery.tsx';
import './style.css';
import './ui/seat-plan.css';

const club='https://clubdeportescopiapo.cl/';
const mop='https://arquitectura.mop.gob.cl/gobierno-inaugura-nuevo-estadio-luis-valenzuela-hermosilla-de-copiapo/';
const map='https://www.openstreetmap.org/way/157427529';
const architect='https://www.archdaily.cl/es/02-107983/en-construccion-estadio-de-copiapo-gubbins-arquitectos-lateral-arquitectos';
const inauguration='https://www.cooperativa.cl/noticias/deportes/gobierno/ministerio-del-deporte/fabricio-sera-protagonista-en-la-reinauguracion-del-estadio-luis/2018-03-02/101220.html';
const links=[['#explorador','Asientos'],['#estadio','El estadio'],['#galeria','Galería']] as const;
const milestones=[
  {period:'Década de 1960',name:'El recinto original',body:'El club sitúa la inauguración del estadio original en los años sesenta. Fue sede de Regional Atacama y más tarde pasó a ser la casa de Deportes Copiapó.',link:club+'estadio/'},
  {period:'2011',name:'La reconstrucción',body:'La remodelación renovó la cancha, las butacas y las cubiertas. El proyecto situó el campo de juego bajo el nivel urbano y conectó Pacífico con la plaza hacia el Parque Schneider.',link:mop},
  {period:'2015–2018',name:'La reapertura',body:'El aluvión de 2015 inundó el estadio. Tras la recuperación del recinto, el fútbol regresó al Luis Valenzuela Hermosilla en 2018.',link:inauguration},
];

function Wordmark() {
  return <a className="wordmark" href="#inicio" aria-label="Luis Valenzuela Hermosilla 3D, inicio"><span aria-hidden="true"><i/></span><strong>LUIS VALENZUELA <em>3D</em></strong></a>;
}
function App(){
  const help=useRef<HTMLDialogElement>(null);
  const [menu,setMenu]=useState(false);
  return <>
    <a className="skip" href="#explorador">Ir al selector de asientos</a>
    <header className="site-header"><div className="shell nav-row">
      <Wordmark/>
      <button type="button" className="menu" aria-label={menu?'Cerrar menú':'Abrir menú'} aria-controls="site-nav" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X size={22}/>:<Menu size={22}/>}</button>
      <nav id="site-nav" aria-label="Navegación principal" className={menu?'open':undefined}>
        {links.map(([href,label])=><a key={href} href={href} onClick={()=>setMenu(false)}>{label}</a>)}
      </nav>
      <button type="button" className="help" aria-label="Ayuda de controles" onClick={()=>help.current?.showModal()}><CircleHelp size={18}/><span>Controles</span></button>
    </div></header>
    <main className="shell" id="inicio">
      <section className="intro" aria-labelledby="title">
        <div><p className="kicker"><MapPin size={14} aria-hidden="true"/> Copiapó, Región de Atacama</p>
          <h1 id="title">Luis Valenzuela<br/><span>Hermosilla</span></h1></div>
        <div className="intro-side"><p>Mira la cancha desde tu asiento en la casa del León de Atacama.</p><a className="button primary" href="#explorador">Encontrar mi asiento <ArrowDown size={17} aria-hidden="true"/></a></div>
      </section>
      <Viewer/>
      <section className="facts" aria-label="Ficha técnica">
        <dl>
          <div><dt>Capacidad publicada</dt><dd>8.500 localidades</dd></div>
          <div><dt>Dimensiones de referencia</dt><dd>105 × 65 m</dd></div>
          <div><dt>Superficie</dt><dd>Césped sintético</dd></div>
          <div><dt>Reconstrucción</dt><dd>2011</dd></div>
        </dl>
        <p>La capacidad publicada del recinto y el aforo autorizado para cada partido pueden diferir. <a href="https://dpratacama.dpr.gob.cl/2023/01/16/delegacion-presidencial-lidera-acciones-de-seguridad-de-cara-al-partido-de-deportes-copiapo/">Referencia de la Delegación Presidencial <ArrowUpRight size={13} aria-hidden="true"/></a></p>
      </section>
      <section className="story" id="estadio" aria-labelledby="story-title">
        <div className="section-heading"><h2 id="story-title">El estadio, dentro de la ciudad</h2><p>La cancha desciende bajo las calles y la cubierta de Pacífico se extiende hacia la plaza.</p></div>
        <div className="story-layout">
          <div className="place">
            <img src="/foto-2.webp" width="1160" height="773" alt="Vista interior del Luis Valenzuela Hermosilla, con cerros de Atacama detrás de la cubierta" loading="lazy"/>
            <div><h3>El Parque Schneider y el valle</h3><p>El recinto se ubica junto al Parque Schneider, en el sector Hospital de Copiapó. El proyecto mantuvo vistas hacia los cerros de Atacama entre las estructuras de cubierta.</p>
              <address>Calle del Deporte José Vásquez Zamora s/n, Copiapó. Entorno de Conrado Araya y Av. Copayapu.</address>
              <a href={map}>Ver ubicación <ArrowUpRight size={15} aria-hidden="true"/></a></div>
          </div>
          <ol className="timeline">{milestones.map(item=><li key={item.period}><p className="kicker">{item.period}</p>
            <h3>{item.name}</h3><p>{item.body}</p><a href={item.link}>Ver referencia <ArrowUpRight size={13} aria-hidden="true"/></a></li>)}</ol>
        </div>
        <div className="club">
          <img src="/escudo.webp" width="176" height="176" alt="Escudo de Deportes Copiapó" loading="lazy"/>
          <div><h3>Club de Deportes Copiapó</h3><p>El León de Atacama se fundó el 9 de marzo de 1999. Fue campeón de Tercera División en 2002 y debutó al año siguiente en Primera B. Tras superar a Cobreloa en la liguilla de 2022, jugó por primera vez en Primera División en 2023.</p><a className="club-history" href={club+'nuestra-historia/'}>Historia del club <ArrowUpRight size={13} aria-hidden="true"/></a></div>
          <a className="button secondary" href={club}>Sitio del club <ArrowUpRight size={15} aria-hidden="true"/></a>
        </div>
      </section>
      <Gallery/>
    </main>
    <footer className="footer"><div className="shell"><Wordmark/><span>Visualización independiente · Copiapó, Chile</span><a href={architect}>Arquitectura del recinto <ArrowUpRight size={14} aria-hidden="true"/></a></div></footer>
    <dialog ref={help} className="help-dialog" aria-labelledby="help-title">
      <div className="dialog-head"><h2 id="help-title">Controles del visor</h2><button type="button" aria-label="Cerrar controles" onClick={()=>help.current?.close()}><X size={20}/></button></div>
      <ul><li>Arrastra para girar o usa las flechas con el modelo enfocado.</li><li>Pellizca, usa la rueda o los botones de zoom.</li><li>Arrastra con dos dedos o con el botón derecho para desplazar el encuadre.</li><li>Selecciona una tribuna para acercar la cámara.</li><li>En el plano, elige sector, fila y asiento para mirar desde esa posición. Puedes regresar al plano y comparar localidades.</li></ul>
    </dialog>
  </>;
}
createRoot(document.getElementById('root')!).render(<App/>);
