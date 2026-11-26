import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { useEffect } from "react";
import { Route, Router as WouterRouter, Switch, useLocation } from "wouter";
import CartDrawer from "./components/cart/CartDrawer";
import ErrorBoundary from "./components/ErrorBoundary";
import MobileNav from "./components/layout/MobileNav";
import { ADMIN_PORTAL_PATH } from "./const";
import { AuthProvider } from "./contexts/AuthContext";
import { CartProvider } from "./contexts/CartContext";
import { StoreProvider } from "./contexts/StoreContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import About from "./pages/About";
import AuthPage from "./pages/AuthPage";
import CartPage from "./pages/CartPage";
import Checkout from "./pages/Checkout";
import Contact from "./pages/Contact";
import Home from "./pages/Home";
import OrderSuccess from "./pages/OrderSuccess";
import OrdersPage from "./pages/OrdersPage";
import ProductDetail from "./pages/ProductDetail";
import Shop from "./pages/Shop";
import SuperAdmin from "./pages/SuperAdmin";
import UserDashboard from "./pages/UserDashboard";

function ScrollToTop() {
  const [location] = useLocation();

  useEffect(() => {
    if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [location]);

  return null;
}

const ROUTER_BASE = (import.meta.env.BASE_URL || "/").replace(/\/+$/, "");

function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/shop" component={Shop} />
        <Route path="/product/:id" component={ProductDetail} />
        <Route path="/cart" component={CartPage} />
        <Route path="/checkout" component={Checkout} />
        <Route path="/order-success" component={OrderSuccess} />
        <Route path="/about" component={About} />
        <Route path="/contact" component={Contact} />
        <Route path={/^\/(login|signup)\/?$/} component={AuthPage} />
        <Route path="/dashboard" component={UserDashboard} />
        <Route path="/account" component={UserDashboard} />
        <Route path="/orders" component={OrdersPage} />
        <Route path={ADMIN_PORTAL_PATH} component={SuperAdmin} />
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <WouterRouter base={ROUTER_BASE}>
          <AuthProvider>
            <StoreProvider>
              <CartProvider>
                <TooltipProvider>
                  <Toaster position="top-center" offset={14} duration={2400} />
                  <AppRoutes />
                  <CartDrawer />
                  <MobileNav />
                </TooltipProvider>
              </CartProvider>
            </StoreProvider>
          </AuthProvider>
        </WouterRouter>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
