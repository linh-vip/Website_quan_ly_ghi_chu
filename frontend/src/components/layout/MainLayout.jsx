import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';
import SectionLoader from '../common/SectionLoader';

export default function MainLayout() {
  return (
    <div className="min-h-dvh bg-[#F4F6F7] text-slate-800 transition-colors dark:bg-slate-950 dark:text-slate-100 md:flex md:h-dvh md:flex-col md:overflow-hidden">
      <Header />
      <div className="mx-auto flex w-full max-w-6xl flex-1 gap-5 px-3 py-4 sm:px-6 sm:py-6 md:min-h-0 md:overflow-hidden lg:gap-6">
        <Sidebar />
        <main className="min-w-0 flex-1 pb-[calc(5rem+env(safe-area-inset-bottom))] md:overflow-y-auto md:pb-6 md:pr-1">
          <Suspense fallback={<SectionLoader text="Đang tải trang..." />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
