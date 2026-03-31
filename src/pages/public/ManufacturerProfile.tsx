import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../../config/firebase";
import {
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { Card } from "../../components/common/Card";
import { Button } from "../../components/common/Button";
import { Navbar } from "../../components/layout/Navbar";
import { Footer } from "../../components/layout/Footer";
import {
  Factory,
  MapPin,
  Globe,
  Phone,
  Mail,
  Package,
  Star,
  ShieldCheck,
  ArrowLeft,
  Loader2,
} from "lucide-react";

export const ManufacturerProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [manufacturer, setManufacturer] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (manufacturer) {
      document.title = `${manufacturer.companyName || manufacturer.name} | VyapaarNet Manufacturer Profile`;
    }
  }, [manufacturer]);

  useEffect(() => {
    const fetchManufacturerData = async () => {
      if (!id) return;
      try {
        // Fetch Manufacturer Details
        const userDoc = await getDoc(doc(db, "users", id));
        if (userDoc.exists()) {
          setManufacturer(userDoc.data());
        }

        // Fetch Manufacturer Products
        const q = query(
          collection(db, "products"),
          where("manufacturerId", "==", id),
        );
        const productSnapshot = await getDocs(q);
        const productsData = productSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setProducts(productsData);
      } catch (error) {
        console.error("Error fetching manufacturer profile:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchManufacturerData();
  }, [id]);

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Loader2
          className="animate-spin"
          size={48}
          style={{ color: "var(--primary-teal)" }}
        />
      </div>
    );
  }

  if (!manufacturer) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "1rem",
        }}
      >
        <h2 style={{ fontSize: "2rem", fontWeight: 700 }}>
          Manufacturer Not Found
        </h2>
        <Button onClick={() => navigate(-1)}>Go Back</Button>
      </div>
    );
  }

  return (
    <div
      style={{ minHeight: "100vh", backgroundColor: "var(--neutral-gray-50)" }}
    >
      <Navbar />

      <main className="container py-responsive">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(-1)}
          leftIcon={<ArrowLeft size={16} />}
          style={{ marginBottom: "1.5rem" }}
        >
          Back to Marketplace
        </Button>

        <div
          className="flex-col-mobile flex-row-tablet"
          style={{ display: "flex", gap: "2rem", alignItems: "start" }}
        >
          {/* Main Content */}
          <div
            style={{
              flex: 1,
              width: "100%",
              display: "flex",
              flexDirection: "column",
              gap: "2rem",
            }}
          >
            {/* Header Profile Card */}
            <Card
              style={{
                padding: "2rem",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: "6px",
                  background: "var(--primary-teal)",
                }}
              />

              <div
                className="flex-col-mobile flex-row-tablet"
                style={{ display: "flex", gap: "1.5rem", alignItems: "center" }}
              >
                <div
                  style={{
                    width: "100px",
                    height: "100px",
                    borderRadius: "1.25rem",
                    background: "var(--primary-teal-light)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "var(--primary-teal)",
                    fontSize: "2.5rem",
                    fontWeight: 800,
                    flexShrink: 0,
                  }}
                >
                  {manufacturer.companyName?.charAt(0) ||
                    manufacturer.name?.charAt(0)}
                </div>
                <div className="text-center-mobile text-left-tablet">
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.75rem",
                      marginBottom: "0.5rem",
                      flexWrap: "wrap",
                      justifyContent: "inherit",
                    }}
                  >
                    <h1
                      style={{
                        fontSize: "1.75rem",
                        fontWeight: 800,
                        color: "var(--neutral-gray-900)",
                      }}
                    >
                      {manufacturer.companyName || manufacturer.name}
                    </h1>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.25rem",
                        padding: "0.2rem 0.6rem",
                        background: "#dcfce7",
                        color: "#166534",
                        borderRadius: "99px",
                        fontSize: "0.7rem",
                        fontWeight: 700,
                      }}
                    >
                      <ShieldCheck size={12} /> VERIFIED SELLER
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: "1rem",
                      color: "var(--neutral-gray-500)",
                      fontSize: "0.875rem",
                      flexWrap: "wrap",
                      justifyContent: "inherit",
                    }}
                  >
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.4rem",
                      }}
                    >
                      <MapPin size={16} /> {manufacturer.location || "India"}
                    </span>
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.4rem",
                      }}
                    >
                      <Star size={16} style={{ color: "#f59e0b" }} /> 4.8 Rating
                    </span>
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.4rem",
                      }}
                    >
                      <Package size={16} /> {products.length} Products
                    </span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Product Catalog */}
            <section>
              <h2
                style={{
                  fontSize: "1.5rem",
                  fontWeight: 700,
                  marginBottom: "1.5rem",
                  color: "var(--neutral-gray-900)",
                }}
              >
                Product Catalog
              </h2>
              {products.length === 0 ? (
                <Card style={{ padding: "3rem", textAlign: "center" }}>
                  <Package
                    size={48}
                    style={{
                      margin: "0 auto",
                      color: "var(--neutral-gray-300)",
                      marginBottom: "1rem",
                    }}
                  />
                  <h3
                    style={{
                      fontSize: "1.125rem",
                      fontWeight: 600,
                      color: "var(--neutral-gray-500)",
                    }}
                  >
                    No products listed yet.
                  </h3>
                </Card>
              ) : (
                <div
                  className="grid-cols-1 grid-cols-2-sm grid-cols-3-md"
                  style={{ gap: "1rem", display: "grid" }}
                >
                  {products.map((product) => (
                    <Card
                      key={product.id}
                      className="hover-scale"
                      style={{
                        padding: "0",
                        overflow: "hidden",
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                      }}
                    >
                      <div
                        style={{
                          height: "160px",
                          backgroundColor: "var(--primary-teal-light)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "var(--primary-teal)",
                        }}
                      >
                        <Package size={40} />
                      </div>
                      <div
                        style={{
                          padding: "1rem",
                          flex: 1,
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        <div
                          style={{
                            fontSize: "0.65rem",
                            fontWeight: 700,
                            color: "var(--primary-teal)",
                            textTransform: "uppercase",
                            marginBottom: "0.25rem",
                          }}
                        >
                          {product.category}
                        </div>
                        <h3
                          style={{
                            fontSize: "1rem",
                            fontWeight: 700,
                            marginBottom: "0.5rem",
                          }}
                        >
                          {product.name}
                        </h3>
                        <div
                          style={{
                            marginTop: "auto",
                            paddingTop: "0.75rem",
                            borderTop: "1px solid var(--neutral-gray-50)",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          <div>
                            <div
                              style={{
                                fontSize: "0.65rem",
                                color: "var(--neutral-gray-400)",
                              }}
                            >
                              Price
                            </div>
                            <div style={{ fontSize: "1rem", fontWeight: 800 }}>
                              ₹{product.price}
                            </div>
                          </div>
                          <Button size="sm" onClick={() => navigate("/login")}>
                            Order
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Sidebar Information */}
          <aside
            style={{
              width: "100%",
              maxWidth: "350px",
              display: "flex",
              flexDirection: "column",
              gap: "1.5rem",
            }}
          >
            <Card style={{ padding: "1.5rem" }}>
              <h3
                style={{
                  fontSize: "1.125rem",
                  fontWeight: 700,
                  marginBottom: "1.25rem",
                }}
              >
                Company Details
              </h3>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "1rem",
                }}
              >
                <DetailItem
                  icon={<Factory size={18} />}
                  label="Manufacturer Type"
                  value="OEM / Direct"
                />
                <DetailItem
                  icon={<Globe size={18} />}
                  label="Website"
                  value={`www.${manufacturer.companyName?.toLowerCase().replace(/\s/g, "") || "vypaarnet"}.com`}
                  isLink
                />
                <DetailItem
                  icon={<Phone size={18} />}
                  label="Contact"
                  value={manufacturer.phoneNumber || "Not provided"}
                />
                <DetailItem
                  icon={<Mail size={18} />}
                  label="Email"
                  value={manufacturer.email || "Not provided"}
                />
              </div>
              <Button style={{ width: "100%", marginTop: "1.5rem" }}>
                Inquire for Bulk Order
              </Button>
            </Card>

            <Card
              style={{
                padding: "1.25rem",
                background: "var(--primary-teal-light)",
                border: "1px solid var(--primary-teal-light)",
              }}
            >
              <div
                style={{
                  fontSize: "0.875rem",
                  fontWeight: 700,
                  color: "var(--primary-teal)",
                  marginBottom: "0.25rem",
                }}
              >
                Trust Score: 98%
              </div>
              <p
                style={{
                  fontSize: "0.75rem",
                  color: "var(--neutral-gray-600)",
                }}
              >
                Verified on-time delivery rate 100%.
              </p>
            </Card>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
};

const DetailItem = ({
  icon,
  label,
  value,
  isLink,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  isLink?: boolean;
}) => (
  <div style={{ display: "flex", gap: "1rem" }}>
    <div style={{ color: "var(--primary-teal)", flexShrink: 0 }}>{icon}</div>
    <div>
      <div
        style={{
          fontSize: "0.7rem",
          color: "var(--neutral-gray-400)",
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: "0.05em",
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: "0.9rem",
          fontWeight: 600,
          color: isLink ? "var(--primary-teal)" : "var(--neutral-gray-900)",
          wordBreak: "break-all",
        }}
      >
        {value}
      </div>
    </div>
  </div>
);
