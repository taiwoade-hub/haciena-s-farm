import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Truck,
  User as UserIcon,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "../contexts/AuthContext";
import { useStore } from "../contexts/StoreContext";

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function AuthPage() {
  const [location, navigate] = useLocation();
  const { user, login, signup } = useAuth();
  const { siteSettings } = useStore();

  const [mode, setMode] = useState<"login" | "signup">(
    location === "/signup" ? "signup" : "login"
  );
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (location === "/signup") {
      setMode("signup");
    } else if (location === "/login") {
      setMode("login");
    }
    setErrorMsg("");
  }, [location]);

  // If already signed in as a customer, go straight to account
  useEffect(() => {
    if (user && user.role === "user") {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  const switchMode = (nextMode: "login" | "signup") => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setErrorMsg("");
    navigate(nextMode === "signup" ? "/signup" : "/login");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setIsSubmitting(true);

    try {
      if (mode === "login") {
        const res = await login(email, password);
        if (!res.ok || !res.user) {
          setErrorMsg(res.error || "Invalid email or password.");
          return;
        }
        navigate("/dashboard");
      } else {
        const res = await signup({
          name,
          email,
          phone,
          password,
        });
        if (!res.ok || !res.user) {
          setErrorMsg(res.error || "Could not create your account.");
          return;
        }
        navigate("/dashboard");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const direction = mode === "signup" ? 1 : -1;

  return (
    <MotionConfig reducedMotion="user">
      <div className="auth-fixed-screen">
        {/* LEFT BRAND PANEL (Desktop only, non-scrollable) */}
        <aside className="auth-fixed-visual" aria-hidden="false">
          <div className="auth-fixed-visual-top">
            <Link href="/" className="brand" aria-label="Hacienda's Farm home">
              <span className="brand-mark">
                <img src="/images/hacienda-logo.png" alt="" className="brand-logo-img" />
              </span>
              <span className="brand-name">
                <strong>Hacienda&apos;s Farm</strong>
                <small>ORGANIC CHICKEN · LAGOS</small>
              </span>
            </Link>
          </div>

          <div className="auth-fixed-visual-center">
            <div className="auth-visual-photo">
              <motion.img
                src="/images/farm-flock.jpg"
                alt="Fresh, clean organic chicken at Hacienda's Farm"
                animate={{ scale: mode === "signup" ? 1.03 : 1 }}
                transition={{ duration: 0.5, ease: SMOOTH_EASE }}
              />
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: SMOOTH_EASE }}
              >
                <span className="eyebrow">
                  {mode === "login" ? "OBADORE, LAGOS" : "JOIN HACIENDA'S FARM"}
                </span>
                <h2>
                  {mode === "login"
                    ? "Fresh, clean organic chicken delivered to your kitchen."
                    : "Order farm-fresh organic chicken in just a few taps."}
                </h2>
                <p>
                  {mode === "login"
                    ? "Track morning preparation, save your Lagos delivery address, and reorder your favourite cuts in seconds."
                    : "Create your account to save Lagos delivery addresses, track orders live, and enjoy faster checkout every time."}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="auth-visual-trust">
              <span>
                <ShieldCheck size={15} /> 100% Organic &amp; Clean
              </span>
              <span>
                <Truck size={15} /> Same-Day Lagos Delivery
              </span>
            </div>
          </div>

          <div className="auth-fixed-visual-bottom">
            <span>{siteSettings.farmLocation}</span>
            <span>{siteSettings.whatsappDisplay}</span>
          </div>
        </aside>

        {/* RIGHT FIXED FORM PANE */}
        <main className="auth-fixed-pane">
          <div className="auth-fixed-topbar">
            <Link href="/" className="auth-back-pill">
              <ArrowLeft size={15} />
              <span>Back to Farm</span>
            </Link>

            <Link href="/" className="auth-mobile-brand" aria-label="Hacienda's Farm">
              <span className="brand-mark">
                <img src="/images/hacienda-logo.png" alt="" className="brand-logo-img" />
              </span>
              <strong>Hacienda&apos;s Farm</strong>
            </Link>
          </div>

          <motion.div
            className="auth-fixed-form-wrap"
            layout
            transition={{ duration: 0.32, ease: SMOOTH_EASE }}
          >
            <div className="auth-fixed-heading">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={mode}
                  initial={{ opacity: 0, x: direction * 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: direction * -12 }}
                  transition={{ duration: 0.22, ease: SMOOTH_EASE }}
                >
                  <h1>{mode === "login" ? "Welcome back" : "Create account"}</h1>
                  <p>
                    {mode === "login"
                      ? "Sign in to view your orders and delivery details."
                      : "Join Hacienda's Farm for faster organic chicken ordering."}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="auth-mode-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mode === "login"}
                className={mode === "login" ? "active" : ""}
                onClick={() => switchMode("login")}
              >
                {mode === "login" && (
                  <motion.span
                    layoutId="auth-mode-pill"
                    className="auth-mode-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="auth-mode-tab-label">Sign In</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "signup"}
                className={mode === "signup" ? "active" : ""}
                onClick={() => switchMode("signup")}
              >
                {mode === "signup" && (
                  <motion.span
                    layoutId="auth-mode-pill"
                    className="auth-mode-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="auth-mode-tab-label">Sign Up</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="auth-fixed-form">
              <AnimatePresence initial={false}>
                {mode === "signup" && (
                  <motion.div
                    key="signup-fields"
                    className="auth-signup-fields-wrap"
                    initial={{ opacity: 0, height: 0, y: -8 }}
                    animate={{ opacity: 1, height: "auto", y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -8 }}
                    transition={{ duration: 0.3, ease: SMOOTH_EASE }}
                  >
                    <div className="auth-compact-row">
                      <div className="form-group">
                        <label htmlFor="auth-name">Full Name</label>
                        <div className="auth-input-wrap">
                          <UserIcon size={15} />
                          <input
                            id="auth-name"
                            type="text"
                            placeholder="Folake Alabi"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            autoComplete="name"
                            required
                          />
                        </div>
                      </div>

                      <div className="form-group">
                        <label htmlFor="auth-phone">Phone / WhatsApp</label>
                        <div className="auth-input-wrap">
                          <Phone size={15} />
                          <input
                            id="auth-phone"
                            type="tel"
                            placeholder="0916 242 3414"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            autoComplete="tel"
                            required
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="form-group">
                <label htmlFor="auth-email">Email Address</label>
                <div className="auth-input-wrap">
                  <Mail size={15} />
                  <input
                    id="auth-email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="auth-password">Password</label>
                <div className="auth-input-wrap">
                  <Lock size={15} />
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    placeholder={mode === "signup" ? "At least 6 characters" : "Enter your password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    minLength={mode === "signup" ? 6 : 1}
                    required
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <AnimatePresence initial={false}>
                {errorMsg && (
                  <motion.div
                    key="auth-error"
                    className="auth-error-banner"
                    initial={{ opacity: 0, height: 0, y: -4 }}
                    animate={{ opacity: 1, height: "auto", y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: SMOOTH_EASE }}
                  >
                    {errorMsg}
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                type="submit"
                className="primary-button full-width auth-submit-btn"
                disabled={isSubmitting}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={isSubmitting ? `submitting-${mode}` : mode}
                    className="auth-submit-label"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.16, ease: SMOOTH_EASE }}
                  >
                    {isSubmitting
                      ? mode === "login"
                        ? "Signing in..."
                        : "Creating account..."
                      : mode === "login"
                      ? "Sign In"
                      : "Create Account"}
                    {!isSubmitting && <ArrowRight size={15} />}
                  </motion.span>
                </AnimatePresence>
              </button>
            </form>

            <div className="auth-footer-switch">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={mode}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: SMOOTH_EASE }}
                >
                  {mode === "login" ? (
                    <>
                      New to Hacienda&apos;s Farm?{" "}
                      <button type="button" onClick={() => switchMode("signup")}>
                        Create an account
                      </button>
                    </>
                  ) : (
                    <>
                      Already have an account?{" "}
                      <button type="button" onClick={() => switchMode("login")}>
                        Sign in
                      </button>
                    </>
                  )}
                </motion.span>
              </AnimatePresence>
            </div>
          </motion.div>
        </main>
      </div>
    </MotionConfig>
  );
}
