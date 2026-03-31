import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import "./index.css";

// Importing pages directly to fix lazy loading issues
import { LandingPage } from "./pages/public/LandingPage";
import { AuthPage } from "./pages/public/AuthPage";
import { BuyerDashboard } from "./pages/buyer/BuyerDashboard";
import { SellerDashboard } from "./pages/seller/SellerDashboard";
import { ManufacturerProfile } from "./pages/public/ManufacturerProfile";
import { PaymentSuccess } from "./pages/public/PaymentSuccess";
import { AboutPage } from "./pages/public/AboutPage";

import { ToastProvider } from "./components/common/ToastProvider";

function App() {
  return (
    <ToastProvider>
      <Router>
        <div className="app">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/login" element={<AuthPage />} />
            <Route path="/register" element={<AuthPage />} />
            <Route path="/buyer/*" element={<BuyerDashboard />} />
            <Route path="/seller/*" element={<SellerDashboard />} />
            <Route path="/manufacturer/:id" element={<ManufacturerProfile />} />
            <Route path="/payment/success" element={<PaymentSuccess />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </ToastProvider>
  );
}

export default App;
