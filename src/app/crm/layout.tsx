import type { Metadata } from 'next';

export const metadata: Metadata = { title: { default: 'CRM', template: '%s | CRM' }, robots: { index: false, follow: false } };

export default function CrmLayout({ children }: LayoutProps<'/crm'>) {
  return <div className="min-h-dvh bg-nube text-vuelo">{children}</div>;
}
