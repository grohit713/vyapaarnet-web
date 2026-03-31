import React, { useEffect, useState, useCallback } from "react";
import { CheckCircle, XCircle, AlertCircle, Info, X } from "lucide-react";

export type ToastType = "success" | "error" | "warning" | "info";

interface ToastProps {
  message: string;
  type: ToastType;
  duration?: number;
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({
  message,
  type,
  duration = 3000,
  onClose,
}) => {
  const [isExiting, setIsExiting] = useState(false);

  const handleClose = useCallback(() => {
    setIsExiting(true);
    setTimeout(onClose, 300); // Match animation duration
  }, [onClose]);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, handleClose]);

  const getTheme = () => {
    switch (type) {
      case "success":
        return {
          bg: "#f0fdf4",
          border: "#bbf7d0",
          text: "#166534",
          icon: <CheckCircle size={20} color="#15803d" />,
          progress: "#22c55e",
        };
      case "error":
        return {
          bg: "#fef2f2",
          border: "#fecaca",
          text: "#991b1b",
          icon: <XCircle size={20} color="#b91c1c" />,
          progress: "#ef4444",
        };
      case "warning":
        return {
          bg: "#fffbeb",
          border: "#fef3c7",
          text: "#92400e",
          icon: <AlertCircle size={20} color="#d97706" />,
          progress: "#f59e0b",
        };
      default:
        return {
          bg: "#f0f9ff",
          border: "#e0f2fe",
          text: "#075985",
          icon: <Info size={20} color="#0284c7" />,
          progress: "#0ea5e9",
        };
    }
  };

  const theme = getTheme();

  return (
    <div
      style={{
        position: "fixed",
        top: "20px",
        right: "20px",
        zIndex: 9999,
        padding: "1rem 1.25rem",
        borderRadius: "0.75rem",
        backgroundColor: theme.bg,
        border: `1px solid ${theme.border}`,
        color: theme.text,
        boxShadow:
          "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
        display: "flex",
        alignItems: "center",
        gap: "0.75rem",
        minWidth: "300px",
        maxWidth: "450px",
        animation: isExiting
          ? "toast-slide-out 0.3s ease-in forwards"
          : "toast-slide-in 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        overflow: "hidden",
      }}
    >
      <div style={{ flexShrink: 0 }}>{theme.icon}</div>
      <div style={{ flex: 1, fontSize: "0.875rem", fontWeight: 500 }}>
        {message}
      </div>
      <button
        onClick={handleClose}
        style={{
          flexShrink: 0,
          background: "none",
          border: "none",
          cursor: "pointer",
          color: "inherit",
          opacity: 0.5,
          padding: "2px",
          display: "flex",
          alignItems: "center",
        }}
      >
        <X size={16} />
      </button>

      {/* Progress Bar */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          height: "3px",
          backgroundColor: theme.progress,
          animation: `toast-progress ${duration}ms linear forwards`,
        }}
      />

      <style>{`
        @keyframes toast-slide-in {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes toast-slide-out {
          from { transform: translateX(0); opacity: 1; }
          to { transform: translateX(100%); opacity: 0; }
        }
        @keyframes toast-progress {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
    </div>
  );
};
