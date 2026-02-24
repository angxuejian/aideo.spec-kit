import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Aideo.spec-kit - Text to Video Generator',
  description: 'Generate videos from text descriptions with AI',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <header className="aideo-header h-5">
          {/* <h1>Aideo.spec-kit</h1> */}
        </header>
        <main>
          {children}
        </main>
      </body>
    </html>
  );
}