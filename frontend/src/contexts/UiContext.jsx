import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import GlobalLoader from '../components/common/GlobalLoader';
import FloatingAlert from '../components/common/FloatingAlert';

const UiContext = createContext(null);

export function UiProvider({ children }) {
  const [loadingCount, setLoadingCount] = useState(0);
  const [alert, setAlert] = useState(null); // { type: 'success'|'error'|'warning', title, message }
  const thongKeCacheRef = useRef(new Map());
  const [cheDoToi, setCheDoToi] = useState(() => {
    const daLuu = localStorage.getItem('theme');
    if (daLuu === 'dark') return true;
    if (daLuu === 'light') return false;
    return false;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', cheDoToi);
    localStorage.setItem('theme', cheDoToi ? 'dark' : 'light');

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', cheDoToi ? '#0F172A' : '#FFFFFF');
    }
    const appleStatusMeta = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
    if (appleStatusMeta) {
      appleStatusMeta.setAttribute('content', cheDoToi ? 'black-translucent' : 'default');
    }
  }, [cheDoToi]);

  const toggleCheDoToi = useCallback(() => {
    setCheDoToi((prev) => !prev);
  }, []);

  const showLoader = useCallback(() => setLoadingCount((c) => c + 1), []);
  const hideLoader = useCallback(() => setLoadingCount((c) => Math.max(0, c - 1)), []);

  const showAlert = useCallback((type, message, title = '') => {
    setAlert({ type, message, title, id: Date.now() });
  }, []);

  const closeAlert = useCallback(() => setAlert(null), []);

  const getThongKeCache = useCallback((key) => thongKeCacheRef.current.get(key), []);

  const setThongKeCache = useCallback((key, data) => {
    thongKeCacheRef.current.set(key, data);
  }, []);

  const invalidateThongKeCache = useCallback(() => {
    thongKeCacheRef.current.clear();
  }, []);

  return (
    <UiContext.Provider
      value={{
        showLoader,
        hideLoader,
        showAlert,
        closeAlert,
        cheDoToi,
        toggleCheDoToi,
        getThongKeCache,
        setThongKeCache,
        invalidateThongKeCache,
      }}
    >
      {children}
      {loadingCount > 0 && <GlobalLoader />}
      {alert && <FloatingAlert alert={alert} onClose={closeAlert} />}
    </UiContext.Provider>
  );
}

export const useUi = () => useContext(UiContext);
