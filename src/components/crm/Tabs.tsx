'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [['/crm', 'Hoy'], ['/crm/embudo', 'Embudo'], ['/crm/cotizaciones', 'Cotizaciones']] as const;

export default function Tabs() {
  const path = usePathname();
  return (
    <nav aria-label="CRM" className="flex min-w-0 flex-1 overflow-x-auto">
      {TABS.map(([href, label]) => (
        <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}
          className="inline-flex min-h-14 items-center border-b-2 border-transparent px-2.5 text-[15px] font-semibold text-vuelo/70 hover:text-vuelo aria-[current]:border-enlace aria-[current]:text-vuelo sm:px-4">{label}</Link>
      ))}
    </nav>
  );
}
