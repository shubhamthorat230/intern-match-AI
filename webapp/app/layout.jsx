import "./globals.css";
import ToastProvider from "../components/ToastProvider";

export const metadata = {
  title: "InternMatch AI Auth",
  description: "Secure access to InternMatch AI"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ToastProvider />
        {children}
      </body>
    </html>
  );
}

