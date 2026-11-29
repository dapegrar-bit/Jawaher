import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title:'ميزان جواهر | المحاسبة الذكية',
  description:'ميزان جواهر - نسخة تجريبية موحدة لإدارة الحسابات والمبيعات والمشتريات والتقارير'
};
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="ar" dir="rtl"><body><nav className="suite"><b>ميزان جواهر</b><a href="/suite/index.html">دليل مساحات العمل</a><a href="/suite/management/index.html">إدارة الأعمال</a><a href="/">المحاسبة المتصلة</a></nav>{children}</body></html>;
}
