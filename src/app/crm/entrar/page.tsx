import type { Metadata } from 'next';
import SignIn from '@/components/crm/SignIn';
import FlightDevLogo from '@/components/site/FlightDevLogo';

export const metadata: Metadata = { title: 'Entrar' };

export default async function SignInPage({ searchParams }: PageProps<'/crm/entrar'>) {
  const { sin } = await searchParams;
  return (
    <div className="mx-auto grid min-h-dvh max-w-sm content-center px-5 py-10">
      <FlightDevLogo height={26} />
      <h1 className="mt-8 font-grotesk text-3xl font-bold tracking-tight">Entrar al CRM</h1>
      <SignIn notice={sin === 'acceso' ? 'Tu cuenta ya no tiene acceso al CRM. Pídeselo al administrador.' : undefined} />
    </div>
  );
}
