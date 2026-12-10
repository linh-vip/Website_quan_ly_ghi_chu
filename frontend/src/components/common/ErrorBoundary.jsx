import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { coLoi: false };
  }

  static getDerivedStateFromError() {
    return { coLoi: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught error:', error, errorInfo);
  }

  render() {
    if (this.state.coLoi) {
      return (
        <div className="flex min-h-dvh items-center justify-center bg-[#F4F6F7] px-4 dark:bg-slate-950">
          <div className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-6 text-center shadow-xl dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
              <AlertTriangle className="h-7 w-7" />
            </span>
            <h1 className="mt-4 text-lg font-bold text-slate-900 dark:text-slate-100">
              Đã xảy ra lỗi hiển thị
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400 sm:text-sm">
              Ứng dụng vừa gặp sự cố không mong muốn. Vui lòng tải lại trang để tiếp tục làm việc.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#043947] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#032c37] sm:text-sm"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Tải lại trang</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
