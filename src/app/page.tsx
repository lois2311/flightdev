import Hero from '@/components/home/Hero';
import Problem from '@/components/home/Problem';
import SaleJourney from '@/components/home/SaleJourney';
import TryCaja from '@/components/home/TryCaja';
import Everything from '@/components/home/Everything';
import Highlights from '@/components/home/Highlights';
import FlightDevScene from '@/components/home/FlightDevScene';
import Closing from '@/components/home/Closing';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'FlightDev | Vendra POS y software para empresas en Colombia',
  description: 'Vendra POS separa vender de cobrar: el vendedor arma el pedido, el cliente lleva un código de 4 dígitos y la caja cobra en segundos. Hecho por FlightDev, estudio de software de Manizales.',
  path: '/',
  absoluteTitle: true,
});

// Direction v4 (docs/FLIGHTDEV_CREATIVE_DIRECTION_V4.md): Vendra opens the site, FlightDev signs it.
export default function HomePage() {
  return (
    <>
      <Hero />
      <Problem />
      <SaleJourney />
      <TryCaja />
      <Everything />
      <Highlights />
      <FlightDevScene />
      <Closing />
    </>
  );
}
