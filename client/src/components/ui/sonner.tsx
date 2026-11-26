import { Toaster as Sonner, type ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="haciendas-toaster"
      toastOptions={{
        className: "haciendas-toast",
        descriptionClassName: "haciendas-toast-desc",
        style: {
          background: "#ffffff",
          color: "#161a16",
          border: "1px solid #cfd5cc",
          borderRadius: "12px",
          boxShadow: "0 8px 24px rgba(22, 26, 22, 0.08)",
          padding: "12px 16px",
          fontFamily: '"DM Sans", ui-sans-serif, system-ui, sans-serif',
          fontSize: "13px",
        },
      }}
      style={
        {
          "--normal-bg": "#ffffff",
          "--normal-text": "#161a16",
          "--normal-border": "#cfd5cc",
          "--success-bg": "#ffffff",
          "--success-text": "#153726",
          "--success-border": "#1f4d36",
          "--error-bg": "#ffffff",
          "--error-text": "#b83b2e",
          "--error-border": "#e4b4ae",
        } as React.CSSProperties
      }
      {...props}
    />
  );
};

export { Toaster };
