import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ToastProvider } from '@/components/ui/toast';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: {
    template: '%s | ExamForge',
    default: 'ExamForge - Practice Smarter, Test Yourself',
  },
  description: 'Production-ready exam preparation platform for all your competitive examination needs.',
  keywords: ['exam', 'preparation', 'mock tests', 'practice', 'leaderboard', 'GATE', 'JEE', 'NEET', 'SSC'],
  openGraph: {
    title: 'ExamForge',
    description: 'Practice smarter, test yourself, and improve your rank every day.',
    url: 'https://examforge.com',
    siteName: 'ExamForge',
    locale: 'en_US',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} font-sans min-h-screen antialiased flex flex-col`}
        suppressHydrationWarning
      >
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
