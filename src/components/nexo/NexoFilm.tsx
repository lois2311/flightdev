import ProductFilm from '@/components/product/ProductFilm';
import f from '@/components/product/film.module.css';
import { NexoLogo } from './NexoMarks';

// The film (docs/video/productos/nexo.py): the car rolls in, gets its damages pinned, goes up on the lift and becomes a board.
const FILM = { dir: '/papel/nexo-v1', route: [[0, 0], [0.4, 0.13], [0.95, 0.33], [1.5, 0.42], [2, 0.63], [2.65, 0.76], [3.15, 0.93], [3.7, 1]] } as const;

export default function NexoFilm() {
  return (
    <ProductFilm film={FILM} label="Cómo trabaja un taller con Nexo" field="dark" className="scene-dark bg-nexo-noche text-hueso" scenes={[
      {
        id: 'llega', from: -1, to: 0.5, still: 0.4, alt: 'Un carro de papel entra al taller',
        copy: <>
          <span className={`${f.logo} inline-flex w-fit`}><NexoLogo variant="endorsed" theme="dark" height={34} /></span>
          <h1><span className="sr-only">Nexo, software para talleres mecánicos en Colombia: </span>Cada carro, con prueba de cómo llegó</h1>
          <p>El software para talleres y flotas en Colombia. Recibes con fotos, cotizas por enlace y facturas ante la DIAN.</p>
          <div className={f.actions}>
            <a href="#demo" data-track="product_cta_click" data-track-label="hero-pedir-demo" data-product="nexo" className="btn btn-primary">Pedir una demo</a>
            <a href="#tablero" className="btn btn-secondary glass">Ver el tablero</a>
          </div>
        </>,
      },
      {
        id: 'documenta', from: 0.82, to: 1.62, still: 1.3, alt: 'Una tablet con el mapa de daños del carro',
        copy: <>
          <h2>Los golpes que ya traía quedan marcados</h2>
          <p>La recepción toma diez fotos guiadas y señala cada daño en la tablet. Todo se sella con fecha y hora.</p>
        </>,
      },
      {
        id: 'aprueba', from: 1.95, to: 2.72, still: 2.5, alt: 'El carro en el elevador y un celular con la cotización aprobada',
        copy: <>
          <h2>El cliente aprueba desde su celular</h2>
          <p>Abre un enlace y autoriza trabajo por trabajo, sin instalar nada ni crear una cuenta.</p>
        </>,
      },
      {
        id: 'tablero-film', from: 3.02, to: 99, still: 3.7, alt: 'El tablero de órdenes de Nexo en un monitor',
        copy: <>
          <h2>Y tú ves todo el taller</h2>
          <p>Cada placa en su etapa, con lo que falta y quién responde.</p>
          <div className={f.actions}>
            <a href="#aprobacion" data-track="product_cta_click" data-track-label="film-aprobar" data-product="nexo" className="btn btn-primary">Aprobar una cotización</a>
          </div>
        </>,
      },
    ]} />
  );
}
