'use client';

import { useState } from 'react';
import type { ProductId } from '@/content/pricing';
import AfterQuote from './AfterQuote';
import PaperStage from './PaperStage';
import QuoteBuilder from './QuoteBuilder';

/** The home's opening: the paper stage, the quote it turns into and what happens after asking for it. A scene's "Cotizar" opens the quote on its product. */
export default function PaperHome() {
  const [product, setProduct] = useState<ProductId>('vendra');
  return <><PaperStage onQuote={setProduct} /><QuoteBuilder product={product} onProduct={setProduct} /><AfterQuote product={product} /></>;
}
