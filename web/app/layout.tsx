import type { Metadata } from 'next';
import './globals.css';
import './layout-refinement-v4-2.css';
import './theme-v5.css';
export const metadata: Metadata = {
  title:'ميزان جواهر | الذكاء المالي واتخاذ القرار',
  description:'ميزان جواهر لإدارة حسابات المنشأة'
};
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="ar" dir="rtl"><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Readex+Pro:wght@500;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap"/></head><body>{children}</body></html>;
}
