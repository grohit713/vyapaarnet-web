import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Card } from "../../components/common/Card";
import { Button } from "../../components/common/Button";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";

export const PaymentSuccess: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [verifying, setVerifying] = useState(true);
  const [status, setStatus] = useState<"success" | "failed" | "pending">(
    "pending",
  );

  useEffect(() => {
    const verifyPayment = async () => {
      const orderId = searchParams.get("order_id");
      const paymentId = searchParams.get("payment_id");
      const status = searchParams.get("status");

      if (status === "CHARGED" && orderId && paymentId) {
        try {
          // Verify payment with server
          const response = await fetch(
            "http://localhost:5000/api/payments/juspay/verify",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                order_id: orderId,
              }),
            },
          );

          if (response.ok) {
            setStatus("success");
          } else {
            setStatus("failed");
          }
        } catch (error) {
          console.error("Payment verification failed:", error);
          setStatus("failed");
        }
      } else {
        setStatus("failed");
      }

      setVerifying(false);
    };

    verifyPayment();
  }, [searchParams]);

  if (verifying) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "var(--neutral-gray-50)",
        }}
      >
        <Card
          style={{ padding: "3rem", textAlign: "center", maxWidth: "400px" }}
        >
          <Loader2
            className="animate-spin"
            size={48}
            style={{ margin: "0 auto 1rem", color: "var(--primary-teal)" }}
          />
          <h2
            style={{
              fontSize: "1.5rem",
              fontWeight: 700,
              marginBottom: "1rem",
            }}
          >
            Verifying Payment
          </h2>
          <p style={{ color: "var(--neutral-gray-600)" }}>
            Please wait while we confirm your payment...
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "var(--neutral-gray-50)",
      }}
    >
      <Card style={{ padding: "3rem", textAlign: "center", maxWidth: "400px" }}>
        {status === "success" ? (
          <>
            <CheckCircle
              size={64}
              style={{ margin: "0 auto 1rem", color: "#10b981" }}
            />
            <h2
              style={{
                fontSize: "1.5rem",
                fontWeight: 700,
                marginBottom: "1rem",
                color: "#10b981",
              }}
            >
              Payment Successful!
            </h2>
            <p
              style={{ color: "var(--neutral-gray-600)", marginBottom: "2rem" }}
            >
              Your order has been placed successfully. You will receive a
              confirmation email shortly.
            </p>
            <Button
              onClick={() => navigate("/buyer/dashboard")}
              style={{ width: "100%" }}
            >
              Continue Shopping
            </Button>
          </>
        ) : (
          <>
            <XCircle
              size={64}
              style={{ margin: "0 auto 1rem", color: "#ef4444" }}
            />
            <h2
              style={{
                fontSize: "1.5rem",
                fontWeight: 700,
                marginBottom: "1rem",
                color: "#ef4444",
              }}
            >
              Payment Failed
            </h2>
            <p
              style={{ color: "var(--neutral-gray-600)", marginBottom: "2rem" }}
            >
              We couldn't process your payment. Please try again or contact
              support.
            </p>
            <Button
              onClick={() => navigate("/buyer/dashboard")}
              style={{ width: "100%" }}
            >
              Try Again
            </Button>
          </>
        )}
      </Card>
    </div>
  );
};
