import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Header from '../components/Header';
import { AuthProvider } from '../context/AuthContext';
import { CartProvider } from '../context/CartContext';
import { WishlistProvider } from '../context/WishlistContext';
import { Toaster } from '@/components/ui/sonner';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: '단국 쇼핑몰',
  description: 'Next.js와 MySQL로 구축된 쇼핑몰 애플리케이션',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body
        className={inter.className}
        style={{ backgroundColor: '#e0f2fe' }}
      >
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <Header />
              <main className="container mx-auto p-4 min-h-[calc(100vh-80px)]">{children}</main>
              <Toaster />
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}