import React, { useState } from "react";
import { Button } from "../../components/common/Button";
import { Input } from "../../components/common/Input";
import { authService } from "../../services/auth";
import { useNavigate } from "react-router-dom";
import {
  LogOut,
  LayoutDashboard,
  ShoppingBag,
  Settings,
  ShoppingBasket,
  Shirt,
  Zap,
  Hammer,
  HardHat,
  Search,
  Filter,
  MapPin,
  Star,
  Truck,
  ArrowRight,
  Loader2,
  Check,
  Clock,
  Package as PackageIcon,
  CheckCircle2,
  Wallet,
  CreditCard,
  PlusCircle,
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  Minus,
  History,
  X,
} from "lucide-react";
import { db } from "../../config/firebase";
import {
  collection,
  onSnapshot,
  query,
  where,
  doc,
  addDoc,
  updateDoc,
  serverTimestamp,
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
  manufacturerPhone?: string;
  manufacturerSecondaryPhone?: string;
  createdAt: any;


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
  status: "pending" | "confirmed" | "shipped" | "delivered";
  paymentStatus?: "pending" | "paid" | "failed";
  reviewed?: boolean;
  manufacturerPhone?: string;
  buyerId: string;
  buyerName: string;
  displayId?: string;
  createdAt: any;
  deliveryDate?: any;
}

type View = "dashboard" | "manufacturers" | "orders" | "profile" | "wallet";

// --- Global Common Components (Hoisted/Functions) ---
import { Dialog } from "../../components/common/Dialog";
function MetricCard({ label, value, subtext }: { label: string; value: string; subtext: string }) {
  return (
    <div className="card-modern" style={{ 
      padding: "1.5rem", 
      background: "white", 
      border: "1px solid var(--neutral-gray-100)",
      boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -1px rgba(0,0,0,0.03)",
      transition: "transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
    }}
    onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-4px)"}
    onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}
    >
      <div style={{ fontSize: "0.8125rem", fontWeight: 600, color: "var(--neutral-gray-500)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.75rem" }}>{label}</div>
      <div style={{ fontSize: "2rem", fontWeight: 800, color: "var(--primary-teal)", marginBottom: "0.5rem" }}>{value}</div>
      <div style={{ fontSize: "0.875rem", color: "var(--neutral-gray-400)", fontWeight: 500 }}>{subtext}</div>
    </div>
  );
}

function ActionCard({ title, desc, onClick }: { title: string; desc: string; onClick?: () => void }) {
  return (
    <div className="quick-action-card" 
      onClick={onClick}
      style={{
        padding: "1.5rem",
        borderRadius: "1rem",
        border: "1px solid var(--neutral-gray-100)",
        background: "linear-gradient(to bottom right, #ffffff, var(--neutral-gray-50))",
        cursor: "pointer",
        transition: "all 0.3s ease"
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.75rem", alignItems: "center" }}>
        <h3 style={{ color: "var(--primary-teal)", fontSize: "1.125rem", fontWeight: 700 }}>{title}</h3>
        <div style={{ padding: "0.5rem", borderRadius: "0.5rem", background: "var(--primary-teal-light)" }}>
          <ArrowRight size={18} color="var(--primary-teal)" />
        </div>
      </div>
      <p style={{ fontSize: "0.875rem", color: "var(--neutral-gray-600)", lineHeight: "1.5" }}>{desc}</p>
    </div>
  );
}

export const BuyerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(authService.getCurrentUser());
  const [view, setView] = useState<View>("dashboard");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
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
    // If we want real-time updates from other devices, we could add onSnapshot here
  }, []);

  const handleLogout = () => {
    authService.logout();
    navigate("/login");
  };

  const handleCategoryClick = (category: string) => {
    setSelectedCategory(category);
    setView("manufacturers");
  };

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "var(--neutral-gray-50)",
      }}
    >
      {/* Sidebar */}
      <aside
        className="sidebar-modern"
        style={{
          width: "280px",
          height: "100vh",
          position: "sticky",
          top: 0,
          display: "flex",
          flexDirection: "column",
          zIndex: 10,
        }}
      >
        <div
          style={{
            padding: "2rem 1.5rem",
            borderBottom: "1px solid var(--neutral-gray-100)",
          }}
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
              <ShoppingBag size={24} color="var(--primary-teal)" />
            </div>
            VypaarNet
          </div>
        </div>

        <nav style={{ flex: 1, padding: "2rem 1rem" }}>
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
            Menu
          </div>

          <NavButton
            active={view === "dashboard"}
            onClick={() => setView("dashboard")}
            icon={<LayoutDashboard size={20} />}
          >
            Dashboard
          </NavButton>
          <NavButton
            active={view === "manufacturers"}
            onClick={() => setView("manufacturers")}
            icon={<ShoppingBag size={20} />}
          >
            Manufacturers
          </NavButton>
          <NavButton
            active={view === "orders"}
            onClick={() => setView("orders")}
            icon={<Truck size={20} />}
          >
            Orders
          </NavButton>
          <NavButton
            active={view === "wallet"}
            onClick={() => setView("wallet")}
            icon={<Wallet size={20} />}
          >
            My Wallet
          </NavButton>

          <div
            style={{
              margin: "2rem 0 0.75rem",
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
            onClick={() => setView("profile")}
            icon={<Settings size={20} />}
          >
            Profile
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
                fontSize: "1rem",
                fontWeight: 700,
                color: "var(--primary-teal)",
              }}
            >
              {currentUser?.companyName?.charAt(0) || currentUser?.name?.charAt(0) || "U"}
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
                {currentUser?.companyName || currentUser?.name || "Shopkeeper"}
              </div>
              <div
                style={{
                  fontSize: "0.75rem",
                  color: "var(--neutral-gray-500)",
                }}
              >
                Retailer Account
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

      {/* Main Content */}
      <main
        style={{
          flex: 1,
          padding: "2.5rem",
          overflowY: "auto",
          backgroundColor: "#F9FAFB",
        }}
      >
        {view === "dashboard" && (
          <DashboardHome
            onCategoryClick={handleCategoryClick}
            onViewChange={setView}
          />
        )}
        {view === "manufacturers" && (
          <ManufacturersList 
            initialCategory={selectedCategory} 
            onViewChange={setView}
            showDialog={showDialog}
          />
        )}
        {view === "orders" && <OrdersList showDialog={showDialog} />}
        {view === "wallet" && <WalletView showDialog={showDialog} />}
          {view === "profile" && (
            <ProfileSettings
              user={currentUser}
              onUpdate={(updated) => setCurrentUser(updated)}
              showDialog={showDialog}
            />
          )}
        </main>

      <Dialog
        isOpen={dialog.isOpen}
        onClose={() => setDialog({ ...dialog, isOpen: false })}
        title={dialog.title}
        message={dialog.message}
        type={dialog.type}
        onConfirm={dialog.onConfirm}
      />
    </div>
  );
};

// --- Sub-Components ---

const NavButton = ({
  active,
  onClick,
  icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) => (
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

const DashboardHome = ({
  onCategoryClick,
  onViewChange,
}: {
  onCategoryClick: (cat: string) => void;
  onViewChange: (v: View) => void;
}) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingMetrics, setLoadingMetrics] = useState(true);
  const user = authService.getCurrentUser();

  React.useEffect(() => {
    if (!user?.id) return;

    const unsubscribe = onSnapshot(
      query(collection(db, "orders"), where("buyerId", "==", user.id)),
      (snapshot) => {
        const ordersData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Order[];
        setOrders(ordersData);
        setLoadingMetrics(false);
      },
    );

    return () => unsubscribe();
  }, [user?.id]);

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const deliveredOrders = orders.filter((o) => o.status === "delivered").length;

  return (
    <div className="animate-fade-in">
      <h1
        style={{
          fontSize: "2rem",
          fontWeight: 700,
          marginBottom: "0.5rem",
          color: "var(--neutral-gray-900)",
        }}
      >
        Welcome to VyapaarNet
      </h1>
      <p style={{ color: "var(--neutral-gray-500)", marginBottom: "2.5rem" }}>
        Discover manufacturers and grow your business
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: "1.5rem",
          marginBottom: "3rem",
        }}
      >
        <MetricCard
          label="Total Orders"
          value={loadingMetrics ? "..." : totalOrders.toString()}
          subtext={
            totalOrders === 0
              ? "No orders yet"
              : `${totalOrders} order${totalOrders !== 1 ? "s" : ""}`
          }
        />
        <MetricCard
          label="In Progress"
          value={loadingMetrics ? "..." : pendingOrders.toString()}
          subtext={
            pendingOrders === 0
              ? "All caught up"
              : `${pendingOrders} awaiting confirmation`
          }
        />
        <MetricCard
          label="Completed"
          value={loadingMetrics ? "..." : deliveredOrders.toString()}
          subtext={
            deliveredOrders === 0
              ? "No deliveries yet"
              : `${deliveredOrders} delivered order${deliveredOrders !== 1 ? "s" : ""}`
          }
        />
        <MetricCard
          label="Saved Amount"
          value="₹0"
          subtext="Track your savings"
        />
      </div>

      <h2
        style={{ fontSize: "1.25rem", fontWeight: 600, marginBottom: "1.5rem" }}
      >
        Browse by Category
      </h2>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
          gap: "1.5rem",
          marginBottom: "3rem",
        }}
      >
        {[
          {
            label: "FMCG",
            icon: ShoppingBasket,
            color: "#fee2e2",
            iconColor: "#ef4444",
          },
          {
            label: "Textiles",
            icon: Shirt,
            color: "#e0f2fe",
            iconColor: "#0ea5e9",
          },
          {
            label: "Electrical",
            icon: Zap,
            color: "#fef3c7",
            iconColor: "#f59e0b",
          },
          {
            label: "Hardware",
            icon: Hammer,
            color: "#f3f4f6",
            iconColor: "#6b7280",
          },
          {
            label: "Construction",
            icon: HardHat,
            color: "#ffedd5",
            iconColor: "#f97316",
          },
        ].map((cat) => (
          <div
            key={cat.label}
            onClick={() => onCategoryClick(cat.label)}
            className="card-modern hover-scale"
            style={{
              textAlign: "center",
              cursor: "pointer",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "1rem",
              border: "1px solid var(--neutral-gray-200)",
            }}
          >
            <div
              style={{
                width: "3.5rem",
                height: "3.5rem",
                borderRadius: "50%",
                backgroundColor: cat.color,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "transform 0.2s",
              }}
            >
              <cat.icon size={24} style={{ color: cat.iconColor }} />
            </div>
            <div style={{ fontWeight: 600, color: "var(--neutral-gray-700)" }}>
              {cat.label}
            </div>
          </div>
        ))}
      </div>

      <h2
        style={{ fontSize: "1.25rem", fontWeight: 600, marginBottom: "1rem" }}
      >
        Quick Actions
      </h2>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "1.5rem",
        }}
      >
        <ActionCard
          title="Find Manufacturers"
          desc="Browse verified manufacturers in your category"
          onClick={() => onViewChange("manufacturers")}
        />
        <ActionCard
          title="Track Orders"
          desc="Monitor your order status in real-time"
          onClick={() => onViewChange("orders")}
        />
      </div>
    </div>
  );
};

const ManufacturersList = ({
  initialCategory,
  onViewChange,
  showDialog,
}: {
  initialCategory: string | null;
  onViewChange: (view: View) => void;
  showDialog: any;
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [orderQuantity, setOrderQuantity] = useState<number>(0);
  const [orderLoading, setOrderLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "wallet">("razorpay");
  const [currentBuyerBalance, setCurrentBuyerBalance] = useState(0);
  const [selectedFilters, setSelectedFilters] = useState<{
    locations: string[];
    moq: string | null;
    categories: string[];
  }>({
    locations: [],
    moq: null,
    categories: initialCategory ? [initialCategory] : [],
  });
  const user = authService.getCurrentUser();
  const navigate = useNavigate();
  const { showToast } = useToast();

  React.useEffect(() => {
    if (selectedProduct) {
      setOrderQuantity(selectedProduct.moq);
    }
  }, [selectedProduct]);

  React.useEffect(() => {
    if (!user?.id) return;
    const unsubscribeUser = onSnapshot(doc(db, "users", user.id), (snapshot) => {
      if (snapshot.exists()) {
        setCurrentBuyerBalance(snapshot.data().walletBalance || 0);
      }
    });
    return () => unsubscribeUser();
  }, [user?.id]);

  React.useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "products"), (snapshot) => {
      const productsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Product[];
      setProducts(productsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.manufacturerName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedFilters.categories.length === 0 || selectedFilters.categories.includes(p.category);
    // Add location/moq filter logic if needed
    return matchesSearch && matchesCategory;
  });

  const handlePlaceOrder = async (product: Product) => {
    if (!orderQuantity || orderQuantity < product.moq) {
      showDialog(
        "Invalid Quantity",
        `Minimum order quantity is ${product.moq} ${product.unit}`,
        "error",
      );
      return;
    }

    const totalPrice = product.price * orderQuantity;
    if (paymentMethod === "wallet" && currentBuyerBalance < totalPrice) {
      showDialog(
        "Insufficient Balance",
        `Insufficient wallet balance. You need ₹${totalPrice.toLocaleString()}. Current balance: ₹${currentBuyerBalance.toLocaleString()}`,
        "error",
      );
      return;
    }

    const placeOrderInternal = async () => {
      setOrderLoading(true);
      try {
        if (paymentMethod === "wallet") {
          const response = await fetch(
            "http://localhost:5000/api/orders/pay-wallet-full",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                productId: product.id,
                quantity: orderQuantity,
                buyerId: user?.id || "",
              }),
            },
          );
          const data = await response.json();
          if (response.ok) {
            showDialog(
              "Order Placed!",
              "Order placed successfully using wallet balance!",
              "success",
            );
            setSelectedProduct(null);
            onViewChange("orders");
          } else {
            showToast(data.message || "Wallet payment failed", "error");
          }
        } else {
          // Razorpay flow
          const response = await fetch(
            "http://localhost:5000/api/orders/create",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                productId: product.id,
                quantity: orderQuantity,
                buyerId: user?.id || "",
              }),
            },
          );

          const data = await response.json();

          if (response.ok && data.razorpayOrderId) {
            const options = {
              key: data.key,
              amount: data.amount * 100,
              currency: "INR",
              name: "VyapaarNet",
              description: `Order for ${product.name}`,
              order_id: data.razorpayOrderId,
              handler: async (res: any) => {
                await fetch("http://localhost:5000/api/payments/verify", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    razorpay_order_id: res.razorpay_order_id,
                    razorpay_payment_id: res.razorpay_payment_id,
                    razorpay_signature: res.razorpay_signature,
                    orderId: data.orderId,
                  }),
                });
                onViewChange("orders");
                setSelectedProduct(null);
                showToast("Payment successful!", "success");
              },
              prefill: {
                name: user?.name,
                email: user?.email,
                contact: (user as any)?.phoneNumber,
              },
              theme: { color: "#14b8a6" },
            };
            const rzp = new (window as any).Razorpay(options);
            rzp.open();
          } else {
            showToast(data.message || "Error creating order", "error");
          }
        }
      } catch (error) {
        console.error(error);
        showToast("Order failed", "error");
      } finally {
        setOrderLoading(false);
      }
    };

    if (paymentMethod === "wallet") {
      showDialog(
        "Confirm Order",
        `Place order for ₹${totalPrice.toLocaleString()} using wallet balance?`,
        "confirm",
        placeOrderInternal,
      );
    } else {
      placeOrderInternal();
    }
  };

  return (
    <div className="animate-fade-in">
      <h1 style={{ fontSize: "2rem", fontWeight: 700, marginBottom: "2rem" }}>
        Products & Manufacturers
      </h1>

      <div style={{ display: "flex", gap: "2rem", alignItems: "flex-start" }}>
        {/* Filter Panel */}
        <div className="card-modern" style={{ width: "260px", flexShrink: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              marginBottom: "1.5rem",
              fontWeight: 600,
            }}
          >
            <Filter size={18} /> Filters
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <label
              style={{
                display: "block",
                fontSize: "0.875rem",
                fontWeight: 500,
                marginBottom: "0.5rem",
              }}
            >
              Location
            </label>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
              }}
            >
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  fontSize: "0.875rem",
                }}
              >
                <input type="checkbox" /> Delhi NCR
              </label>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  fontSize: "0.875rem",
                }}
              >
                <input type="checkbox" /> Mumbai
              </label>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  fontSize: "0.875rem",
                }}
              >
                <input type="checkbox" /> Gujarat
              </label>
            </div>
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <label
              style={{
                display: "block",
                fontSize: "0.875rem",
                fontWeight: 500,
                marginBottom: "0.5rem",
              }}
            >
              MOQ
            </label>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
              }}
            >
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  fontSize: "0.875rem",
                }}
              >
                <input type="radio" name="moq" /> &lt; 50 units
              </label>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  fontSize: "0.875rem",
                }}
              >
                <input type="radio" name="moq" /> 50 - 100 units
              </label>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  fontSize: "0.875rem",
                }}
              >
                <input type="radio" name="moq" /> 100+ units
              </label>
            </div>
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <label style={{ display: "block", fontSize: "0.875rem", fontWeight: 500, marginBottom: "0.5rem" }}>
              Category
            </label>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {["Food", "Clothes", "Electronics", "Furniture", "Others"].map(cat => (
                <label key={cat} style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem" }}>
                  <input 
                    type="checkbox" 
                    checked={selectedFilters.categories.includes(cat)}
                    onChange={(e) => {
                      const newCats = e.target.checked 
                        ? [...selectedFilters.categories, cat]
                        : selectedFilters.categories.filter(c => c !== cat);
                      setSelectedFilters({ ...selectedFilters, categories: newCats });
                    }}
                  /> {cat}
                </label>
              ))}
            </div>
          </div>

          <Button
            style={{ width: "100%" }}
            onClick={() => showToast("Filters updated!", 'info')}
          >
            Apply Filters
          </Button>
        </div>

        {/* List */}
        <div style={{ flex: 1 }}>
          <div style={{ position: "relative", marginBottom: "1.5rem" }}>
            <Search
              size={18}
              style={{
                position: "absolute",
                left: "1rem",
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--neutral-gray-400)",
              }}
            />
            <input
              placeholder="Search manufacturers by name or product..."
              style={{
                width: "100%",
                padding: "0.75rem 1rem 0.75rem 3rem",
                borderRadius: "0.5rem",
                border: "1px solid var(--neutral-gray-300)",
                fontSize: "1rem",
                outline: "none",
                backgroundColor: "white",
              }}
              defaultValue={initialCategory || ""}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {loading ? (
            <div style={{ textAlign: "center", padding: "4rem" }}>
              <Loader2 className="animate-spin" style={{ margin: "0 auto" }} />
            </div>
          ) : filteredProducts.length === 0 ? (
            <div style={{ textAlign: "center", padding: "4rem", color: "#888" }}>
              No manufacturers found for these filters.
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
                gap: "2rem",
              }}
            >
              {filteredProducts.map((product) => (
                <div 
                  key={product.id} 
                  className="card-modern" 
                  style={{ 
                    padding: "1.5rem",
                    transition: "transform 0.2s ease, box-shadow 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-4px)";
                    e.currentTarget.style.boxShadow = "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)";
                  }}
                >
                  <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
                    {/* Left: Product Image */}
                    <div
                      style={{
                        width: "120px",
                        height: "120px",
                        flexShrink: 0,
                        backgroundColor: "var(--neutral-gray-50)",
                        borderRadius: "1rem",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: "1px solid var(--neutral-gray-100)",
                        overflow: "hidden",
                      }}
                    >
                      <img 
                        src="/logo.png" 
                        alt={product.name} 
                        style={{ 
                          width: "80%", 
                          height: "80%", 
                          objectFit: "contain",
                          opacity: 0.8
                        }} 
                      />
                    </div>

                    {/* Middle: Product/Manufacturer Info */}
                    <div style={{ flex: 1, minWidth: "200px", display: "flex", flexDirection: "column" }}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: "0.5rem",
                        }}
                      >
                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/manufacturer/${product.manufacturerId}`);
                          }}
                          style={{
                            fontSize: "0.8125rem",
                            fontWeight: 600,
                            color: "var(--primary-teal)",
                            textDecoration: "underline",
                            cursor: "pointer",
                          }}
                        >
                          {product.manufacturerName}
                        </span>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.25rem",
                            backgroundColor: "#fff7ed",
                            color: "#ea580c",
                            padding: "0.25rem 0.625rem",
                            borderRadius: "6px",
                            fontSize: "0.75rem",
                            fontWeight: 700,
                          }}
                        >
                          <Star size={12} fill="#ea580c" /> 4.8
                        </div>
                      </div>

                      <h3
                        style={{
                          fontSize: "1.25rem",
                          fontWeight: 700,
                          color: "var(--neutral-gray-900)",
                          marginBottom: "0.75rem",
                          lineHeight: "1.2"
                        }}
                      >
                        {product.name}
                      </h3>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.75rem",
                          color: "var(--neutral-gray-500)",
                          fontSize: "0.875rem",
                          marginBottom: "1rem",
                        }}
                      >
                        <span style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                          <MapPin size={14} /> India
                        </span>
                        <span style={{ width: 4, height: 4, borderRadius: "50%", backgroundColor: "var(--neutral-gray-300)" }} />
                        <span>{product.category}</span>
                      </div>

                      <div style={{ marginTop: "auto" }}>
                        <span
                          style={{
                            backgroundColor: "var(--neutral-gray-100)",
                            padding: "0.375rem 0.75rem",
                            borderRadius: "6px",
                            fontSize: "0.75rem",
                            fontWeight: 600,
                            color: "var(--neutral-gray-700)",
                          }}
                        >
                          MOQ: {product.moq} {product.unit}
                        </span>
                      </div>
                    </div>

                    {/* Right: Actions/Price */}
                    <div
                      style={{
                        minWidth: "160px",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        paddingLeft: "1.5rem",
                        borderLeft: "1px solid var(--neutral-gray-100)",
                        textAlign: "right",
                      }}
                      className="card-action-col"
                    >
                      <div>
                        <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--neutral-gray-900)" }}>
                          ₹{product.price.toLocaleString()}
                        </div>
                        <div style={{ fontSize: "0.75rem", color: "var(--neutral-gray-500)", fontWeight: 500 }}>
                          per {product.unit}
                        </div>
                      </div>

                      <Button
                        onClick={() => setSelectedProduct(product)}
                        style={{ width: "100%", marginTop: "1rem" }}
                        className="btn-shimmer"
                      >
                        Order Now
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Order Modal */}
      {selectedProduct && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div className="card-modern" style={{ width: "90%", maxWidth: "500px", padding: "2rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h2 style={{ fontSize: "1.5rem", fontWeight: 700 }}>Order {selectedProduct.name}</h2>
              <button onClick={() => setSelectedProduct(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--neutral-gray-500)" }}>
                <X size={24} />
              </button>
            </div>
            
            <div style={{ marginBottom: "1.5rem" }}>
              <label style={{ display: "block", fontSize: "0.875rem", fontWeight: 600, marginBottom: "0.5rem" }}>Quantity ({selectedProduct.unit})</label>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <button 
                  onClick={() => setOrderQuantity(Math.max(selectedProduct.moq, orderQuantity - 1))}
                  style={{ padding: "0.5rem", borderRadius: "0.5rem", border: "1px solid #ddd", background: "white" }}
                >
                  <Minus size={16} />
                </button>
                <input 
                  type="number" 
                  value={orderQuantity} 
                  onChange={(e) => setOrderQuantity(parseInt(e.target.value) || 0)}
                  style={{ width: "80px", textAlign: "center", padding: "0.5rem", borderRadius: "0.5rem", border: "1px solid #ddd" }}
                />
                <button 
                  onClick={() => setOrderQuantity(orderQuantity + 1)}
                  style={{ padding: "0.5rem", borderRadius: "0.5rem", border: "1px solid #ddd", background: "white" }}
                >
                  <Plus size={16} />
                </button>
              </div>
              <p style={{ fontSize: "0.75rem", color: "var(--neutral-gray-500)", marginTop: "0.5rem" }}>Minimum Quantity: {selectedProduct.moq} {selectedProduct.unit}</p>
            </div>

            <div style={{ marginBottom: "1.5rem" }}>
              <label style={{ display: "block", fontSize: "0.875rem", fontWeight: 600, marginBottom: "0.5rem" }}>Payment Method</label>
              <div style={{ display: "flex", gap: "1rem" }}>
                <label style={{ flex: 1, display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.75rem", borderRadius: "0.5rem", border: `1px solid ${paymentMethod === 'razorpay' ? 'var(--primary-teal)' : '#ddd'}`, background: paymentMethod === 'razorpay' ? 'var(--primary-teal-light)' : 'white', cursor: "pointer" }}>
                  <input type="radio" checked={paymentMethod === 'razorpay'} onChange={() => setPaymentMethod('razorpay')} style={{ display: "none" }} />
                  <CreditCard size={18} color={paymentMethod === 'razorpay' ? 'var(--primary-teal)' : '#666'} />
                  <span style={{ fontSize: "0.875rem", fontWeight: 500 }}>Cards/UPI</span>
                </label>
                <label style={{ flex: 1, display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.75rem", borderRadius: "0.5rem", border: `1px solid ${paymentMethod === 'wallet' ? 'var(--primary-teal)' : '#ddd'}`, background: paymentMethod === 'wallet' ? 'var(--primary-teal-light)' : 'white', cursor: "pointer" }}>
                  <input type="radio" checked={paymentMethod === 'wallet'} onChange={() => setPaymentMethod('wallet')} style={{ display: "none" }} />
                  <Wallet size={18} color={paymentMethod === 'wallet' ? 'var(--primary-teal)' : '#666'} />
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <span style={{ fontSize: "0.875rem", fontWeight: 500 }}>My Wallet</span>
                    <span style={{ fontSize: "0.7rem", color: "#666" }}>Bal: ₹{currentBuyerBalance.toLocaleString()}</span>
                  </div>
                </label>
              </div>
            </div>

            <div style={{ padding: "1rem", background: "#f8fafc", borderRadius: "0.5rem", marginBottom: "1.5rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem", fontSize: "0.875rem" }}>
                <span>Subtotal</span>
                <span>₹{(selectedProduct.price * orderQuantity).toLocaleString()}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "1.125rem", borderTop: "1px solid #ddd", paddingTop: "0.5rem", marginTop: "0.5rem" }}>
                <span>Total Amount</span>
                <span>₹{(selectedProduct.price * orderQuantity).toLocaleString()}</span>
              </div>
            </div>

            <div style={{ display: "flex", gap: "1rem" }}>
              <Button variant="outline" style={{ flex: 1 }} onClick={() => setSelectedProduct(null)}>Cancel</Button>
              <Button style={{ flex: 1 }} onClick={() => handlePlaceOrder(selectedProduct)} isLoading={orderLoading}>Place Order</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function OrdersList({ showDialog }: { showDialog: any }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReviewOrder, setSelectedReviewOrder] = useState<Order | null>(null);
  const user = authService.getCurrentUser();
  const { showToast } = useToast();

  React.useEffect(() => {
    if (!user?.id) return;

    const unsubscribe = onSnapshot(
      query(collection(db, "orders"), where("buyerId", "==", user.id)),
      (snapshot) => {
        const ordersData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Order[];
        setOrders(
          ordersData.sort(
            (a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0),
          ),
        );
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [user?.id]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return { bg: "#fef3c7", color: "#92400e", icon: Clock };
      case "confirmed":
        return { bg: "#dbeafe", color: "#0c4a6e", icon: Check };
      case "shipped":
        return { bg: "#e0e7ff", color: "#312e81", icon: Truck };
      case "delivered":
        return { bg: "#dcfce7", color: "#166534", icon: CheckCircle2 };
      default:
        return { bg: "#f3f4f6", color: "#374151", icon: PackageIcon };
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending: "Pending Confirmation",
      confirmed: "Confirmed",
      shipped: "Shipped",
      delivered: "Delivered",
    };
    return labels[status] || status;
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return "N/A";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const calculatePaymentBreakdown = (totalPrice: number) => {
    const advance = totalPrice * 0.10;
    const platformFee = advance * 0.02;
    const commissionFee = advance * 0.02;
    const gstOnPlatformFee = platformFee * 0.18;
    const totalPayNow = advance + platformFee + commissionFee + gstOnPlatformFee;
    
    return {
      advance,
      platformFee,
      commissionFee,
      gstOnPlatformFee,
      totalPayNow
    };
  };

  return (
    <div className="animate-fade-in">
      <h1 style={{ fontSize: "2rem", fontWeight: 700, marginBottom: "2rem" }}>
        My Orders
      </h1>

      {loading && (
        <div style={{ textAlign: "center", padding: "3rem" }}>
          <Loader2 className="animate-spin" style={{ margin: "0 auto" }} />
        </div>
      )}

      {!loading && orders.length === 0 && (
        <div
          className="card-modern"
          style={{
            textAlign: "center",
            padding: "3rem",
            color: "var(--neutral-gray-500)",
          }}
        >
          <ShoppingBag
            size={48}
            style={{ margin: "0 auto 1rem", opacity: 0.5 }}
          />
          <p
            style={{
              fontSize: "1.125rem",
              fontWeight: 500,
              marginBottom: "0.5rem",
            }}
          >
            No orders yet
          </p>
          <p style={{ fontSize: "0.875rem" }}>
            Start by browsing products and placing your first order
          </p>
        </div>
      )}

      <div style={{ display: "grid", gap: "1.5rem" }}>
        {orders.map((order) => {
          const statusInfo = getStatusColor(order.status);
          const StatusIcon = statusInfo.icon;

          return (
            <div key={order.id} className="card-modern">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: "1.5rem",
                }}
              >
                <div>
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: "1.125rem",
                      marginBottom: "0.25rem",
                    }}
                  >
                    Order {order.displayId || `#ORD-${order.id.slice(0, 8).toUpperCase()}`}
                  </div>
                  <div
                    style={{
                      fontSize: "0.875rem",
                      color: "var(--neutral-gray-500)",
                    }}
                  >
                    Placed on {formatDate(order.createdAt)}
                  </div>
                </div>
                <div
                  style={{
                    padding: "0.5rem 1rem",
                    borderRadius: "99px",
                    backgroundColor: statusInfo.bg,
                    color: statusInfo.color,
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    height: "fit-content",
                  }}
                >
                  <StatusIcon size={14} />
                  {getStatusLabel(order.status)}
                </div>
              </div>

              <div
                style={{
                  borderTop: "1px solid var(--neutral-gray-100)",
                  borderBottom: "1px solid var(--neutral-gray-100)",
                  padding: "1.5rem 0",
                  marginBottom: "1.5rem",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "1rem",
                    marginBottom: "1rem",
                  }}
                >
                  <div
                    style={{
                      width: "3.5rem",
                      height: "3.5rem",
                      backgroundColor: "var(--neutral-gray-50)",
                      borderRadius: "0.5rem",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      border: "1px solid var(--neutral-gray-100)",
                      overflow: "hidden"
                    }}
                  >
                    <img src="/logo.png" alt="Order logo" style={{ width: "80%", height: "80%", objectFit: "contain" }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, marginBottom: "0.25rem" }}>
                      {order.productName}
                    </div>
                    <div
                      style={{
                        fontSize: "0.875rem",
                        color: "var(--neutral-gray-500)",
                      }}
                    >
                      {order.quantity} {order.unit} × ₹{order.pricePerUnit}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div
                      style={{
                        fontSize: "0.75rem",
                        color: "var(--neutral-gray-500)",
                        marginBottom: "0.25rem",
                      }}
                    >
                      Total
                    </div>
                    <div style={{ fontWeight: 700, fontSize: "1.125rem" }}>
                      ₹{order.totalPrice.toLocaleString()}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    fontSize: "0.875rem",
                    color: "var(--neutral-gray-600)",
                    paddingTop: "1rem",
                    borderTop: "1px solid var(--neutral-gray-100)",
                  }}
                >
                  <div style={{ marginBottom: "0.5rem" }}>
                    <span style={{ fontWeight: 500 }}>Manufacturer:</span>{" "}
                    {order.manufacturerName}
                  </div>
                  <div style={{ marginBottom: "0.5rem" }}>
                    <span style={{ fontWeight: 500 }}>Contact Number:</span>{" "}
                    {order.manufacturerPhone || "Not provided"}
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: "1.5rem" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    position: "relative",
                    paddingTop: "0.5rem",
                  }}
                >
                  {[
                    { status: "pending", label: "Order Placed" },
                    { status: "confirmed", label: "Confirmed" },
                    { status: "shipped", label: "Shipped" },
                    { status: "delivered", label: "Delivered" },
                  ].map((step, idx) => {
                    const statusOrder = ["pending", "confirmed", "shipped", "delivered"];
                    const currentIdx = statusOrder.indexOf(order.status);
                    const isCompleted = statusOrder.indexOf(step.status) <= currentIdx;
                    const isCurrent = step.status === order.status;

                    return (
                      <div
                        key={step.status}
                        style={{
                          flex: 1,
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          position: "relative",
                        }}
                      >
                        <div
                          style={{
                            width: "2.5rem",
                            height: "2.5rem",
                            borderRadius: "50%",
                            backgroundColor: isCompleted ? "var(--primary-teal)" : "var(--neutral-gray-200)",
                            border: isCurrent ? "3px solid var(--primary-teal)" : "none",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: isCompleted ? "white" : "var(--neutral-gray-500)",
                            fontWeight: 700,
                            fontSize: "0.75rem",
                            zIndex: 2,
                            marginBottom: "0.5rem",
                          }}
                        >
                          {isCompleted && <Check size={16} />}
                        </div>
                        <div
                          style={{
                            fontSize: "0.75rem",
                            fontWeight: 500,
                            color: isCurrent ? "var(--primary-teal)" : "var(--neutral-gray-500)",
                            textAlign: "center",
                          }}
                        >
                          {step.label}
                        </div>

                        {idx < 3 && (
                          <div
                            style={{
                              position: "absolute",
                              top: "1.25rem",
                              left: "50%",
                              width: "100%",
                              height: "2px",
                              backgroundColor: isCompleted ? "var(--primary-teal)" : "var(--neutral-gray-200)",
                              transform: "translateY(-50%)",
                              zIndex: 1,
                            }}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    showDialog(
                      "Order Details",
                      `Details for order ${order.id}`,
                      "info",
                    )
                  }
                >
                  View Details
                </Button>
                {order.status === "confirmed" && order.paymentStatus !== "paid" && (
                  <Button
                    size="sm"
                    style={{ backgroundColor: "var(--primary-teal)", color: "white" }}
                    onClick={() => {
                      const breakdown = calculatePaymentBreakdown(order.totalPrice);
                      const message = `Secure Advance Payment Breakdown:\n\n` +
                        `10% Advance Amount: ₹${breakdown.advance.toLocaleString()}\n` +
                        `Platform Fee (2%+18%): ₹${breakdown.platformFee.toLocaleString()}\n` +
                        `Commission Fee (2%): ₹${breakdown.commissionFee.toLocaleString()}\n` +
                        `Total Amount to Pay Now: ₹${breakdown.totalPayNow.toLocaleString()}\n\n` +
                        `Proceed to secure payment platform?`;
                      
                      showDialog("Secure Checkout", message, "confirm", () => {
                        showToast("Proceeding to secure checkout...", "info");
                      });
                    }}
                  >
                    Pay Advance (10%)
                  </Button>
                )}
                {order.status === "delivered" && !order.reviewed && (
                  <Button
                    size="sm"
                    style={{ backgroundColor: "var(--primary-teal)", color: "white" }}
                    onClick={() => setSelectedReviewOrder(order)}
                  >
                    <Star size={14} style={{ marginRight: "0.25rem" }} /> Add Review
                  </Button>
                )}
                {order.status !== "delivered" && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      showDialog("Track Order", "Tracking order...", "info")
                    }
                  >
                    Track Order
                  </Button>
                )}
              </div>

              <div style={{ 
                marginTop: "1.5rem", 
                padding: "1rem", 
                backgroundColor: "var(--primary-teal-light)", 
                borderRadius: "0.5rem",
                border: "1px solid rgba(20, 184, 166, 0.2)",
                fontSize: "0.75rem",
                color: "#134e4a",
                lineHeight: "1.4"
              }}>
                <strong>Payment Policy:</strong> If any delay in payment or money is not getting back we will check and send it to again in 5 days of working days.
              </div>
            </div>
          );
        })}
      </div>

      {selectedReviewOrder && (
        <ReviewModal 
          order={selectedReviewOrder} 
          onClose={() => setSelectedReviewOrder(null)}
          onSuccess={() => setSelectedReviewOrder(null)}
        />
      )}
    </div>
  );
}

function ProfileSettings({
  user,
  onUpdate,
  showDialog,
}: {
  user: any;
  onUpdate: (user: any) => void;
  showDialog: any;
}) {
  const [formData, setFormData] = useState({
    companyName: user?.companyName || "",
    name: user?.name || "",
    gst: user?.gst || "",
    address: user?.address || "",
    panCard: user?.panCard || "",
  });
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  React.useEffect(() => {
    setFormData({
      companyName: user?.companyName || "",
      name: user?.name || "",
      gst: user?.gst || "",
      address: user?.address || "",
      panCard: user?.panCard || "",
    });
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const updatedUser = { ...user, ...formData };
      await authService.updateUser(updatedUser);
      onUpdate(updatedUser);
      showToast("Profile updated!", 'success');
    } catch (error) {
      console.error(error);
      showToast("Update failed", 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: "700px", margin: "0 auto" }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2.5rem', justifyContent: 'center' }}>
        <div style={{ backgroundColor: 'var(--primary-teal)', padding: '0.75rem', borderRadius: '1rem', color: 'white', display: 'flex', alignItems: 'center' }}><Settings size={28} /></div>
        <h1 style={{ fontSize: "2.5rem", fontWeight: 800, margin: 0, color: 'var(--neutral-gray-900)' }}>Shop Profile</h1>
      </div>

      <div className="card-modern input-modern-focus" style={{ padding: "3rem", borderRadius: "1.5rem", border: "1px solid var(--neutral-gray-200)", boxShadow: '0 20px 25px -5px rgba(0,0,0,0.05)' }}>
        <form className="form-grid" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }} className="grid-cols-1-mobile">
            <Input
              label="Shop/Company Name"
              value={formData.companyName}
              onChange={(e) => setFormData({...formData, companyName: e.target.value})}
              placeholder="e.g. Reliance Retail"
            />
            <Input
              label="Proprietor Name"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              placeholder="e.g. Rajesh Kumar"
            />
          </div>

          <Input
            label="Registered Address"
            value={formData.address}
            onChange={(e) => setFormData({...formData, address: e.target.value})}
            placeholder="e.g. 123, Business Park, Phase 1"
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }} className="grid-cols-1-mobile">
            <Input
              label="GST Number"
              value={formData.gst}
              onChange={(e) => setFormData({...formData, gst: e.target.value})}
              placeholder="e.g. 29AAAAA0000A1Z5"
            />
            <Input
              label="PAN Card Number"
              value={formData.panCard}
              onChange={(e) => setFormData({...formData, panCard: e.target.value.toUpperCase()})}
              maxLength={10}
              placeholder="e.g. ABCDE1234F"
            />
          </div>

          <div style={{ marginTop: '1rem' }}>
            <Button 
                type="submit" 
                isLoading={loading} 
                size="lg"
                className="btn-success-glow btn-3d"
                style={{ width: "100%", height: "3.5rem", fontSize: '1.1rem', fontWeight: 600, borderRadius: '1rem' }}
            >
              Update Shop Profile Now
            </Button>
          </div>
        </form>
      </div>

      <div style={{ marginTop: '3rem', padding: '2rem', backgroundColor: '#fff5f5', borderRadius: '1.5rem', border: '1px solid #feb2b2', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <h3 style={{ color: '#c53030', fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.75rem' }}>Danger Zone</h3>
        <p style={{ color: '#742a2a', fontSize: '0.875rem', marginBottom: '1.5rem', maxWidth: '400px' }}>
          Once your account is deleted, your profile and history are gone forever. 
          Please be sure before clicking the button below.
        </p>
        <Button 
          variant="outline" 
          className="btn-danger-animated"
          style={{ borderColor: '#c53030', color: '#c53030', borderRadius: '0.75rem', padding: '0.5rem 2rem' }}
          onClick={() => {
            showDialog(
              "Delete Account?",
              "Are you sure? All your data will be permanently deleted from VyapaarNet.",
              "confirm",
              async () => {
                try {
                  await authService.deleteAccount(user);
                  window.location.href = '/';
                } catch (error: any) {
                  showToast("Failed to delete account. You may need to logout and login again for safety.", "error");
                }
              }
            );
          }}
        >
          Delete Account Permanently
        </Button>
      </div>
    </div>
  );
};

function ReviewModal({ order, onClose, onSuccess }: { order: Order; onClose: () => void; onSuccess: () => void }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await addDoc(collection(db, "reviews"), {
        orderId: order.id,
        productId: order.productId,
        buyerId: order.buyerId,
        buyerName: order.buyerName || "A Buyer",
        manufacturerId: order.manufacturerId,
        rating,
        comment,
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(db, "orders", order.id), { reviewed: true });
      showToast("Review submitted!", 'success');
      onSuccess();
    } catch (error) {
      console.error(error);
      showToast("Failed to submit review", 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
      <div className="card-modern" style={{ width: "90%", maxWidth: "500px", padding: "2rem" }}>
        <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "1.5rem" }}>Rate Your Order</h2>
        <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem" }}>
          {[1, 2, 3, 4, 5].map((star) => (
            <button key={star} onClick={() => setRating(star)} style={{ background: "none", border: "none", cursor: "pointer", color: star <= rating ? "#f59e0b" : "#e5e7eb" }}>
              <Star size={32} fill={star <= rating ? "#f59e0b" : "none"} />
            </button>
          ))}
        </div>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Comment..."
          style={{ width: "100%", padding: "0.75rem", borderRadius: "0.5rem", border: "1px solid #ddd", minHeight: "100px", marginBottom: "1.5rem" }}
        />
        <div style={{ display: "flex", gap: "1rem" }}>
          <Button variant="outline" style={{ flex: 1 }} onClick={onClose}>Cancel</Button>
          <Button style={{ flex: 1 }} onClick={handleSubmit} isLoading={loading}>Submit</Button>
        </div>
      </div>
    </div>
  );
};

function WalletView({ showDialog }: { showDialog: any }) {
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [amountToAdd, setAmountToAdd] = useState("");
  const [addingMoney, setAddingMoney] = useState(false);
  const user = authService.getCurrentUser();
  const { showToast } = useToast();

  React.useEffect(() => {
    if (!user?.id) return;
    const unsubUser = onSnapshot(doc(db, "users", user.id), (s) => s.exists() && setBalance(s.data().walletBalance || 0));
    const unsubTx = onSnapshot(query(collection(db, "transactions"), where("userId", "==", user.id)), (s) => {
      setTransactions(s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a:any, b:any) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0)));
      // setLoading(false); // This line was commented out or removed in the original, keeping it as is.
    });
    return () => { unsubUser(); unsubTx(); };
  }, [user?.id]);

  const payableRazorpay = async (amount: number) => {
    setAddingMoney(true);
    try {
      const res = await fetch("http://localhost:5000/api/wallet/razorpay/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, userId: user?.id }),
      });
      const data = await res.json();

      if (res.ok && data.order_id) {
        const options = {
          key: data.key,
          amount: data.amount,
          currency: "INR",
          name: "VyapaarNet Wallet",
          description: "Wallet Top-up",
          order_id: data.order_id,
          handler: async (response: any) => {
            const verifyRes = await fetch("http://localhost:5000/api/wallet/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              })
            });
            if (verifyRes.ok) {
              showToast("Wallet topped up successfully!", 'success');
              setAmountToAdd("");
            } else {
              showToast("Payment verification failed", 'error');
            }
          },
          prefill: {
            name: user?.name,
            email: user?.email,
          },
          theme: { color: "var(--primary-teal)" },
        };
        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      } else {
        showToast(data.message || "Failed to initiate Razorpay", 'error');
      }
    } catch (error) {
      console.error(error);
      showToast("Error connecting to payment gateway", 'error');
    } finally {
      setAddingMoney(false);
    }
  };

  const handleAddMoney = async () => {
    const amount = parseFloat(amountToAdd);
    if (isNaN(amount) || amount <= 0) {
      showDialog("Invalid Amount", "Please enter a valid amount", "error");
      return;
    }
    await payableRazorpay(amount);
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ backgroundColor: 'var(--primary-teal)', padding: '0.75rem', borderRadius: '1rem', color: 'white', display: 'flex', alignItems: 'center' }}><Wallet size={28} /></div>
        <h1 style={{ fontSize: "2.5rem", fontWeight: 800, margin: 0, color: 'var(--neutral-gray-900)' }}>My Wallet</h1>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2.5rem" }} className="grid-cols-1-mobile">
        <div style={{ display: "flex", flexDirection: "column", gap: "2.5rem" }}>
          <div className="card-modern wallet-card-gradient" style={{ padding: "3rem", borderRadius: "1.5rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "2rem" }}>
              <div>
                <div style={{ fontSize: "1rem", fontWeight: 500, opacity: 0.9, marginBottom: "0.5rem" }}>Available Balance</div>
                <div className="balance-pulse" style={{ fontSize: "4rem", fontWeight: 800, letterSpacing: "-0.02em" }}>₹{balance.toLocaleString()}</div>
              </div>
              <div style={{ backgroundColor: "rgba(255,255,255,0.15)", padding: "1rem", borderRadius: "1rem", backdropFilter: "blur(4px)" }}>
                <CreditCard size={32} />
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", opacity: 0.8 }}>
              <div style={{ width: "8px", height: "8px", backgroundColor: "#34d399", borderRadius: "50%" }}></div>
              <span>Wallet Secure & Active</span>
            </div>
          </div>

          <div className="card-modern input-modern-focus" style={{ padding: "2.5rem", borderRadius: "1.5rem", border: "1px solid var(--neutral-gray-200)" }}>
            <h3 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "1.5rem", display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <PlusCircle size={24} style={{ color: 'var(--primary-teal)' }} /> Add Money
            </h3>
            <p style={{ color: 'var(--neutral-gray-500)', fontSize: '0.875rem', marginBottom: '2rem' }}>Top up your wallet instantly using UPI, Cards or Net Banking via Razorpay.</p>
            
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', marginBottom: '1rem' }}>
               <div style={{ flex: 1 }}>
                <Input 
                  label="Enter Amount" 
                  value={amountToAdd} 
                  onChange={(e) => setAmountToAdd(e.target.value)} 
                  type="number" 
                  placeholder="e.g. 5000"
                  style={{ fontSize: '1.25rem', padding: '1rem 1.25rem' }}
                />
               </div>
            </div>
            <Button 
                onClick={handleAddMoney} 
                isLoading={addingMoney} 
                size="lg"
                className="btn-shine btn-3d"
                style={{ width: "100%", height: "3.5rem", fontSize: '1.1rem', fontWeight: 600, borderRadius: '1rem' }}
            >
              <Plus size={20} style={{ marginRight: "0.75rem" }} /> Top up My Wallet
            </Button>
            <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                <span onClick={() => setAmountToAdd("1000")} style={{ padding: '0.5rem 1rem', border: '1px solid var(--neutral-gray-200)', borderRadius: '99px', fontSize: '0.875rem', cursor: 'pointer', transition: '0.2s' }} className="btn-back-hover">₹1,000</span>
                <span onClick={() => setAmountToAdd("5000")} style={{ padding: '0.5rem 1rem', border: '1px solid var(--neutral-gray-200)', borderRadius: '99px', fontSize: '0.875rem', cursor: 'pointer', transition: '0.2s' }} className="btn-back-hover">₹5,000</span>
                <span onClick={() => setAmountToAdd("10000")} style={{ padding: '0.5rem 1rem', border: '1px solid var(--neutral-gray-200)', borderRadius: '99px', fontSize: '0.875rem', cursor: 'pointer', transition: '0.2s' }} className="btn-back-hover">₹10,000</span>
            </div>
          </div>
        </div>

        <div className="card-modern" style={{ padding: "0", overflow: "hidden", borderRadius: "1.5rem", border: "1px solid var(--neutral-gray-200)" }}>
          <div style={{ padding: "2rem 2.5rem", borderBottom: "1px solid var(--neutral-gray-100)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <History size={24} style={{ color: 'var(--primary-teal)' }} /> 
              <h3 style={{ fontSize: "1.5rem", fontWeight: 700 }}>Transaction History</h3>
            </div>
            <div style={{ fontSize: '0.875rem', color: 'var(--neutral-gray-500)' }}>Recent First</div>
          </div>
          <div style={{ maxHeight: "650px", overflowY: "auto" }}>
            {transactions.length === 0 ? (
              <div style={{ padding: "6rem 2rem", textAlign: "center", color: "#888" }}>
                <Search size={48} style={{ margin: '0 auto 1.5rem', opacity: 0.2 }} />
                <p>No transactions found in this wallet yet.</p>
              </div>
            ) : (
              transactions.map(tx => (
                <div key={tx.id} className="transaction-item-hover" style={{ display: "flex", justifyContent: "space-between", padding: "1.5rem 2.5rem", borderBottom: "1px solid var(--neutral-gray-50)", alignItems: "center" }}>
                  <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
                    <div style={{ 
                        width: '3rem', 
                        height: '3rem', 
                        borderRadius: '0.75rem', 
                        backgroundColor: tx.type === "CREDIT" ? '#f0fdf4' : '#fff1f2', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        color: tx.type === "CREDIT" ? '#16a34a' : '#e11d48'
                    }}>
                        {tx.type === "CREDIT" ? <ArrowDownLeft size={20} /> : <ArrowUpRight size={20} />}
                    </div>
                    <div>
                        <div style={{ fontWeight: 700, color: 'var(--neutral-gray-900)', fontSize: '1rem' }}>{tx.description}</div>
                        <div style={{ fontSize: "0.8125rem", color: "var(--neutral-gray-500)", marginTop: '0.25rem' }}>{tx.createdAt?.toDate?.().toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</div>
                    </div>
                  </div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: tx.type === "CREDIT" ? "#10b981" : "#f43f5e" }}>
                    {tx.type === "CREDIT" ? "+" : "-"} ₹{tx.amount.toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

