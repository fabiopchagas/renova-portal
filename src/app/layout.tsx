import '@renova/ui/tokens.css';
import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { AccountLinks } from '@/features/auth/components/AccountLinks';

export const metadata: Metadata = {
  title: { default: 'Renova · Gestão de assinaturas', template: '%s · Renova' },
  description:
    'Cobrança recorrente, métricas de MRR e gestão de clientes para negócios por assinatura.',
  applicationName: 'Renova',
};

export const viewport: Viewport = {
  themeColor: '#0f665e',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="pt-BR" data-theme="light">
      <body>
        <a href="#content" className="skip-link">
          Pular para o conteúdo
        </a>
        <SiteHeader
          account={
            <Suspense fallback={null}>
              <AccountLinks />
            </Suspense>
          }
        />
        <main id="content" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
