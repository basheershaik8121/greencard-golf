import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "GreenCard — Score. Win. Give Back.",
  description:
    "Track your golf scores, enter monthly draws for incredible prizes, and contribute to charities that make a real difference. Join thousands of members.",
  keywords: ["golf", "scores", "draw", "charity", "subscription", "prizes"],
  openGraph: {
    title: "GreenCard — Score. Win. Give Back.",
    description: "Track your golf scores, enter monthly draws, and support charities.",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)]">
        {children}
      </body>
    </html>
  );
}
