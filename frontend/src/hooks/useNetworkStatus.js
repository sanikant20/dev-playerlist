import { useEffect, useState } from 'react';

function readConnectionInfo() {
  const conn =
    typeof navigator !== 'undefined'
      ? navigator.connection || navigator.mozConnection || navigator.webkitConnection
      : null;
  const effectiveType = conn?.effectiveType || null;
  const saveData = Boolean(conn?.saveData);
  const isSlow = saveData || effectiveType === 'slow-2g' || effectiveType === '2g' || effectiveType === '3g';
  return {
    online: typeof navigator !== 'undefined' ? navigator.onLine : true,
    effectiveType,
    saveData,
    isSlow,
  };
}

export function useNetworkStatus() {
  const [status, setStatus] = useState(readConnectionInfo);

  useEffect(() => {
    const update = () => setStatus(readConnectionInfo());
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    conn?.addEventListener?.('change', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
      conn?.removeEventListener?.('change', update);
    };
  }, []);

  return status;
}
