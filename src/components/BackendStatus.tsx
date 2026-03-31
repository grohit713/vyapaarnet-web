import { useState, useEffect } from "react";
import axios from "axios";
import { ShieldAlert, ShieldCheck, Loader2 } from "lucide-react";

export function BackendStatus() {
  const [status, setStatus] = useState<"checking" | "online" | "offline">(
    "checking",
  );

  useEffect(() => {
    const checkStatus = async () => {
      try {
        // Try to hit the server's health check endpoint
        await axios.get("http://localhost:5000/api/health");
        setStatus("online");
      } catch (err: unknown) {
        if (err instanceof Error && "response" in err) {
          // Server responded with an error, so it's ONLINE
          setStatus("online");
        } else {
          // Network error, so server is OFFLINE
          setStatus("offline");
        }
      }
    };

    checkStatus();
    const interval = setInterval(checkStatus, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      style={{
        position: "fixed",
        bottom: "1rem",
        left: "1rem",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        gap: "0.5rem",
        padding: "0.5rem 1rem",
        borderRadius: "99px",
        background:
          status === "online"
            ? "#f0fdf4"
            : status === "offline"
              ? "#fef2f2"
              : "#f3f4f6",
        border: `1px solid ${status === "online" ? "#bbf7d0" : status === "offline" ? "#fecaca" : "#e5e7eb"}`,
        boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
        fontSize: "0.75rem",
        fontWeight: 600,
        color:
          status === "online"
            ? "#166534"
            : status === "offline"
              ? "#991b1b"
              : "#374151",
      }}
    >
      {status === "checking" && <Loader2 size={14} className="animate-spin" />}
      {status === "online" && <ShieldCheck size={14} />}
      {status === "offline" && <ShieldAlert size={14} />}
      <span>Server: {status.toUpperCase()}</span>
      {status === "offline" && (
        <span style={{ fontWeight: 400, marginLeft: "0.25rem" }}>
          (Run: node server/index.js)
        </span>
      )}
    </div>
  );
}
