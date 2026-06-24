import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, Info, X, AlertTriangle } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

// Global helper to trigger toast
export const showToast = (message: string, type: ToastType = 'success') => {
  const event = new CustomEvent('electro-toast', {
    detail: { message, type }
  });
  window.dispatchEvent(event);
};

export const ToastContainer: React.FC = () => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const handleToast = (e: Event) => {
      const customEvent = e as CustomEvent<{ message: string; type: ToastType }>;
      const { message, type } = customEvent.detail;
      const id = `${Date.now()}-${Math.random()}`;

      setToasts(prev => [...prev, { id, message, type }]);

      // Auto dismiss after 3 seconds
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, 3000);
    };

    window.addEventListener('electro-toast', handleToast);
    return () => window.removeEventListener('electro-toast', handleToast);
  }, []);

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  return (
    <div style={containerStyle}>
      {toasts.map(toast => (
        <div key={toast.id} style={{ ...toastCardStyle, ...typeStyles[toast.type] }} className="slide-up">
          <div style={iconContainerStyle}>
            {toast.type === 'success' && <CheckCircle size={18} />}
            {toast.type === 'error' && <AlertCircle size={18} />}
            {toast.type === 'warning' && <AlertTriangle size={18} />}
            {toast.type === 'info' && <Info size={18} />}
          </div>
          <div style={messageStyle}>{toast.message}</div>
          <button onClick={() => removeToast(toast.id)} style={closeButtonStyle}>
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
};

// Simple inline styles to avoid modular CSS complexities for small utilities
const containerStyle: React.CSSProperties = {
  position: 'fixed',
  top: '24px',
  right: '24px',
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
  zIndex: 9999,
  maxWidth: '350px',
  width: 'calc(100vw - 48px)'
};

const toastCardStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  padding: '12px 16px',
  borderRadius: '8px',
  background: '#121829',
  border: '1px solid #1e293b',
  boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
  color: '#f8fafc',
  fontSize: '0.875rem',
  pointerEvents: 'auto'
};

const iconContainerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginRight: '12px',
  flexShrink: 0
};

const messageStyle: React.CSSProperties = {
  flexGrow: 1,
  marginRight: '12px',
  lineHeight: 1.4
};

const closeButtonStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  color: '#94a3b8',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '2px',
  borderRadius: '4px',
  transition: 'color 0.15s ease'
};

const typeStyles: Record<ToastType, React.CSSProperties> = {
  success: {
    borderColor: 'rgba(16, 185, 129, 0.4)',
    borderLeft: '4px solid #10b981',
    color: '#ecfdf5'
  },
  error: {
    borderColor: 'rgba(244, 63, 94, 0.4)',
    borderLeft: '4px solid #f43f5e',
    color: '#fff1f2'
  },
  warning: {
    borderColor: 'rgba(245, 158, 11, 0.4)',
    borderLeft: '4px solid #f59e0b',
    color: '#fffbeb'
  },
  info: {
    borderColor: 'rgba(0, 229, 255, 0.4)',
    borderLeft: '4px solid #00e5ff',
    color: '#ecfeff'
  }
};
