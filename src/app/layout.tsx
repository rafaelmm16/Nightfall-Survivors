import type { Metadata } from 'next';
import './globals.css';
import '../styles/hud.css';
import '../styles/modals.css';
import '../styles/menu.css';

export const metadata: Metadata = {
  title: 'Nightfall Survivors — Sobrevivência Gótica',
  description: 'Jogo web estilo Vampire Survivors construído com Next.js e HTML5 Canvas',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
