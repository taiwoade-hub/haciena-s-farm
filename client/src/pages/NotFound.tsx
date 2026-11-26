import { ArrowLeft, ArrowRight, Compass } from "lucide-react";
import { Link } from "wouter";
import Footer from "../components/layout/Footer";
import Navbar from "../components/layout/Navbar";

export default function NotFound() {
  return (
    <div className="site-shell">
      <Navbar />
      <main className="page-width not-found-wrap">
        <div className="not-found-card">
          <div className="not-found-icon">
            <Compass size={24} />
          </div>
          <span className="eyebrow">404</span>
          <h1>Page not found</h1>
          <p>
            The page you&apos;re looking for doesn&apos;t exist. Head back to Hacienda&apos;s Farm
            to browse fresh organic chicken.
          </p>
          <div className="not-found-actions">
            <Link href="/" className="outline-button">
              <ArrowLeft size={15} /> Back Home
            </Link>
            <Link href="/shop" className="primary-button">
              Browse Shop <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
