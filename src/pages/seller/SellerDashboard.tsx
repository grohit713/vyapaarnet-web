import React, { useState } from "react";
import { Button } from "../../components/common/Button";
import { Card } from "../../components/common/Card";
import { Input } from "../../components/common/Input";
import { authService, type User } from "../../services/auth";
import { useNavigate } from "react-router-dom";
import { Dialog } from "../../components/common/Dialog";
import axios from "axios";
import { BackendStatus } from "../../components/BackendStatus";
import {
  LogOut,
  LayoutDashboard,
  Package,
  TrendingUp,
  Settings,
  Factory,
  Plus,
  Search,
  Edit,
  Trash2,
  CheckCircle,
  Loader2,
  Globe,
  Menu,
  X,
  Wallet,
  ArrowUpRight,
  ArrowUpCircle,
  Clock,
  CreditCard,
  Building,
  ArrowLeft,
} from "lucide-react";
import { ExportEligibilityChecker } from "./ExportEligibilityChecker";
import { db, auth } from "../../config/firebase";
import {
  collection,
  setDoc,
  onSnapshot,
  query,
  where,
  Timestamp,
  updateDoc,
  doc,
  getDoc,
  deleteDoc,
} from "firebase/firestore";
import { useToast } from "../../components/common/ToastProvider";

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  moq: number;
  unit: string;
  description: string;
  manufacturerId: string;
  manufacturerName: string;
  createdAt: Timestamp;
}

interface Order {
  id: string;
  productId: string;
  productName: string;
  manufacturerId: string;
  manufacturerName: string;
  quantity: number;
  unit: string;
  pricePerUnit: number;
  totalPrice: number;
  status: "pending" | "confirmed" | "shipped" | "delivered" | "declined";
  buyerId: string;
  buyerName: string;
  buyerCompany?: string;
  displayId?: string;
  createdAt: Timestamp;
}

interface Transaction {
  id: string;
  amount: number;
  status: string;
  bankDetails?: string;
  createdAt: Timestamp;
}

// ... existing code ...
type View =
  | "dashboard"
  | "products"
  | "orders"
  | "profile"
  | "add-product"
  | "export-eligibility"
  | "wallet"
  | "bank-account";

function OrdersList() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const user = authService.getCurrentUser();
  const { showToast } = useToast();

  React.useEffect(() => {
    if (!user?.id) return;

    const q = query(
      collection(db, "orders"),
      where("manufacturerId", "==", user.id),
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const ordersData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Order[];

        // Safer sorting using numeric check
        const sorted = [...ordersData].sort((a: Order, b: Order) => {
          const timeA = a.createdAt?.seconds || a.createdAt?.toMillis?.() || 0;
          const timeB = b.createdAt?.seconds || b.createdAt?.toMillis?.() || 0;
          return timeB - timeA;
        });

        setOrders(sorted);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching orders:", error);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [user?.id]);

  const handleUpdateStatus = async (
    orderId: string,
    newStatus: Order["status"],
  ) => {
    try {
      const orderRef = doc(db, "orders", orderId);
      await updateDoc(orderRef, { status: newStatus });
    } catch (error) {
      console.error("Error updating order:", error);
      showToast("Failed to update order status", "error");
    }
  };

  return (
    <div className="animate-fade-in">
      <h1 style={{ fontSize: "2rem", fontWeight: 700, marginBottom: "2rem" }}>
        Orders & Inquiries
      </h1>

      <Card style={{ padding: "0", overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "0.875rem",
            }}
          >
            <thead
              style={{
                backgroundColor: "var(--neutral-gray-50)",
                color: "var(--neutral-gray-600)",
                textAlign: "left",
              }}
            >
              <tr>
                <th style={{ padding: "1rem", fontWeight: 600 }}>Product</th>
                <th style={{ padding: "1rem", fontWeight: 600 }}>Buyer</th>
                <th style={{ padding: "1rem", fontWeight: 600 }}>
                  Qty / Price
                </th>
                <th style={{ padding: "1rem", fontWeight: 600 }}>Total</th>
                <th style={{ padding: "1rem", fontWeight: 600 }}>Status</th>
                <th
                  style={{
                    padding: "1rem",
                    fontWeight: 600,
                    textAlign: "right",
                  }}
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{ padding: "2rem", textAlign: "center" }}
                  >
                    <Loader2
                      className="animate-spin"
                      style={{ margin: "0 auto" }}
                    />
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      padding: "2rem",
                      textAlign: "center",
                      color: "var(--neutral-gray-500)",
                    }}
                  >
                    No orders found yet.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr
                    key={order.id}
                    style={{
                      borderBottom: "1px solid var(--neutral-gray-100)",
                    }}
                  >
                    <td style={{ padding: "1rem" }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.75rem",
                        }}
                      >
                        <div
                          style={{
                            width: "2.5rem",
                            height: "2.5rem",
                            borderRadius: "0.25rem",
                            backgroundColor: "var(--neutral-gray-50)",
                            overflow: "hidden",
                            flexShrink: 0,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            border: "1px solid var(--neutral-gray-100)",
                          }}
                        >
                          <img
                            src="/logo.png"
                            alt="Order logo"
                            style={{
                              width: "80%",
                              height: "80%",
                              objectFit: "contain",
                            }}
                          />
                        </div>
                        <div>
                          <div
                            style={{
                              fontWeight: 600,
                              color: "var(--primary-teal)",
                              fontSize: "0.8125rem",
                            }}
                          >
                            {order.displayId ||
                              `#ORD-${order.id.slice(0, 8).toUpperCase()}`}
                          </div>
                          <div style={{ fontWeight: 500 }}>
                            {order.productName || "Unknown Product"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "1rem" }}>
                      <div
                        style={{
                          fontWeight: 600,
                          color: "var(--neutral-gray-800)",
                        }}
                      >
                        {order.buyerName || "Unknown Buyer"}
                      </div>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: "var(--neutral-gray-500)",
                        }}
                      >
                        {order.buyerCompany || "N/A"}
                      </div>
                    </td>
                    <td style={{ padding: "1rem" }}>
                      {order.quantity} {order.unit} x ₹{order.pricePerUnit}
                    </td>
                    <td style={{ padding: "1rem", fontWeight: 600 }}>
                      ₹{order.totalPrice}
                    </td>
                    <td style={{ padding: "1rem" }}>
                      <StatusBadge status={order.status} />
                    </td>
                    <td style={{ padding: "1rem", textAlign: "right" }}>
                      {order.status === "pending" && (
                        <div
                          style={{
                            display: "flex",
                            gap: "0.5rem",
                            justifyContent: "flex-end",
                          }}
                        >
                          <Button
                            size="sm"
                            variant="ghost"
                            style={{
                              color: "var(--danger-red)",
                              borderColor: "var(--danger-red)",
                            }}
                            onClick={() =>
                              handleUpdateStatus(order.id, "declined")
                            }
                          >
                            Decline
                          </Button>
                          <Button
                            size="sm"
                            onClick={() =>
                              handleUpdateStatus(order.id, "confirmed")
                            }
                          >
                            Accept
                          </Button>
                        </div>
                      )}
                      {order.status === "confirmed" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            handleUpdateStatus(order.id, "shipped")
                          }
                        >
                          Mark Shipped
                        </Button>
                      )}
                      {order.status === "shipped" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            handleUpdateStatus(order.id, "delivered")
                          }
                        >
                          Mark Delivered
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  let styles = { bg: "#f3f4f6", color: "#4b5563" };

  switch (status) {
    case "pending":
      styles = { bg: "#fff7ed", color: "#c2410c" };
      break;
    case "confirmed":
      styles = { bg: "#dcfce7", color: "#15803d" };
      break;
    case "shipped":
      styles = { bg: "#e0f2fe", color: "#0369a1" };
      break;
    case "delivered":
      styles = { bg: "#f0fdf4", color: "#166534" };
      break;
    case "declined":
      styles = { bg: "#fef2f2", color: "#b91c1c" };
      break;
  }

  return (
    <span
      style={{
        padding: "0.25rem 0.625rem",
        borderRadius: "9999px",
        fontSize: "0.75rem",
        fontWeight: 600,
        backgroundColor: styles.bg,
        color: styles.color,
        textTransform: "capitalize",
      }}
    >
      {status}
    </span>
  );
}

export const SellerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [user, setUser] = useState<User | null>(authService.getCurrentUser());
  const [view, setView] = useState<View>("dashboard");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [dialog, setDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: "error" | "success" | "info" | "confirm";
    onConfirm?: () => void;
  }>({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
  });

  const showDialog = (
    title: string,
    message: string,
    type: "error" | "success" | "info" | "confirm" = "info",
    onConfirm?: () => void,
  ) => {
    setDialog({ isOpen: true, title, message, type, onConfirm });
  };

  React.useEffect(() => {
    const authUser = authService.getCurrentUser();
    if (!authUser?.id) return;

    // Sync user document from Firestore
    const userRef = doc(db, "users", authUser.id);
    const unsubscribe = onSnapshot(userRef, (snapshot) => {
      if (snapshot.exists()) {
        const userData = { ...snapshot.data(), id: snapshot.id } as User;
        setUser(userData);
        // Also update local storage to keep it in sync for other pages/tabs
        localStorage.setItem(
          "vyapaarnet_current_user",
          JSON.stringify(userData),
        );
      }
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = () => {
    authService.logout();
    navigate("/login");
  };

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const closeSidebar = () => setIsSidebarOpen(false);

  const handleViewChange = (newView: View) => {
    setView(newView);
    closeSidebar();
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        background: "var(--neutral-gray-50)",
      }}
    >
      {/* Mobile Header */}
      <header
        className="show-mobile"
        style={{
          display: "none",
          backgroundColor: "white",
          padding: "1rem",
          borderBottom: "1px solid var(--neutral-gray-200)",
          position: "sticky",
          top: 0,
          zIndex: 60,
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div
          style={{
            color: "var(--primary-teal)",
            fontWeight: 800,
            fontSize: "1.25rem",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
          }}
        >
          <Factory size={24} /> VyapaarNet
        </div>
        <button
          onClick={toggleSidebar}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            color: "var(--neutral-gray-800)",
          }}
        >
          <Menu size={28} />
        </button>
      </header>

      <div style={{ display: "flex", flex: 1, position: "relative" }}>
        {/* Sidebar Overlay (Mobile) */}
        {isSidebarOpen && (
          <div
            onClick={closeSidebar}
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(0,0,0,0.5)",
              zIndex: 70,
            }}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`sidebar-modern ${isSidebarOpen ? "open" : ""}`}
          style={{
            width: "280px",
            backgroundColor: "white",
            borderRight: "1px solid var(--neutral-gray-200)",
            height: "100vh",
            position: "sticky",
            top: 0,
            display: "flex",
            flexDirection: "column",
            zIndex: 80,
            transition: "transform 0.3s ease",
          }}
        >
          <div
            style={{
              padding: "2rem 1.5rem",
              borderBottom: "1px solid var(--neutral-gray-100)",
            }}
            className="hidden-mobile"
          >
            <div
              style={{
                color: "var(--primary-teal)",
                fontWeight: 800,
                fontSize: "1.5rem",
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
              }}
            >
              <div
                style={{
                  padding: "0.5rem",
                  background: "var(--primary-teal-light)",
                  borderRadius: "0.5rem",
                }}
              >
                <Factory size={24} color="var(--primary-teal)" />
              </div>
              VyapaarNet
            </div>
          </div>

          <div
            className="show-mobile"
            style={{
              display: "none",
              padding: "1.5rem",
              justifyContent: "space-between",
              alignItems: "center",
              borderBottom: "1px solid var(--neutral-gray-100)",
            }}
          >
            <div style={{ fontWeight: 800, color: "var(--primary-teal)" }}>
              VyapaarNet
            </div>
            <button
              onClick={closeSidebar}
              style={{ background: "none", border: "none", cursor: "pointer" }}
            >
              <X size={24} />
            </button>
          </div>

          <nav style={{ flex: 1, padding: "1.5rem 1rem" }}>
            <div
              style={{
                marginBottom: "0.75rem",
                padding: "0 0.75rem",
                fontSize: "0.75rem",
                fontWeight: 600,
                color: "var(--neutral-gray-400)",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Main Menu
            </div>

            <NavButton
              active={view === "dashboard"}
              onClick={() => handleViewChange("dashboard")}
              icon={<LayoutDashboard size={20} />}
            >
              Overview
            </NavButton>
            <NavButton
              active={view === "products" || view === "add-product"}
              onClick={() => handleViewChange("products")}
              icon={<Package size={20} />}
            >
              Products
            </NavButton>
            <NavButton
              active={view === "orders"}
              onClick={() => handleViewChange("orders")}
              icon={<TrendingUp size={20} />}
            >
              Orders & Inquiries
            </NavButton>
            <NavButton
              active={view === "wallet"}
              onClick={() => handleViewChange("wallet")}
              icon={<Wallet size={20} />}
            >
              Wallet & Earnings
            </NavButton>
            <NavButton
              active={view === "bank-account"}
              onClick={() => handleViewChange("bank-account")}
              icon={<Factory size={20} />}
            >
              Bank Account
            </NavButton>
            <NavButton
              active={view === "export-eligibility"}
              onClick={() => handleViewChange("export-eligibility")}
              icon={<Globe size={20} />}
            >
              AI Trade Intelligence
            </NavButton>

            <div
              style={{
                margin: "1.5rem 0 0.75rem",
                padding: "0 0.75rem",
                fontSize: "0.75rem",
                fontWeight: 600,
                color: "var(--neutral-gray-400)",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Account
            </div>
            <NavButton
              active={view === "profile"}
              onClick={() => handleViewChange("profile")}
              icon={<Settings size={20} />}
            >
              Company Profile
            </NavButton>
          </nav>

          <div
            style={{
              padding: "1.5rem",
              borderTop: "1px solid var(--neutral-gray-100)",
              backgroundColor: "var(--neutral-gray-50)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                marginBottom: "1rem",
              }}
            >
              <div
                style={{
                  width: "2.5rem",
                  height: "2.5rem",
                  borderRadius: "50%",
                  backgroundColor: "white",
                  border: "1px solid var(--neutral-gray-200)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: "0.75rem",
                  fontSize: "0.875rem",
                  fontWeight: 700,
                  color: "var(--primary-teal)",
                }}
              >
                {user?.name
                  ? user.name
                      .split(" ")
                      .map((n: string) => n[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()
                  : "M"}
              </div>
              <div style={{ flex: 1, overflow: "hidden" }}>
                <div
                  style={{
                    fontWeight: 600,
                    fontSize: "0.875rem",
                    whiteSpace: "nowrap",
                    textOverflow: "ellipsis",
                  }}
                >
                  {user?.name || "Manufacturer"}
                </div>
                <div
                  style={{
                    fontSize: "0.7rem",
                    color: "var(--neutral-gray-500)",
                  }}
                >
                  ID: {user?.id?.slice(0, 10)}...
                </div>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              style={{ width: "100%", justifyContent: "center" }}
              onClick={handleLogout}
            >
              <LogOut size={16} style={{ marginRight: "0.5rem" }} /> Logout
            </Button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main
          style={{ flex: 1, overflowY: "auto", padding: "1.5rem" }}
          className="py-responsive"
        >
          <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
            {view === "dashboard" && (
              <DashboardHome
                onViewChange={setView}
                onAddProduct={() => {
                  setEditingProduct(null);
                  setView("add-product");
                }}
              />
            )}
            {view === "products" && (
              <ProductsList
                onEditProduct={(p) => {
                  setEditingProduct(p);
                  setView("add-product");
                }}
                onAddProduct={() => {
                  setEditingProduct(null);
                  setView("add-product");
                }}
                onDeleteProduct={async (id) => {
                  showDialog(
                    "Delete Product?",
                    "Are you sure you want to delete this product? This action cannot be undone.",
                    "confirm",
                    async () => {
                      try {
                        await deleteDoc(doc(db, "products", id));
                        showToast("Product deleted successfully", "success");
                      } catch (error) {
                        console.error("Error deleting product:", error);
                        showToast("Failed to delete product.", "error");
                      }
                    },
                  );
                }}
              />
            )}
            {view === "add-product" && (
              <AddProductForm
                onViewChange={setView}
                editProduct={editingProduct}
                showDialog={showDialog}
              />
            )}
            {view === "orders" && <OrdersList />}
            {view === "profile" && <ProfileSettings user={user} showDialog={showDialog} />}
            {view === "export-eligibility" && <ExportEligibilityChecker showDialog={showDialog} />}
            {view === "wallet" && <WalletView />}
            {view === "bank-account" && (
              <BankAccountView showDialog={showDialog} />
            )}
          </div>
        </main>
        <BackendStatus />
      </div>

      <Dialog
        isOpen={dialog.isOpen}
        onClose={() => setDialog({ ...dialog, isOpen: false })}
        title={dialog.title}
        message={dialog.message}
        type={dialog.type}
        onConfirm={dialog.onConfirm}
      />

      <style>{`
                @media (max-width: 767px) {
                    .sidebar-modern {
                        position: fixed !important;
                        transform: translateX(-100%);
                        z-index: 100 !important;
                    }
                    .sidebar-modern.open {
                        transform: translateX(0);
                    }
                    header.show-mobile {
                        display: flex !important;
                    }
                    .hidden-mobile {
                        display: none !important;
                    }
                    .show-mobile {
                        display: flex !important;
                    }
                }
            `}</style>
    </div>
  );
};

// --- Sub-Components ---

function WalletView() {
  const [balance, setBalance] = useState(0);
  const [orders, setOrders] = useState<Order[]>([]);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const user = authService.getCurrentUser();
  const { showToast } = useToast();

  React.useEffect(() => {
    if (!user?.id) return;

    // Fetch user document for wallet balance
    const unsubscribeUser = onSnapshot(doc(db, "users", user.id), (doc) => {
      if (doc.exists()) {
        setBalance(doc.data().walletBalance || 0);
      }
    });

    // Fetch completed payments (orders with paid status)
    const q = query(
      collection(db, "orders"),
      where("manufacturerId", "==", user.id),
      where("paymentStatus", "==", "paid"),
    );
    const unsubscribeOrders = onSnapshot(q, (snapshot) => {
      const ordersData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Order[];
      setOrders(ordersData);
    });

    return () => {
      unsubscribeUser();
      unsubscribeOrders();
    };
  }, [user?.id]);

  const handleWithdraw = async () => {
    if (!withdrawAmount || parseFloat(withdrawAmount) <= 0) {
      showToast("Invalid amount", "error");
      return;
    }
    if (parseFloat(withdrawAmount) > balance) {
      showToast("Insufficient balance", "error");
      return;
    }

    try {
      // Fetch latest user data to get bank details
      const userRef = doc(db, "users", user!.id);
      const userSnap = await getDoc(userRef);
      const userData = userSnap.data();

      if (!userData?.accountNumber || !userData?.ifscCode) {
        showToast(
          "Please configure your bank account details first in the 'Bank Account' section.",
          "warning",
        );
        return;
      }

      const bankInfo = `Acc: ${userData.accountNumber}, IFSC: ${userData.ifscCode}, PAN: ${userData.panCard}`;

      await axios.post("http://localhost:5000/api/seller/withdraw", {
        sellerId: user?.id,
        amount: parseFloat(withdrawAmount),
        bankDetails: bankInfo,
      });
      showToast("Withdrawal request submitted successfully!", "success");
      setWithdrawAmount("");
    } catch (error) {
      console.error("Withdrawal failed:", error);
      showToast("Failed to submit withdrawal request.", "error");
    }
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2.5rem' }}>
        <div style={{ backgroundColor: 'var(--primary-teal)', padding: '0.75rem', borderRadius: '1rem', color: 'white', display: 'flex', alignItems: 'center' }}><Wallet size={28} /></div>
        <h1 style={{ fontSize: "2.5rem", fontWeight: 800, margin: 0, color: 'var(--neutral-gray-900)' }}>Wallet & Earnings</h1>
      </div>

      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem", marginBottom: '3rem' }}
        className="grid-cols-1-mobile"
      >
        <Card className="wallet-card-gradient" style={{ padding: "3rem", borderRadius: "1.5rem" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: "2rem",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: "1rem",
                  fontWeight: 500,
                  opacity: 0.9,
                  marginBottom: "0.5rem",
                }}
              >
                Available Balance
              </div>
              <div className="balance-pulse" style={{ fontSize: "4rem", fontWeight: 800, letterSpacing: '-0.02em' }}>
                ₹{balance.toLocaleString()}
              </div>
            </div>
            <div
              style={{
                padding: "1rem",
                backgroundColor: "rgba(255,255,255,0.15)",
                borderRadius: "1rem",
                backdropFilter: 'blur(4px)'
              }}
            >
              <Wallet size={32} />
            </div>
          </div>
          <div
            style={{
              display: "flex",
              gap: "0.75rem",
              alignItems: "center",
              fontSize: "0.875rem",
              padding: '0.75rem 1rem',
              backgroundColor: 'rgba(255,255,255,0.1)',
              borderRadius: '0.75rem',
              maxWidth: 'max-content'
            }}
          >
            <ArrowUpRight size={16} />
            <span>After 10% platform commission</span>
          </div>
        </Card>

        <Card className="input-modern-focus" style={{ padding: "2.5rem", borderRadius: "1.5rem", border: '1px solid var(--neutral-gray-200)' }}>
          <h3
            style={{
              fontSize: "1.5rem",
              fontWeight: 700,
              marginBottom: "1rem",
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem'
            }}
          >
            <ArrowUpCircle size={24} style={{ color: 'var(--primary-teal)' }} /> Withdraw Funds
          </h3>
          <p style={{ color: 'var(--neutral-gray-500)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>Withdraw your earnings directly to your registered bank account.</p>
          
          <div style={{ display: "flex", gap: "1rem", alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
                <Input
                type="number"
                label="Withdraw Amount"
                placeholder="0.00"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                style={{ fontSize: '1.1rem' }}
                />
            </div>
            <Button onClick={handleWithdraw} size="lg" className="btn-shine btn-3d" style={{ borderRadius: '1rem' }}>Withdraw Now</Button>
          </div>
          <div
            style={{
              fontSize: "0.8125rem",
              color: "var(--neutral-gray-500)",
              marginTop: "1.5rem",
              backgroundColor: 'var(--neutral-gray-50)',
              padding: '0.75rem',
              borderRadius: '0.5rem',
              display: 'flex',
              gap: '0.5rem',
              alignItems: 'flex-start'
            }}
          >
            <Clock size={14} style={{ marginTop: '2px', flexShrink: 0 }} />
            <span>Funds will be transferred to your registered bank account within 2-3 business days.</span>
          </div>
        </Card>
      </div>

      <h3
        style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "1rem" }}
      >
        Recent Earning Transactions
      </h3>
      <Card style={{ padding: "0", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead
            style={{
              backgroundColor: "var(--neutral-gray-50)",
              fontSize: "0.875rem",
            }}
          >
            <tr>
              <th style={{ padding: "1rem", textAlign: "left" }}>Order ID</th>
              <th style={{ padding: "1rem", textAlign: "left" }}>Product</th>
              <th style={{ padding: "1rem", textAlign: "right" }}>
                Total Order
              </th>
              <th style={{ padding: "1rem", textAlign: "right" }}>
                Commission (10%)
              </th>
              <th style={{ padding: "1rem", textAlign: "right" }}>
                Your Earning
              </th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  style={{
                    padding: "3rem",
                    textAlign: "center",
                    color: "var(--neutral-gray-500)",
                  }}
                >
                  No successful transactions yet
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr
                  key={order.id}
                  className="transaction-item-hover"
                  style={{
                    borderTop: "1px solid var(--neutral-gray-100)",
                    fontSize: "0.875rem",
                    transition: '0.2s'
                  }}
                >
                  <td style={{ padding: "1rem" }}>
                    #{order.id.slice(-6).toUpperCase()}
                  </td>
                  <td style={{ padding: "1rem" }}>{order.productName}</td>
                  <td style={{ padding: "1rem", textAlign: "right" }}>
                    ₹{order.totalPrice.toLocaleString()}
                  </td>
                  <td
                    style={{
                      padding: "1rem",
                      textAlign: "right",
                      color: "#dc2626",
                    }}
                  >
                    -₹{(order.totalPrice * 0.1).toLocaleString()}
                  </td>
                  <td
                    style={{
                      padding: "1rem",
                      textAlign: "right",
                      fontWeight: 600,
                      color: "var(--success-green)",
                    }}
                  >
                    ₹{(order.totalPrice * 0.9).toLocaleString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function BankAccountView({ showDialog }: { showDialog: any }) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [bankData, setBankData] = useState({
    accountNumber: "",
    ifscCode: "",
    panCard: "",
  });
  const user = authService.getCurrentUser();
  const { showToast } = useToast();

  React.useEffect(() => {
    if (!user?.id) return;
    setLoading(true);

    // Fetch User Bank Details
    const userRef = doc(db, "users", user.id);
    const unsubscribeUser = onSnapshot(userRef, (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        setBankData({
          accountNumber: data.accountNumber || "",
          ifscCode: data.ifscCode || "",
          panCard: data.panCard || "",
        });
      }
      setLoading(false);
    });

    // Fetch Withdrawal Transactions
    const q = query(
      collection(db, "withdrawRequests"),
      where("sellerId", "==", user.id),
    );
    const unsubscribeTx = onSnapshot(q, (snapshot) => {
      const txData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Transaction[];
      // Sort by date newest first
      setTransactions(
        txData.sort(
          (a: Transaction, b: Transaction) =>
            (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0),
        ),
      );
    });

    return () => {
      unsubscribeUser();
      unsubscribeTx();
    };
  }, [user?.id]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

    if (!bankData.accountNumber || bankData.accountNumber.length < 9) {
      showDialog(
        "Invalid Account",
        "Please enter a valid bank account number (9-18 digits).",
        "error",
      );
      return;
    }
    if (!ifscRegex.test(bankData.ifscCode)) {
      showDialog(
        "Invalid IFSC",
        "Invalid IFSC code format. Example: SBIN0012345",
        "error",
      );
      return;
    }
    if (!panRegex.test(bankData.panCard)) {
      showDialog(
        "Invalid PAN",
        "Invalid PAN card format. Example: ABCDE1234F",
        "error",
      );
      return;
    }

    setSaving(true);
    try {
      const userRef = doc(db, "users", user!.id);
      await updateDoc(userRef, {
        ...bankData,
        bankAccountVerified: true,
      });
      showToast("Bank details saved!", "success");
      setIsEditing(false);
    } catch (error) {
      console.error("Error saving bank details:", error);
      showToast("Failed to save bank details", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "5rem",
        }}
      >
        <Loader2
          className="animate-spin"
          size={40}
          color="var(--primary-teal)"
        />
        <p style={{ marginTop: "1rem", color: "var(--neutral-gray-500)" }}>
          Loading bank details...
        </p>
      </div>
    );
  }

  const isSaved = bankData.accountNumber && !isEditing;

  return (
    <div className="animate-fade-in" style={{ maxWidth: "800px" }}>
      <div
        style={{
          marginBottom: "2rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
        }}
      >
        <div>
          <h1
            style={{
              fontSize: "2rem",
              fontWeight: 700,
              color: "var(--neutral-gray-900)",
            }}
          >
            Bank Account
          </h1>
          <p style={{ color: "var(--neutral-gray-500)" }}>
            {isSaved
              ? "Your registered payouts account."
              : "Provide your banking details to receive earnings."}
          </p>
        </div>
        {isSaved && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsEditing(true)}
          >
            Edit Details
          </Button>
        )}
      </div>

      <Card style={{ padding: "2.5rem", marginBottom: "2.5rem" }}>
        {isSaved ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "2rem",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: "0.75rem",
                  color: "var(--neutral-gray-400)",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  marginBottom: "0.25rem",
                }}
              >
                Account Number
              </div>
              <div
                style={{
                  fontSize: "1.25rem",
                  fontWeight: 700,
                  color: "var(--neutral-gray-800)",
                }}
              >
                {bankData.accountNumber.replace(/.(?=.{4})/g, "*")}
              </div>
            </div>
            <div>
              <div
                style={{
                  fontSize: "0.75rem",
                  color: "var(--neutral-gray-400)",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  marginBottom: "0.25rem",
                }}
              >
                IFSC Code
              </div>
              <div
                style={{
                  fontSize: "1.25rem",
                  fontWeight: 700,
                  color: "var(--neutral-gray-800)",
                }}
              >
                {bankData.ifscCode}
              </div>
            </div>
            <div>
              <div
                style={{
                  fontSize: "0.75rem",
                  color: "var(--neutral-gray-400)",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  marginBottom: "0.25rem",
                }}
              >
                PAN Number
              </div>
              <div
                style={{
                  fontSize: "1.25rem",
                  fontWeight: 700,
                  color: "var(--neutral-gray-800)",
                }}
              >
                {bankData.panCard}
              </div>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                color: "var(--success-green)",
                fontWeight: 600,
              }}
            >
              <CheckCircle size={20} /> Verified
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave}>
            <div style={{ display: "grid", gap: "1.5rem" }}>
              <Input
                label="Bank Account Number"
                placeholder="e.g. 000123456789"
                value={bankData.accountNumber}
                onChange={(e) =>
                  setBankData({
                    ...bankData,
                    accountNumber: e.target.value.replace(/\D/g, ""),
                  })
                }
                required
              />

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "1.5rem",
                }}
                className="grid-cols-1-mobile"
              >
                <Input
                  label="IFSC Code"
                  placeholder="e.g. SBIN0001234"
                  value={bankData.ifscCode}
                  onChange={(e) =>
                    setBankData({
                      ...bankData,
                      ifscCode: e.target.value.toUpperCase(),
                    })
                  }
                  required
                  maxLength={11}
                />
                <Input
                  label="PAN Card Number"
                  placeholder="e.g. ABCDE1234F"
                  value={bankData.panCard}
                  onChange={(e) =>
                    setBankData({
                      ...bankData,
                      panCard: e.target.value.toUpperCase(),
                    })
                  }
                  required
                  maxLength={10}
                />
              </div>
            </div>

            <div
              style={{
                marginTop: "2.5rem",
                paddingTop: "1.5rem",
                borderTop: "1px solid var(--neutral-gray-100)",
                display: "flex",
                justifyContent: "flex-end",
                gap: "1rem",
              }}
            >
              {isEditing && (
                <Button
                  variant="ghost"
                  type="button"
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </Button>
              )}
              <Button
                type="submit"
                isLoading={saving}
                leftIcon={<CheckCircle size={18} />}
              >
                {isEditing ? "Update Details" : "Save Bank Details"}
              </Button>
            </div>
          </form>
        )}
      </Card>

      <h3
        style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "1rem" }}
      >
        Withdrawal History
      </h3>
      <Card style={{ padding: "0", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead
            style={{
              backgroundColor: "var(--neutral-gray-50)",
              fontSize: "0.875rem",
            }}
          >
            <tr>
              <th style={{ padding: "1rem", textAlign: "left" }}>Date</th>
              <th style={{ padding: "1rem", textAlign: "left" }}>
                Account Details
              </th>
              <th style={{ padding: "1rem", textAlign: "right" }}>Amount</th>
              <th style={{ padding: "1rem", textAlign: "right" }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {transactions.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  style={{
                    padding: "3rem",
                    textAlign: "center",
                    color: "var(--neutral-gray-500)",
                  }}
                >
                  No withdrawal history yet
                </td>
              </tr>
            ) : (
              transactions.map((tx) => (
                <tr
                  key={tx.id}
                  style={{
                    borderTop: "1px solid var(--neutral-gray-100)",
                    fontSize: "0.875rem",
                  }}
                >
                  <td style={{ padding: "1rem" }}>
                    {tx.createdAt?.seconds
                      ? new Date(
                          tx.createdAt.seconds * 1000,
                        ).toLocaleDateString()
                      : "Pending"}
                  </td>
                  <td
                    style={{
                      padding: "1rem",
                      fontSize: "0.75rem",
                      color: "var(--neutral-gray-500)",
                    }}
                  >
                    {tx.bankDetails?.split(",")[0] || "Saved Bank Account"}
                  </td>
                  <td
                    style={{
                      padding: "1rem",
                      textAlign: "right",
                      fontWeight: 600,
                    }}
                  >
                    ₹{tx.amount?.toLocaleString()}
                  </td>
                  <td style={{ padding: "1rem", textAlign: "right" }}>
                    <StatusBadge status={tx.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>

      <div
        style={{
          marginTop: "2rem",
          display: "flex",
          gap: "1rem",
          padding: "1.5rem",
          backgroundColor: "var(--primary-teal-light)",
          borderRadius: "1rem",
          border: "1px solid rgba(20, 184, 166, 0.2)",
        }}
      >
        <div
          style={{
            backgroundColor: "white",
            padding: "0.75rem",
            borderRadius: "0.75rem",
            height: "fit-content",
          }}
        >
          <Settings size={24} color="var(--primary-teal)" />
        </div>
        <div>
          <h4
            style={{
              fontWeight: 700,
              color: "#0f766e",
              marginBottom: "0.25rem",
            }}
          >
            VyapaarNet Payout Policy
          </h4>
          <p
            style={{
              fontSize: "0.875rem",
              color: "#134e4a",
              opacity: 0.8,
              lineHeight: 1.5,
            }}
          >
            Withdrawals are typically processed within 2-3 business days. Ensure
            your PAN details are accurate for tax compliance and seamless
            transfers.
          </p>
        </div>
      </div>
    </div>
  );
}

function NavButton({
  active,
  onClick,
  icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        width: "100%",
        padding: "0.75rem 1rem",
        marginBottom: "0.5rem",
        border: "none",
        borderRadius: "0.5rem",
        backgroundColor: active ? "var(--primary-teal-light)" : "transparent",
        color: active ? "var(--primary-teal)" : "var(--neutral-gray-600)",
        fontWeight: active ? 600 : 500,
        cursor: "pointer",
        transition: "all 0.2s",
        textAlign: "left",
      }}
    >
      <span style={{ marginRight: "0.75rem" }}>{icon}</span>
      {children}
    </button>
  );
}

function DashboardHome({
  onViewChange,
  onAddProduct,
}: {
  onViewChange: (view: View) => void;
  onAddProduct: () => void;
}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const user = authService.getCurrentUser();

  React.useEffect(() => {
    if (!user?.id) return;

    // Fetch Products
    const qProducts = query(
      collection(db, "products"),
      where("manufacturerId", "==", user.id),
    );
    const unsubscribeProducts = onSnapshot(qProducts, (snapshot) => {
      const productsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Product[];
      // Sort by createdAt descending (newest first)
      setProducts(
        productsData.sort((a: Product, b: Product) => {
          const timeA = a.createdAt?.seconds || a.createdAt?.toMillis?.() || 0;
          const timeB = b.createdAt?.seconds || b.createdAt?.toMillis?.() || 0;
          return timeB - timeA;
        }),
      );
    });

    // Fetch Orders
    const qOrders = query(
      collection(db, "orders"),
      where("manufacturerId", "==", user.id),
    );
    const unsubscribeOrders = onSnapshot(qOrders, (snapshot) => {
      const ordersData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Order[];
      setOrders(ordersData);
      setLoading(false);
    });

    return () => {
      unsubscribeProducts();
      unsubscribeOrders();
    };
  }, [user?.id]);

  const totalRevenue = orders.reduce(
    (acc, curr) => acc + (curr.totalPrice || 0),
    0,
  );
  const pendingOrders = orders.filter((o) => o.status === "pending").length;

  return (
    <div className="animate-fade-in">
      <h1
        style={{
          fontWeight: 700,
          marginBottom: "0.5rem",
          color: "var(--neutral-gray-900)",
        }}
      >
        Dashboard Overview
      </h1>
      <p style={{ color: "var(--neutral-gray-500)", marginBottom: "2rem" }}>
        Welcome back! Here's what's happening with your business today.
      </p>

      <div
        className="grid-cols-1 grid-cols-2-sm grid-cols-3-md"
        style={{ gap: "1.5rem", marginBottom: "2.5rem" }}
      >
        <MetricCard
          label="Total Products"
          value={loading ? "..." : products.length.toString()}
          subtext={
            products.length === 0
              ? "Add your first product"
              : `Actively listed products`
          }
          icon={<Package size={20} />}
        />
        <MetricCard
          label="New Inquiries"
          value={loading ? "..." : pendingOrders.toString()}
          subtext={
            pendingOrders === 0
              ? "No pending response"
              : `${pendingOrders} awaiting action`
          }
          icon={<TrendingUp size={20} />}
        />
        <MetricCard
          label="Total Revenue"
          value={loading ? "..." : `₹${totalRevenue.toLocaleString()}`}
          subtext="Cumulative order value"
          icon={<div style={{ fontSize: "1.5rem", fontWeight: "bold" }}>₹</div>}
        />
      </div>

      <div
        className="flex-col-mobile flex-row-tablet"
        style={{ display: "flex", gap: "2rem" }}
      >
        <Card style={{ padding: "1.5rem", flex: 2 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "1.5rem",
            }}
          >
            <h3 style={{ fontSize: "1.25rem", fontWeight: 700 }}>
              Your Products
            </h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onViewChange("products")}
            >
              View All
            </Button>
          </div>
          {loading ? (
            <div style={{ textAlign: "center", padding: "2rem" }}>
              <Loader2 className="animate-spin" style={{ margin: "0 auto" }} />
            </div>
          ) : products.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "3rem 0",
                color: "var(--neutral-gray-500)",
              }}
            >
              <div style={{ marginBottom: "1rem", opacity: 0.5 }}>
                <Package size={48} style={{ margin: "0 auto" }} />
              </div>
              <p>You haven't added any products yet.</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onViewChange("add-product")}
                style={{ marginTop: "1rem" }}
              >
                Add Product
              </Button>
            </div>
          ) : (
            <div
              style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
            >
              {products.slice(0, 5).map((product) => (
                <div
                  key={product.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "1rem",
                    border: "1px solid var(--neutral-gray-100)",
                    borderRadius: "0.75rem",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "1rem",
                    }}
                  >
                    <div
                      style={{
                        width: "40px",
                        height: "40px",
                        background: "var(--primary-teal-light)",
                        borderRadius: "0.5rem",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "var(--primary-teal)",
                        overflow: "hidden",
                      }}
                    >
                      <Package size={20} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600 }}>{product.name}</div>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: "var(--neutral-gray-500)",
                        }}
                      >
                        {product.category}
                      </div>
                    </div>
                  </div>
                  <div
                    style={{ fontWeight: 700, color: "var(--primary-teal)" }}
                  >
                    ₹{product.price}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card
          style={{
            padding: "1.5rem",
            flex: 1,
            textAlign: "center",
            backgroundColor: "#f0fdfa",
            border: "1px dashed var(--primary-teal)",
          }}
        >
          <div style={{ marginBottom: "1rem", color: "var(--primary-teal)" }}>
            <Plus size={48} style={{ margin: "0 auto" }} />
          </div>
          <h3
            style={{
              fontSize: "1.25rem",
              fontWeight: 700,
              marginBottom: "0.5rem",
            }}
          >
            Grow Your Business
          </h3>
          <p
            style={{
              fontSize: "0.875rem",
              color: "var(--neutral-gray-600)",
              marginBottom: "1.5rem",
            }}
          >
            Manufacturers with more products get more inquiries.
          </p>
          <Button onClick={onAddProduct} style={{ width: "100%" }}>
            Add New Product
          </Button>
        </Card>
      </div>
    </div>
  );
}

function ProductsList({
  onEditProduct,
  onAddProduct,
  onDeleteProduct,
}: {
  onEditProduct: (p: Product) => void;
  onAddProduct: () => void;
  onDeleteProduct: (id: string) => void;
}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const user = authService.getCurrentUser();

  React.useEffect(() => {
    if (!user?.id) return;

    const q = query(
      collection(db, "products"),
      where("manufacturerId", "==", user.id),
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const productsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Product[];
        // Sort by createdAt descending (newest first)
        setProducts(
          productsData.sort((a: Product, b: Product) => {
            const timeA =
              a.createdAt?.seconds || a.createdAt?.toMillis?.() || 0;
            const timeB =
              b.createdAt?.seconds || b.createdAt?.toMillis?.() || 0;
            return timeB - timeA;
          }),
        );
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching products:", error);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [user?.id]);

  return (
    <div className="animate-fade-in">
      <div
        className="flex-col-mobile flex-row-tablet"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "2rem",
          gap: "1rem",
        }}
      >
        <div className="text-center-mobile text-left-tablet">
          <h1 style={{ fontWeight: 700, marginBottom: "0.5rem" }}>
            Product Management{" "}
            <span
              style={{
                fontSize: "0.75rem",
                fontWeight: 400,
                color: "var(--neutral-gray-400)",
              }}
            >
              v1.0.4
            </span>
          </h1>
          <p style={{ color: "var(--neutral-gray-600)" }}>
            Manage your inventory and pricing
          </p>
        </div>
        <Button
          onClick={onAddProduct}
          leftIcon={<Plus size={20} />}
          style={{ width: "100%", maxWidth: "max-content" }}
        >
          Add Product
        </Button>
      </div>

      <Card style={{ padding: "0", overflow: "hidden" }}>
        <div
          style={{
            padding: "1rem",
            borderBottom: "1px solid var(--neutral-gray-100)",
          }}
        >
          <div
            style={{ position: "relative", width: "100%", maxWidth: "300px" }}
          >
            <Search
              size={18}
              style={{
                position: "absolute",
                left: "0.75rem",
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--neutral-gray-400)",
              }}
            />
            <input
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: "100%",
                padding: "0.5rem 1rem 0.5rem 2.5rem",
                borderRadius: "0.375rem",
                border: "1px solid var(--neutral-gray-300)",
                outline: "none",
              }}
            />
          </div>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "0.875rem",
            }}
          >
            <thead
              style={{
                backgroundColor: "var(--neutral-gray-50)",
                color: "var(--neutral-gray-600)",
                textAlign: "left",
              }}
            >
              <tr>
                <th style={{ padding: "1rem", fontWeight: 600 }}>Product</th>
                <th
                  style={{ padding: "1rem", fontWeight: 600 }}
                  className="hidden-mobile"
                >
                  Category
                </th>
                <th style={{ padding: "1rem", fontWeight: 600 }}>
                  Price / Unit
                </th>
                <th
                  style={{ padding: "1rem", fontWeight: 600 }}
                  className="hidden-mobile"
                >
                  MOQ
                </th>
                <th
                  style={{
                    padding: "1rem",
                    fontWeight: 600,
                    textAlign: "right",
                  }}
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{ padding: "2rem", textAlign: "center" }}
                  >
                    <Loader2
                      className="animate-spin"
                      style={{ margin: "0 auto" }}
                    />
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      padding: "2rem",
                      textAlign: "center",
                      color: "var(--neutral-gray-500)",
                    }}
                  >
                    No products found.
                  </td>
                </tr>
              ) : (
                products
                  .filter(
                    (p) =>
                      p.name.toLowerCase().includes(search.toLowerCase()) ||
                      p.category.toLowerCase().includes(search.toLowerCase()),
                  )
                  .map((product) => (
                    <tr
                      key={product.id}
                      style={{
                        borderBottom: "1px solid var(--neutral-gray-100)",
                      }}
                    >
                      <td
                        style={{
                          padding: "1rem",
                          fontWeight: 500,
                          display: "flex",
                          alignItems: "center",
                          gap: "0.75rem",
                        }}
                      >
                        <div
                          style={{
                            width: "40px",
                            height: "40px",
                            background: "var(--neutral-gray-50)",
                            borderRadius: "0.375rem",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            border: "1px solid var(--neutral-gray-100)",
                          }}
                        >
                          <img
                            src="/logo.png"
                            alt="Product logo"
                            style={{
                              width: "80%",
                              height: "80%",
                              objectFit: "contain",
                            }}
                          />
                        </div>
                        {product.name}
                      </td>
                      <td
                        style={{
                          padding: "1rem",
                          color: "var(--neutral-gray-500)",
                        }}
                        className="hidden-mobile"
                      >
                        {product.category}
                      </td>
                      <td style={{ padding: "1rem" }}>
                        ₹{product.price} / {product.unit}
                      </td>
                      <td style={{ padding: "1rem" }} className="hidden-mobile">
                        {product.moq} {product.unit}
                      </td>
                      <td style={{ padding: "1rem", textAlign: "right" }}>
                        <div
                          style={{
                            display: "flex",
                            gap: "0.5rem",
                            justifyContent: "flex-end",
                          }}
                        >
                          <button
                            onClick={() => onEditProduct(product)}
                            style={{
                              color: "var(--neutral-gray-500)",
                              border: "none",
                              background: "none",
                              cursor: "pointer",
                            }}
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => onDeleteProduct(product.id)}
                            style={{
                              color: "var(--danger-red)",
                              border: "none",
                              background: "none",
                              cursor: "pointer",
                            }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function AddProductForm({
  onViewChange,
  editProduct = null,
  showDialog,
}: {
  onViewChange: (view: View) => void;
  editProduct?: Product | null;
  showDialog: any;
}) {
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const [statusMessage, setStatusMessage] = useState("Saving product...");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Ensure auth is definitely ready
    const currentUser = auth.currentUser;
    const loggedInUser = authService.getCurrentUser();
    const finalUid = currentUser?.uid || loggedInUser?.id;

    if (!finalUid) {
      showToast(
        "❌ SECURITY ERROR: Please logout and login again. Your session has expired.",
        "error",
      );
      return;
    }

    setLoading(true);
    setStatusMessage("Starting product save...");
    const formData = new FormData(e.currentTarget);

    try {
      const price = Number(formData.get("price"));
      const moq = Number(formData.get("moq"));

      if (isNaN(price) || isNaN(moq)) {
        throw new Error("Price and MOQ must be valid numbers.");
      }

      setStatusMessage("Saving to database...");

      if (editProduct) {
        // UPDATE existing product
        const oldDocRef = doc(db, "products", editProduct.id);
        await updateDoc(oldDocRef, {
          name: (formData.get("name") as string).trim(),
          category: (formData.get("category") as string).trim(),
          description: (formData.get("description") as string).trim(),
          price: price,
          moq: moq,
          unit: (formData.get("unit") as string).trim(),
          updatedAt: Timestamp.now(),
        });
        console.log("✅ Product UPDATED");
      } else {
        // CREATE new product
        const productsRef = collection(db, "products");
        const newProductRef = doc(productsRef);
        const productData = {
          id: newProductRef.id,
          name: (formData.get("name") as string).trim(),
          category: (formData.get("category") as string).trim(),
          description: (formData.get("description") as string).trim(),
          price: price,
          moq: moq,
          unit: (formData.get("unit") as string).trim(),
          manufacturerId: finalUid,
          manufacturerName:
            loggedInUser?.companyName || loggedInUser?.name || "Manufacturer",
          manufacturerPhone: loggedInUser?.phoneNumber || "",
          manufacturerSecondaryPhone: loggedInUser?.secondaryPhone || "",
          createdAt: Timestamp.now(),
          isActive: true,
        };
        await setDoc(newProductRef, productData);
        console.log("✅ New product CREATED");
      }

      console.log("🎉 UI Transition Triggered!");
      onViewChange("products");
    } catch (error: unknown) {
      console.error("❌ ERROR SAVING PRODUCT:", error);

      let errorMsg = "Failed to save product.";
      if (
        error instanceof Error &&
        "code" in error &&
        error.code === "permission-denied"
      ) {
        errorMsg =
          "PERMISSION DENIED: You are not authorized to add products. Please ensure you are logged in correctly.";
      } else if (error instanceof Error && error.message) {
        errorMsg = error.message;
      }

      showDialog("Submission Error", errorMsg, "error");
    } finally {
      setLoading(false);
      setStatusMessage("Saving product..."); // Reset message
    }
  };

  return (
    <div
      className="animate-fade-in"
      style={{ maxWidth: "800px", margin: "0 auto" }}
    >
      <Button
        variant="ghost"
        size="sm"
        className="btn-back-hover"
        onClick={() => onViewChange("products")}
        style={{ marginBottom: "1.5rem", paddingLeft: "0.5rem", borderRadius: "0.5rem" }}
      >
        <ArrowLeft size={16} style={{ marginRight: "0.5rem" }} /> Back to
        Products
      </Button>
      <h1 style={{ fontWeight: 700, marginBottom: "2rem" }}>
        {editProduct ? "Edit Product" : "Add New Product"}
      </h1>

      <Card style={{ padding: "1.5rem" }}>
        <form onSubmit={handleSubmit}>
          <div
            className="grid-cols-1 grid-cols-2-sm"
            style={{ gap: "1.5rem", display: "grid" }}
          >
            <Input
              name="name"
              label="Product Name"
              placeholder="e.g. Premium Cotton Shirt"
              defaultValue={editProduct?.name || ""}
              required
            />
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "0.875rem",
                  fontWeight: 500,
                  marginBottom: "0.5rem",
                  color: "var(--neutral-gray-700)",
                }}
              >
                Category
              </label>
              <select
                name="category"
                defaultValue={editProduct?.category || "FMCG"}
                required
                style={{
                  width: "100%",
                  padding: "0.75rem",
                  borderRadius: "0.5rem",
                  border: "1px solid var(--neutral-gray-200)",
                  backgroundColor: "white",
                  outline: "none",
                  fontSize: "0.875rem",
                }}
              >
                <option value="FMCG">FMCG</option>
                <option value="Textiles">Textiles</option>
                <option value="Electrical">Electrical</option>
                <option value="Hardware">Hardware</option>
                <option value="Construction">Construction</option>
                <option value="Others">Others</option>
              </select>
            </div>
          </div>

          <Input
            name="description"
            label="Description"
            placeholder="Describe your product..."
            defaultValue={editProduct?.description || ""}
            required
          />

          <div
            className="grid-cols-1 grid-cols-3-md"
            style={{ gap: "1.5rem", display: "grid" }}
          >
            <Input
              name="price"
              label="Price per Unit (₹)"
              type="number"
              defaultValue={editProduct?.price || ""}
              required
            />
            <Input
              name="moq"
              label="MOQ"
              type="number"
              defaultValue={editProduct?.moq || ""}
              required
            />
            <Input
              name="unit"
              label="Unit Type"
              placeholder="Pieces, Kg"
              defaultValue={editProduct?.unit || ""}
              required
            />
          </div>

          <div
            style={{
              paddingTop: "1.5rem",
              borderTop: "1px solid var(--neutral-gray-100)",
              marginTop: "1.5rem",
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: "1rem",
            }}
          >
            {loading && (
              <div
                style={{
                  margin: "1rem 0",
                  padding: "0.75rem",
                  backgroundColor: "var(--primary-teal-light)",
                  color: "var(--primary-teal)",
                  borderRadius: "0.5rem",
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  textAlign: "center",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.5rem",
                  width: "100%",
                }}
              >
                <Loader2 className="animate-spin" size={18} />
                {statusMessage}
              </div>
            )}
            <div
              style={{
                display: "flex",
                gap: "1rem",
                width: "100%",
                justifyContent: "flex-end",
              }}
            >
              <Button
                type="button"
                variant="ghost"
                onClick={() => onViewChange("products")}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading
                  ? "Wait... "
                  : editProduct
                    ? "Update Product"
                    : "List Product Now"}
              </Button>
            </div>
          </div>
        </form>
      </Card>
    </div>
  );
}

const ProfileSettings = ({ user, showDialog }: { user: User | null; showDialog: any }) => {
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    name: user?.name || "",
    companyName: user?.companyName || "",
    gst: user?.gst || "",
    address: user?.address || "",
    phoneNumber: user?.phoneNumber || "",
    secondaryPhone: user?.secondaryPhone || "",
    accountNumber: user?.accountNumber || "",
    ifscCode: user?.ifscCode || "",
    panCard: user?.panCard || "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Keep formData in sync if user prop changes (e.g. from top-level onSnapshot)
  React.useEffect(() => {
    setFormData({
      name: user?.name || "",
      companyName: user?.companyName || "",
      gst: user?.gst || "",
      address: user?.address || "",
      phoneNumber: user?.phoneNumber || "",
      secondaryPhone: user?.secondaryPhone || "",
      accountNumber: user?.accountNumber || "",
      ifscCode: user?.ifscCode || "",
      panCard: user?.panCard || "",
    });
  }, [
    user?.id,
    user?.name,
    user?.companyName,
    user?.gst,
    user?.address,
    user?.accountNumber,
    user?.ifscCode,
    user?.panCard,
    user?.phoneNumber,
    user?.secondaryPhone,
  ]);

  const validateIFSC = (code: string) => /^[A-Z]{4}0[A-Z0-9]{6}$/.test(code);
  const validatePAN = (pan: string) => /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const newErrors: Record<string, string> = {};
    if (formData.ifscCode && !validateIFSC(formData.ifscCode.toUpperCase())) {
      newErrors.ifscCode = "Invalid IFSC Code (e.g., SBIN0021334)";
    }
    if (formData.panCard && !validatePAN(formData.panCard.toUpperCase())) {
      newErrors.panCard = "Invalid PAN Number (e.g., ABCDE1234F)";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setLoading(true);
    try {
      await authService.updateUser({
        ...user,
        name: formData.name,
        companyName: formData.companyName,
        gst: formData.gst,
        address: formData.address,
        phoneNumber: formData.phoneNumber,
        secondaryPhone: formData.secondaryPhone,
        accountNumber: formData.accountNumber,
        ifscCode: formData.ifscCode.toUpperCase(),
        panCard: formData.panCard.toUpperCase(),
        bankAccountVerified: !!formData.accountNumber,
      });
      showToast("Profile & Bank details updated successfully!", "success");
    } catch (error) {
      console.error(error);
      showToast("Update failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!user) return;
    showDialog(
      "Delete Account?",
      "Are you absolutely sure? This will permanently delete your profile, all your products, and your entire history from VyapaarNet. This action is IRREVERSIBLE.",
      "confirm",
      async () => {
        try {
          await authService.deleteAccount(user);
          window.location.href = '/';
        } catch (error: any) {
          if (error.message === 'REAUTH_REQUIRED') {
            showToast("For security, please logout and login again before deleting your account.", "error");
          } else {
            showToast("Failed to delete account. Please try again.", "error");
          }
        }
      }
    );
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: "900px", margin: "0 auto" }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2.5rem', justifyContent: 'center' }}>
        <div style={{ backgroundColor: 'var(--primary-teal)', padding: '0.75rem', borderRadius: '1rem', color: 'white', display: 'flex', alignItems: 'center' }}><Settings size={28} /></div>
        <h1 style={{ fontSize: "2.5rem", fontWeight: 800, margin: 0, color: 'var(--neutral-gray-900)' }}>Account & Company Settings</h1>
      </div>

      <div
        style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: "2rem" }}
        className="grid-cols-1-mobile"
      >
        {/* Company Details */}
        <Card className="input-modern-focus" style={{ padding: "2.5rem", borderRadius: "1.5rem", border: "1px solid var(--neutral-gray-200)" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "1rem",
              marginBottom: "2rem",
              color: "var(--primary-teal)",
            }}
          >
            <div style={{ padding: '0.5rem', backgroundColor: 'var(--primary-teal-light)', borderRadius: '0.75rem' }}><Building size={24} /></div>
            <h3 style={{ fontSize: "1.25rem", fontWeight: 700, margin: 0 }}>
              Company Details
            </h3>
          </div>

          <form
            onSubmit={handleUpdateProfile}
            style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}
          >
            <Input
              label="Contact Person Name"
              name="name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
            <Input
              label="Official Company Name"
              name="companyName"
              value={formData.companyName}
              onChange={(e) =>
                setFormData({ ...formData, companyName: e.target.value })
              }
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <Input
                label="GST Number"
                name="gst"
                value={formData.gst}
                onChange={(e) =>
                    setFormData({ ...formData, gst: e.target.value })
                }
                />
                 <Input
                label="Primary Phone"
                value={formData.phoneNumber}
                onChange={(e) =>
                  setFormData({ ...formData, phoneNumber: e.target.value })
                }
              />
            </div>
            <Input
              label="Business Address"
              name="address"
              value={formData.address}
              onChange={(e) =>
                setFormData({ ...formData, address: e.target.value })
              }
            />
            
            <Button
              type="submit"
              isLoading={loading}
              size="lg"
              className="btn-success-glow btn-3d"
              style={{ marginTop: "1rem", borderRadius: "1rem", height: '3.5rem', fontWeight: 600 }}
            >
              Save Company Profile
            </Button>
          </form>
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Bank Details */}
            <Card className="input-modern-focus" style={{ padding: "2rem", borderRadius: "1.5rem", border: "1px solid var(--neutral-gray-200)" }}>
            <div
                style={{
                display: "flex",
                alignItems: "center",
                gap: "1rem",
                marginBottom: "2rem",
                color: "var(--primary-teal)",
                }}
            >
                <div style={{ padding: '0.5rem', backgroundColor: 'var(--primary-teal-light)', borderRadius: '0.75rem' }}><CreditCard size={24} /></div>
                <h3 style={{ fontSize: "1.25rem", fontWeight: 700, margin: 0 }}>
                Bank Settlement
                </h3>
            </div>

            <div
                style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}
            >
                <Input
                label="Account Number"
                value={formData.accountNumber}
                onChange={(e) =>
                    setFormData({ ...formData, accountNumber: e.target.value })
                }
                />
                <Input
                label="IFSC Code"
                value={formData.ifscCode}
                error={errors.ifscCode}
                onChange={(e) =>
                    setFormData({
                    ...formData,
                    ifscCode: e.target.value.toUpperCase(),
                    })
                }
                maxLength={11}
                />
                <Input
                label="PAN Number"
                value={formData.panCard}
                error={errors.panCard}
                onChange={(e) =>
                    setFormData({
                    ...formData,
                    panCard: e.target.value.toUpperCase(),
                    })
                }
                maxLength={10}
                />

                <div
                style={{
                    marginTop: "0.5rem",
                padding: "1rem",
                backgroundColor: "var(--neutral-gray-50)",
                borderRadius: "0.5rem",
                border: "1px dashed var(--neutral-gray-200)",
              }}
            >
              <div
                style={{
                  fontSize: "0.75rem",
                  color: "var(--neutral-gray-500)",
                  marginBottom: "0.5rem",
                }}
              >
                Status:
              </div>
              <div
                style={{
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  color: formData.accountNumber
                    ? "var(--success-green)"
                    : "var(--neutral-gray-400)",
                }}
              >
                {formData.accountNumber ? "✓ Configured" : "⚠ Not Configured"}
              </div>
            </div>
          </div>
        </Card>
        </div>
      </div>

      <div style={{ marginTop: '4rem', padding: '2rem', backgroundColor: '#fff5f5', borderRadius: '1rem', border: '1px solid #feb2b2' }}>
        <h3 style={{ color: '#c53030', fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>Danger Zone</h3>
        <p style={{ color: '#742a2a', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
          Deleting your account will remove all your data from our servers. This includes your profile, products, and order history. 
          This action cannot be undone.
        </p>
        <Button 
          variant="outline" 
          className="btn-danger-animated"
          style={{ borderColor: '#c53030', color: '#c53030' }}
          onClick={handleDeleteAccount}
        >
          Delete My Account
        </Button>
      </div>
    </div>
  );
};

function MetricCard({
  label,
  value,
  subtext,
  icon,
}: {
  label: string;
  value: string;
  subtext: string;
  icon: React.ReactNode;
}) {
  return (
    <Card style={{ padding: "1.5rem" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: "1rem",
        }}
      >
        <div>
          <div
            style={{
              fontSize: "0.875rem",
              color: "var(--neutral-gray-500)",
              marginBottom: "0.25rem",
            }}
          >
            {label}
          </div>
          <div style={{ fontSize: "1.875rem", fontWeight: 700 }}>{value}</div>
        </div>
        <div
          style={{
            padding: "0.75rem",
            backgroundColor: "var(--primary-teal-light)",
            borderRadius: "0.5rem",
            color: "var(--primary-teal)",
          }}
        >
          {icon}
        </div>
      </div>
      <div
        style={{
          fontSize: "0.75rem",
          color: "var(--success-green)",
          display: "flex",
          alignItems: "center",
          gap: "0.25rem",
        }}
      >
        {subtext}
      </div>
    </Card>
  );
}
