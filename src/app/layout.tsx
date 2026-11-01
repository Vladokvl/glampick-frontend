import type { Metadata } from 'next';
import { Manrope, Cormorant_Garamond, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { AppProviders } from '@/components/providers/AppProviders';
import { Header } from '@/components/common/Header';
import { Footer } from '@/components/common/Footer';

const manrope = Manrope({
  variable: '--font-manrope',
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600', '700', '800'],
});

const cormorant = Cormorant_Garamond({
  variable: '--font-cormorant',
  subsets: ['latin', 'cyrillic'],
  weight: ['500', '600', '700'],
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600'],
});

export const metadata: Metadata = {
  title: 'GlamPick — Глемпінги, котеджі та чан-релакс в Україні',
  description:
    'Платформа онлайн-бронювання заміського відпочинку: панорамні куполи, A-frame будинки, карпатські чани на джерельній воді та спа з інтерактивним календарем зайнятості.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="uk"
      className={`${manrope.variable} ${cormorant.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#ECECEE] text-[#1A1A1E] font-sans selection:bg-[#C09A18] selection:text-[#1A1A1E]">
        <AppProviders>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </AppProviders>
      </body>
    </html>
  );
}
