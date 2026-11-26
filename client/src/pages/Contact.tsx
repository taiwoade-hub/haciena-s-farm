import {
  Building,
  Clock,
  Copy,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import Footer from "../components/layout/Footer";
import Navbar from "../components/layout/Navbar";
import { useStore } from "../contexts/StoreContext";
import { toTelUrl, toWhatsAppUrl } from "../data/products";
import { toast } from "sonner";

export default function Contact() {
  const { siteSettings, addInquiry } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [inquiryType, setInquiryType] = useState("retail");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) {
      toast.error("Please fill in your name, phone number, and message");
      return;
    }
    addInquiry({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      inquiryType,
      message: message.trim(),
    });
    setSubmitted(true);
    toast.success("Message sent to Hacienda's Farm", {
      description: "We'll reply shortly on WhatsApp or phone.",
    });
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied`);
  };

  return (
    <div className="site-shell">
      <Navbar />

      <main>
        <div className="page-header">
          <div className="page-width">
            <div className="breadcrumb-row">
              <Link href="/">Home</Link>
              <span>/</span>
              <span>Contact</span>
            </div>
            <h1>Contact Hacienda&apos;s Farm</h1>
            <p>
              Questions about today&apos;s fresh organic chicken batch, bulk event orders, or farm
              pickup in Obadore? Reach out anytime.
            </p>
          </div>
        </div>

        <div className="page-width contact-page-body">
          <div className="contact-grid">
            {/* INQUIRY FORM */}
            <div className="contact-form-card">
              <h2>Send a Message</h2>
              <p className="contact-form-lead">
                Tell us what you need and our team will respond promptly.
              </p>

              {submitted ? (
                <div className="contact-success-box">
                  <h3>Message Received</h3>
                  <p>
                    Thank you, {name}. Our team will reach out to you on {phone} shortly.
                  </p>
                  <button
                    type="button"
                    className="primary-button"
                    onClick={() => {
                      setSubmitted(false);
                      setName("");
                      setEmail("");
                      setPhone("");
                      setMessage("");
                    }}
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div className="form-grid-2">
                    <div className="form-group">
                      <label htmlFor="c-name">Full Name *</label>
                      <input
                        id="c-name"
                        type="text"
                        placeholder="e.g. Folake Alabi"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="c-phone">Phone / WhatsApp *</label>
                      <input
                        id="c-phone"
                        type="tel"
                        placeholder="e.g. 0916 242 3414"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-grid-2">
                    <div className="form-group">
                      <label htmlFor="c-email">Email Address</label>
                      <input
                        id="c-email"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="c-topic">Topic</label>
                      <select
                        id="c-topic"
                        value={inquiryType}
                        onChange={(e) => setInquiryType(e.target.value)}
                      >
                        <option value="retail">Order / Delivery Question</option>
                        <option value="wholesale">Wholesale &amp; Bulk Orders (10+ birds)</option>
                        <option value="restaurant">Restaurant / Catering Supply</option>
                        <option value="farm-visit">Pickup at Obadore Farm Gate</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="c-msg">Message *</label>
                    <textarea
                      id="c-msg"
                      rows={4}
                      placeholder="Let us know quantities, preferred cuts, or delivery area..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      required
                    />
                  </div>

                  <button type="submit" className="primary-button full-width" style={{ marginTop: "6px" }}>
                    <Send size={15} /> Send Message
                  </button>
                </form>
              )}
            </div>

            {/* CONTACT DETAILS */}
            <div className="contact-info-col">
              <div className="contact-card-primary">
                <div className="contact-wa-head">
                  <MessageCircle size={20} />
                  <h3>Order or Chat on WhatsApp</h3>
                </div>
                <p>
                  For the fastest response on bird weights, custom cuts, or same-day delivery across
                  Lagos.
                </p>
                <a
                  href={toWhatsAppUrl(
                    siteSettings.whatsappNumber,
                    "Hello Hacienda's Farm, I have an inquiry about fresh organic chicken."
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="contact-wa-btn"
                >
                  <MessageCircle size={15} /> WhatsApp {siteSettings.whatsappDisplay}
                </a>
              </div>

              <div className="contact-info-card">
                <h3>Farm Location &amp; Contact</h3>

                <div className="contact-detail-list">
                  <div className="contact-detail-row">
                    <MapPin size={17} />
                    <div>
                      <strong>Farm Address</strong>
                      <p>{siteSettings.farmLocation}</p>
                    </div>
                  </div>

                  <div className="contact-detail-row">
                    <Phone size={17} />
                    <div>
                      <strong>Mobile Number</strong>
                      <p>
                        <a href={toTelUrl(siteSettings.whatsappNumber)}>
                          {siteSettings.whatsappDisplay}
                        </a>
                      </p>
                    </div>
                  </div>

                  <div className="contact-detail-row">
                    <Mail size={17} />
                    <div>
                      <strong>Email</strong>
                      <p>
                        <a href={`mailto:${siteSettings.supportEmail}`}>
                          {siteSettings.supportEmail}
                        </a>
                      </p>
                    </div>
                  </div>

                  <div className="contact-detail-row">
                    <Clock size={17} />
                    <div>
                      <strong>Operating Hours</strong>
                      <p>{siteSettings.dispatchHours}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="contact-bank-card">
                <div className="contact-bank-head">
                  <Building size={16} /> Bank Transfer Details
                </div>
                <div className="contact-bank-lines">
                  <div>
                    Bank: <strong>{siteSettings.bankName}</strong>
                  </div>
                  <div>
                    Account Name: <strong>{siteSettings.accountName}</strong>
                  </div>
                  <div className="copy-inline-row">
                    <span>
                      Account No: <strong>{siteSettings.accountNumber}</strong>
                    </span>
                    <button
                      type="button"
                      className="copy-pill"
                      onClick={() => handleCopy(siteSettings.accountNumber, "Account number")}
                    >
                      <Copy size={11} /> Copy
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
