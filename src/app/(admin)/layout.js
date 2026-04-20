import Sidebar from '@/components/layout/Sidebar';
import MobileNav from '@/components/layout/MobileNav';

export const metadata = {
  title: 'Admin — GreenCard',
  description: 'Admin dashboard for managing users, draws, and charities.',
};

export default function AdminLayout({ children }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar isAdmin />
      <main className="flex-1 min-h-screen pb-20 lg:pb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {children}
        </div>
      </main>
      <MobileNav isAdmin />
    </div>
  );
}
