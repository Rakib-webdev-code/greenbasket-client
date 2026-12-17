import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'GreenBasket',
  description: 'Fresh produce from your local farmers’ market.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
