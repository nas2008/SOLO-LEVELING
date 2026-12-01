import { useEffect, useState } from 'react';

function PWAUpdateBanner() {
  const [show, setShow] = useState(false);
  const [reg, setReg] = useState(null);

  useEffect(() => {
    const handleUpdateAvailable = (event) => {
      setReg(event.detail);
      setShow(true);
    };

    window.addEventListener('levelup:sw-update', handleUpdateAvailable);

    return () => {
      window.removeEventListener(
        'levelup:sw-update',
        handleUpdateAvailable
      );
    };
  }, []);

  const handleUpdate = () => {
    if (reg?.waiting) {
      reg.waiting.postMessage({ type: 'SKIP_WAITING' });
    }

    window.location.reload();
  };

  if (!show) {
    return null;
  }

  return (
    <div
      role="alert"
      style={{
        position: 'fixed',
        bottom: '20px',
        left: '20px',
        right: '20px',
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        padding: '14px 18px',
        border: '1px solid rgba(0, 255, 255, 0.5)',
        borderRadius: '10px',
        background: 'rgba(5, 10, 15, 0.95)',
        color: '#00ffff',
        fontFamily: 'inherit',
        boxShadow: '0 0 25px rgba(0, 255, 255, 0.2)',
      }}
    >
      <span>NEW VERSION AVAILABLE</span>

      <button
        onClick={handleUpdate}
        style={{
          padding: '8px 16px',
          border: '1px solid rgba(0, 255, 255, 0.7)',
          borderRadius: '6px',
          background: 'transparent',
          color: '#00ffff',
          cursor: 'pointer',
          fontWeight: '600',
        }}
      >
        UPDATE
      </button>
    </div>
  );
}

export default PWAUpdateBanner;