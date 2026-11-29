import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ميزان جواهر | MIZAN JAWAHER',
  description: 'منصة ميزان جواهر الذكية لإدارة المشروع والمال والقرار',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}
