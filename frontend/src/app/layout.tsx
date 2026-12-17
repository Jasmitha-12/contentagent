import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  Lancelot,
  Manrope,
  Plus_Jakarta_Sans,
  Titan_One,
} from "next/font/google";
import { PaperBackdrop } from "@/components/studio/PaperBackdrop";
import { AuthProvider } from "@/lib/auth-context";
import "./globals.css";

const titanOne = Titan_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const lancelot = Lancelot({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-wordmark",
  display: "swap",
});

const manrope = Manrope({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-caption",
  display: "swap",
});

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Creatored — We plan. You post.",
  description:
    "Your warm, illustrated content creator workspace. Build your versioned Creator Persona, track real Instagram analytics, and know what to create next.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${titanOne.variable} ${lancelot.variable} ${manrope.variable} ${bricolage.variable} ${jakarta.variable}`}
    >
      <body className="relative min-h-screen bg-paper text-ink">
        <PaperBackdrop />
        <div className="relative z-10">
          <AuthProvider>{children}</AuthProvider>
        </div>
      </body>
    </html>
  );
}
