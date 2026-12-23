'use client';

import { usePathname } from 'next/navigation';

/** What belongs to the public site and must not reach the team's CRM: its menu and footer, and every visitor metric. */
export default function SiteOnly({ children }: { children: React.ReactNode }) {
  return usePathname().startsWith('/crm') ? null : children;
}
