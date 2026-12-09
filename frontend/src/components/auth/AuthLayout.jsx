import { Link } from 'react-router-dom';
import AuthHeroPanel from './AuthHeroPanel';

/**
 * Khung chung cho trang Đăng nhập / Đăng ký:
 * - Mobile: chỉ hiện form (logo + tiêu đề + form), card full-width.
 * - Desktop (lg+): chia 2 cột, cột giới thiệu bên trái, form bên phải.
 */
export default function AuthLayout({ title, description, hero, children, footer }) {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-canvas px-3 py-4 sm:px-6 sm:py-8 lg:px-8">
      <main className="flex w-full flex-1 items-center justify-center">
        <div className="grid w-full max-w-md grid-cols-1 overflow-hidden rounded-2xl bg-white shadow-[0_20px_50px_rgba(15,23,42,0.08)] ring-1 ring-slate-900/5 sm:rounded-3xl lg:max-w-5xl lg:grid-cols-2">
          <AuthHeroPanel {...hero} className="hidden lg:flex" />

          <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
            <header>
              <Link
                to="/dang-nhap"
                className="group mb-5 inline-flex items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand sm:mb-6"
              >
                <img
                  src="/images/logo.png"
                  alt="Logo GhiChú+"
                  className="h-12 w-auto object-contain transition-transform duration-300 ease-out group-hover:scale-105 sm:h-14"
                />
              </Link>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[1.75rem]">
                {title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">{description}</p>
            </header>

            {children}

            {footer && (
              <div className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-500 sm:mt-7">
                {footer}
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="mx-auto mt-6 flex w-full max-w-5xl flex-col items-center justify-between gap-2 px-1 text-center text-xs text-slate-400 sm:flex-row sm:text-left">
        <p>© 2026 GhiChú+. Dữ liệu ghi chú &amp; chi tiêu được bảo mật riêng tư.</p>
        <Link to="/tro-giup" className="rounded hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-brand">
          Trợ giúp
        </Link>
      </footer>
    </div>
  );
}
