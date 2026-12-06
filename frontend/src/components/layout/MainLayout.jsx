import { Outlet } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';

export default function MainLayout() {
  return (
    <div className="min-h-screen bg-[#F4F6F7] text-slate-800 lg:flex lg:h-screen lg:flex-col lg:overflow-hidden">
      <Header />
      <div className="mx-auto flex w-full max-w-6xl flex-1 gap-6 px-4 py-5 sm:px-6 sm:py-7 lg:min-h-0 lg:overflow-hidden">
        <Sidebar />
        <main className="min-w-0 flex-1 lg:overflow-y-auto lg:pr-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
