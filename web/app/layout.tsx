import type { Metadata } from 'next';
import './globals.css';
import './layout-refinement-v4-2.css';
export const metadata: Metadata = {
  title:'ميزان جواهر | الذكاء المالي واتخاذ القرار',
  description:'ميزان جواهر لإدارة حسابات المنشأة'
};
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}
