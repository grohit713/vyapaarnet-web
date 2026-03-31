import React, { useEffect, useState } from 'react';
import { Button } from './Button';
import { X, AlertCircle, CheckCircle2, Info, HelpCircle } from 'lucide-react';

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  type?: 'error' | 'success' | 'info' | 'confirm';
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void;
}

export const Dialog: React.FC<DialogProps> = ({
  isOpen,
  onClose,
  title,
  message,
  type = 'info',
  confirmLabel = 'OK',
  cancelLabel = 'Cancel',
  onConfirm,
}) => {
  const [shouldRender, setShouldRender] = useState(isOpen);

  useEffect(() => {
    if (isOpen) setShouldRender(true);
  }, [isOpen]);

  const handleAnimationEnd = () => {
    if (!isOpen) setShouldRender(false);
  };

  if (!shouldRender) return null;

  const getIcon = () => {
    switch (type) {
      case 'error': return <AlertCircle size={48} color="#ef4444" />;
      case 'success': return <CheckCircle2 size={48} color="#10b981" />;
      case 'confirm': return <HelpCircle size={48} color="#0ea5e9" />;
      default: return <Info size={48} color="#0d9488" />;
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        backdropFilter: 'blur(4px)',
        opacity: isOpen ? 1 : 0,
        transition: 'opacity 0.3s ease',
      }}
      onAnimationEnd={handleAnimationEnd}
    >
      <div
        className={isOpen ? 'animate-dialog-in' : 'animate-dialog-out'}
        style={{
          backgroundColor: 'white',
          borderRadius: '1.25rem',
          width: '100%',
          maxWidth: '440px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          padding: '2.5rem',
          position: 'relative',
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '0.5rem',
            color: 'var(--neutral-gray-400)',
            borderRadius: '50%',
            transition: 'all 0.2s',
          }}
          className="hover:bg-gray-100"
        >
          <X size={20} />
        </button>

        <div style={{ marginBottom: '1.5rem' }}>{getIcon()}</div>

        <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--neutral-gray-900)', marginBottom: '1rem' }}>
          {title}
        </h3>
        
        <p style={{ color: 'var(--neutral-gray-600)', fontSize: '1.1rem', lineHeight: '1.6', marginBottom: '2rem' }}>
          {message}
        </p>

        <div style={{ display: 'flex', gap: '1rem', width: '100%', justifyContent: 'center' }}>
          {type === 'confirm' && (
            <Button variant="outline" style={{ flex: 1 }} onClick={onClose}>
              {cancelLabel}
            </Button>
          )}
          <Button
            style={{ flex: 1 }}
            onClick={() => {
              if (onConfirm) onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
};
