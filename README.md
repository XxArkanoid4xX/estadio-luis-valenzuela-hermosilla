# Luis Valenzuela Hermosilla 3D

Explorador independiente del estadio de Deportes Copiapó. Permite elegir una tribuna, sector, fila y asiento sobre un plano interactivo y mirar la cancha desde la localidad seleccionada. Conserva las vistas generales, el enfoque de tribunas, la cámara orbital, la iluminación diurna y nocturna, la ficha técnica, el contexto urbano y la galería histórica.

## Plano y vista desde el asiento

Selecciona una localidad en el plano o busca un código referencial como `P-B03-F05-A07`. «Ver desde mi asiento» abre la perspectiva. Puedes girar, ampliar, restablecer el encuadre, elegir un asiento contiguo y alternar entre las dos últimas localidades vistas con «Comparar con anterior». El regreso al plano conserva la selección.

- **Documentado.** Andes y Galerías Norte y Sur aparecen en publicaciones de venta. Marquesina y Preferencial se han asociado al acceso frente al Parque Schneider en partidos específicos. El visor utiliza Pacífico como referencia espacial para la tribuna poniente, y deja fuera las asignaciones comerciales de cada encuentro. El MOP documenta butacas individuales y cancha sintética tras la reconstrucción de 2011. El relato del club también conserva una descripción histórica del recinto anterior con pista atlética y 15.000 lugares.
- **Referencial.** Los sectores y filas siguen el modelo y sus pasillos. Los códigos y las cantidades proceden de la reconstrucción digital. El inventario oficial, aforo de cada evento y ubicación exacta de una entrada requieren confirmación de la organización.
- **Perspectiva.** `src/data/locations.ts` aporta las coordenadas compartidas por la búsqueda, el plano y las instancias de las butacas. La cámara se sitúa 1,14 m sobre la grada, con un avance de 12 cm respecto al centro de la butaca en su orientación. La dirección inicial mira al centro del campo. Girar cambia la orientación y el zoom cambia el campo visual sin desplazar el origen.
- **Obstrucciones.** El visor integra las barandas, gradas, cubiertas y pantallas del modelo. Las pantallas se sitúan detrás del último peldaño para respetar las butacas superiores, conforme al perfil visible en la foto de graderías. La posición y altura exactas, los obstáculos temporales y la ocupación de público quedan pendientes de verificación.

Las alturas, distancias y vistas son aproximadas. El catálogo mantiene identificadores separados de la cámara y la interfaz para que pueda incorporarse numeración validada en el futuro.

## Datos y criterios de reconstrucción

| Dato | Referencia |
| --- | --- |
| Inauguración original | Década de 1960, según Deportes Copiapó. Algunas fichas consignan 1960. |
| Reconstrucción | Inaugurada en noviembre de 2011. Las fuentes publicadas difieren en el día. Reapertura en 2018 tras el aluvión de 2015. |
| Dirección | Calle del Deporte José Vásquez Zamora s/n según la SMA y el IND. Sector de Conrado Araya y avenida Copayapu. |
| Capacidad | 8.500 localidades como capacidad publicada en referencias recientes. El MOP documentó más de 8.000 butacas en 2011. No se localizó una resolución vigente de aforo general. La Delegación Presidencial autoriza un aforo específico para cada encuentro. |
| Superficie | Césped sintético según el MOP y las intervenciones anunciadas por el IND en 2026. |
| Campo representado | 105 × 65 m como referencia del club y de fichas de competición. |

La planta se basa en los planos publicados por Gubbins Arquitectos y Lateral Arquitectos, la vista satelital y las fotografías de 2024. La cancha queda bajo el nivel urbano. Las cubiertas son permeables y la de Pacífico se prolonga hacia la plaza del Parque Schneider. El modelo mantiene las cabeceras más bajas que las tribunas laterales, los filtros de perfiles verdes y amarillos, los postes de luz, las pantallas y las bancas a pie de cancha. El norte del visor corresponde a la cabecera nororiental del eje aproximado de juego.

Las posiciones de algunas luminarias, dimensiones secundarias, alturas, filas, pantallas, accesos y edificios cercanos son aproximaciones. El Parque Schneider, las calles, las canchas anexas y los cerros se representan de manera contextual. Los interiores cerrados, como camarines y oficinas, se dejaron fuera por falta de referencias suficientes.

## Investigación y fotografías

- [Club de Deportes Copiapó · Historia del estadio](https://clubdeportescopiapo.cl/estadio/), [Historia del club](https://clubdeportescopiapo.cl/nuestra-historia/) y [ANFP · Memoria 2022 y primer ascenso a Primera División](https://www.anfp.cl/?jet_download=be0db449357057d1aea85b76a2451e7cda821017#page=34).
- [MOP · Reconstrucción inaugurada en 2011](https://arquitectura.mop.gob.cl/gobierno-inaugura-nuevo-estadio-luis-valenzuela-hermosilla-de-copiapo/) y [Cooperativa · Reapertura de 2018](https://www.cooperativa.cl/noticias/deportes/gobierno/ministerio-del-deporte/fabricio-sera-protagonista-en-la-reinauguracion-del-estadio-luis/2018-03-02/101220.html).
- [Gubbins Arquitectos y Lateral Arquitectos · Plantas, cortes, materialidad y relación con Parque Schneider](https://www.archdaily.cl/es/02-107983/en-construccion-estadio-de-copiapo-gubbins-arquitectos-lateral-arquitectos).
- [SMA · Dirección y alumbrado exterior](https://snifa.sma.gob.cl/General/Descargar/20601043991#page=2), [IND · Referencia de calle en Mercado Público](https://www.mercadopublico.cl/PurchaseOrder/Modules/PO/DetailsPurchaseOrder.aspx?qs=gprWZydIas7rB%2FGO3zDEcw%3D%3D) y [OpenStreetMap · Ubicación y contorno](https://www.openstreetmap.org/way/157427529).
- [Diario Chañarcillo · Sectores publicados para Copa Chile 2026](https://www.chanarcillo.cl/comenzo-venta-de-entradas-del-partido-cdcopiapo-v-s-san-luis/) y [Nostálgica · Referencia de accesos para un partido de 2024](https://www.nostalgica.cl/a-que-hora-abren-las-puertas-y-todo-lo-que-debes-saber-si-vas-al-copiapo-colo-colo-este-domingo/).
- [En Cancha · Capacidad publicada de 8.500](https://www.encancha.cl/futbol-chileno/primera-b/2025/10/25/cuanta-gente-podra-ir-a-la-final-del-siglo-en-primera-b/) y [Delegación Presidencial · Ejemplo de aforo autorizado](https://dpratacama.dpr.gob.cl/2023/01/16/delegacion-presidencial-lidera-acciones-de-seguridad-de-cara-al-partido-de-deportes-copiapo/).
- [Atacama Todo Deporte · Conservación de la superficie sintética](https://www.atacamatododeporte.cl/core-aprueba-2-600-millones-para-modernizar-dos-de-los-principales-recintos-deportivos-de-copiapo/) y [estudio del Plan Regulador de Copiapó, sector Hospital y Parque Schneider](https://eae.mma.gob.cl/storage/documents/04_Anteproyecto_Memoria_PRC%20Copiap%C3%B3.pdf#page=88).
- [World Imagery · Esri, referencia aérea](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9). La imagen se usó como referencia de trabajo.

Las fotos de 2024 son de [Carlos Figueroa Rojas](https://commons.wikimedia.org/wiki/Category:Deportes_Copiap%C3%B3_v_Colo-Colo,_10_November_2024). La imagen de las graderías de 2017 es de [Açipni-Lovrij](https://commons.wikimedia.org/wiki/File:Chile,_Copiap%C3%B3,_Gradas_del_Estadio_Luis_Valenzuela_Hermosilla.jpg). La vista exterior de 2012 es de [Seba Flores](https://commons.wikimedia.org/wiki/File:Estadio_Luis_Valenzuela_Hermosilla_-_panoramio_(1).jpg), bajo [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Las demás imágenes están bajo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Todas se redimensionaron y codificaron como WebP. El escudo identifica al equipo y procede de la [ficha de la ANFP](https://www.anfp.cl/clubes/deportes-copiapo/).

## Desarrollo y verificación

El proyecto usa Node.js 24, React, TypeScript, Vite, Three.js y OrbitControls. Las butacas usan instancias y las cubiertas agrupan geometrías por material. La escena WebGL se carga por separado y se renderiza bajo demanda. El perfil móvil limita la densidad de píxeles y desactiva el mapa de sombras.

```sh
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
npm run preview -- --port 4192
```

Con Chromium instalado mediante `npx playwright install chromium`, ejecuta `npm run test:browser`. `LVH_URL` permite usar otro entorno y `LVH_EVIDENCE` guarda capturas. Vercel sirve `dist` con `vercel.json`. El explorador funciona con recursos públicos estáticos y no requiere variables de entorno.

## Luz del partido y alrededores

El simulador calcula la posición solar con SunCalc y la hora civil de Chile. Su eje de cancha utiliza una orientación cartográfica aproximada de 28,4° respecto al norte geográfico. La exposición individual cruza la geometría de la escena a la altura de ojos. Dos proyectores de referencia aportan sombras y el resto completa la cobertura visual. La intensidad es ilustrativa. [Cancha en OpenStreetMap](https://www.openstreetmap.org/way/202109339).

Se representaron las transiciones de cota aproximadas entre los senderos del Parque Schneider y el frente de acceso, y se distinguió la fachada del volumen deportivo oriente. [Contexto del Gobierno Regional de Atacama](https://goreatacama.gob.cl/wp-content/uploads/2022_04_14_01_-INFORME_FINAL.pdf#page=77).
