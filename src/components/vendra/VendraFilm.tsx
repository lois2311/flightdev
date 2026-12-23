import { ViewTransition } from 'react';
import ProductFilm from '@/components/product/ProductFilm';
import f from '@/components/product/film.module.css';
import VendraLogo from './VendraLogo';

// The film (docs/video/productos/vendra.py): the seller's phone, the code flying to the register, the receipt.
const FILM = { dir: '/papel/vendra-v1', route: [[0, 0], [0.35, 0.03], [0.85, 0.3], [1.35, 0.38], [1.9, 0.62], [2.55, 0.745], [3.05, 0.93], [3.6, 1]] } as const;

/** Vendra's opening. Vendra context only: the copy and the nav never name FlightDev (VENDRA_BRAND_SYSTEM.md). */
export default function VendraFilm() {
  return (
    <ProductFilm film={FILM} label="Cómo vende Vendra" field="light" className="scene-light bg-voltaje text-noche" scenes={[
      {
        id: 'pide', from: -1, to: 0.5, still: 0.2, alt: 'Un celular con un pedido de tres productos en Vendra, junto a un bombillo y una cinta de papel',
        copy: <>
          {/* Same names as the home's stage: the plate and the headline travel here from "Conocer Vendra". */}
          <ViewTransition name="vendra-logo" share="morph" default="none">
            <span className={`${f.logo} inline-flex w-fit rounded-xl bg-noche px-4 py-3`}><VendraLogo variant="pos" theme="dark" size={26} /></span>
          </ViewTransition>
          <ViewTransition name="vendra-headline" share="morph" default="none">
            <h1><span className="sr-only">Vendra, software POS en Colombia: </span>Vende en el piso. Cobra en la caja.</h1>
          </ViewTransition>
          <p>El software POS para tiendas, ferreterías y restaurantes. Tu vendedor arma el pedido en el celular, al lado del cliente.</p>
          <div className={f.actions}>
            <a href="#demo" data-track="product_cta_click" data-track-label="hero-pedir-demo" data-product="vendra" className="btn btn-primary glass">Pedir una demo</a>
            <a href="#planes" data-track="product_cta_click" data-track-label="hero-consultar-planes" data-product="vendra" className="btn btn-secondary glass">Ver precios</a>
          </div>
        </>,
      },
      {
        id: 'codigo', from: 0.72, to: 1.45, still: 1.1, alt: 'El celular muestra el código 6960 y un total de $25.000',
        copy: <>
          <h2>El pedido se vuelve un código</h2>
          <p>Cuatro dígitos que el cliente lleva a la caja. El vendedor sigue con el siguiente.</p>
        </>,
      },
      {
        id: 'cobra', from: 1.78, to: 2.62, still: 2.4, alt: 'La caja de Vendra con la venta 6960 lista para cobrar',
        copy: <>
          <h2>La caja lo digita y cobra</h2>
          <p>Aparecen los productos y el total. Recibe efectivo, Nequi, Daviplata, Bancolombia, datáfono o una mezcla.</p>
        </>,
      },
      {
        id: 'recibo', from: 2.88, to: 99, still: 3.6, alt: 'Una impresora de papel saca el recibo de la venta',
        copy: <>
          <h2>Sale el recibo. Y la factura DIAN.</h2>
          <p>Impreso o en PDF, desde la misma caja y con la venta ya registrada.</p>
          <div className={f.actions}>
            <a href="#pruebalo" data-track="product_cta_click" data-track-label="film-probar-caja" data-product="vendra" className="btn btn-primary glass">Probar la caja</a>
          </div>
        </>,
      },
    ]} />
  );
}
