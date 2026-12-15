import { useRef,useState } from 'react';
import { Maximize2, X } from 'lucide-react';

const gallery=[
  {id:2,label:'Cubiertas y graderías',year:'2024',author:'Carlos Figueroa Rojas',filename:'Estadio_Luis_Valenzuela_Hermosilla,_Copiapó_20241110_03.jpg',
    alt:'Vista desde la tribuna cubierta, con cancha sintética y graderías verdes al fondo',height:773},
  {id:1,label:'La galería del fondo',year:'2024',author:'Carlos Figueroa Rojas',filename:'Estadio_Luis_Valenzuela_Hermosilla,_Copiapó_20241110_02.jpg',
    alt:'Galería baja junto a un cierre de perfiles verdes y amarillos y un poste de iluminación',height:773},
  {id:6,label:'La plaza cubierta',year:'2012',author:'Seba Flores',filename:'Estadio_Luis_Valenzuela_Hermosilla_-_panoramio_(1).jpg',
    alt:'Vista exterior de la plaza con columnas, celosía verde y amarilla y bolardos de piedra',height:870},
  {id:5,label:'La tribuna en 2017',year:'2017',author:'Açipni-Lovrij',filename:'Chile,_Copiapó,_Gradas_del_Estadio_Luis_Valenzuela_Hermosilla.jpg',
    alt:'Butacas vacías bajo una cubierta permeable, vistas desde el borde inferior de la gradería',height:934},
];
type Photo=(typeof gallery)[number];

function credit(photo:Photo) {
  return <span className="credit">{photo.year} · <a href={'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(photo.filename)}>{photo.author}</a> · <a href={photo.id===6?'https://creativecommons.org/licenses/by-sa/3.0/':'https://creativecommons.org/licenses/by-sa/4.0/'}>{photo.id===6?'CC BY-SA 3.0':'CC BY-SA 4.0'}</a></span>;
}

export function Gallery(){
  const dialog=useRef<HTMLDialogElement>(null),last=useRef<HTMLButtonElement>(null);
  const [photo,choose]=useState<Photo>(gallery[0]);
  return <section className="gallery" id="galeria" aria-labelledby="gallery-title">
    <div className="section-heading"><h2 id="gallery-title">El estadio en fotos</h2><p>La plaza, la cancha y las graderías entre 2012 y 2024.</p></div>
    <div className="photos">{gallery.map(item=><figure key={item.id}>
      <button type="button" aria-label={'Ampliar · '+item.label} onClick={event=>{last.current=event.currentTarget;choose(item);dialog.current?.showModal();}}>
        <img src={'/foto-'+item.id+'.webp'} width="1160" height={item.height} alt={item.alt} loading="lazy" decoding="async"/>
        <Maximize2 size={16} aria-hidden="true"/>
      </button>
      <figcaption><strong>{item.label}</strong>{credit(item)}</figcaption>
    </figure>)}</div>
    <dialog ref={dialog} className="photo-dialog" aria-labelledby="photo-title" onClose={()=>last.current?.focus()}>
      <div className="dialog-head"><h3 id="photo-title">{photo.label}</h3><button type="button" aria-label="Cerrar fotografía" onClick={()=>dialog.current?.close()}><X size={21}/></button></div>
      <img src={'/foto-'+photo.id+'.webp'} width="1160" height={photo.height} alt={photo.alt} loading="lazy"/>
      {credit(photo)}
    </dialog>
  </section>;
}
