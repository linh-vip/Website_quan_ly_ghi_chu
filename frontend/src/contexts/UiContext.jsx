import { createContext, useContext, useState, useCallback } from 'react';
import GlobalLoader from '../components/common/GlobalLoader';
import FloatingAlert from '../components/common/FloatingAlert';

const UiContext = createContext(null);

export function UiProvider({ children }) {
  const [loadingCount, setLoadingCount] = useState(0);
  const [alert, setAlert] = useState(null); // { type: 'success'|'error'|'warning', title, message }

  const showLoader = useCallback(() => setLoadingCount((c) => c + 1), []);
  const hideLoader = useCallback(() => setLoadingCount((c) => Math.max(0, c - 1)), []);

  const showAlert = useCallback((type, message, title = '') => {
    setAlert({ type, message, title, id: Date.now() });
  }, []);

  const closeAlert = useCallback(() => setAlert(null), []);

  return (
    <UiContext.Provider value={{ showLoader, hideLoader, showAlert, closeAlert }}>
      {children}
      {loadingCount > 0 && <GlobalLoader />}
      {alert && <FloatingAlert alert={alert} onClose={closeAlert} />}
    </UiContext.Provider>
  );
}

export const useUi = () => useContext(UiContext);