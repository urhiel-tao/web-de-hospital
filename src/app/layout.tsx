import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AppShell } from "@/components/AppShell";
import { Footer } from "@/components/Footer";
import { ScrollProgressBar } from "@/components/MotionPrimitives";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Hospital San Lucas | Medicina de excelencia, cercanía humana",
  description:
    "Portal integral de Hospital San Lucas. Solicitá turnos online, consultá especialidades, directorio médico, guardia 24hs y tu historia clínica digital protegida.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${inter.variable} ${jakarta.variable} ${instrumentSerif.variable}`}
    >
      <head>
        {/* Por defecto inicia siempre en claro tenue; solo aplica oscuro si el usuario lo guardó */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(localStorage.getItem('hsl-theme-v2')==='dark'){document.documentElement.classList.add('dark')}else{document.documentElement.classList.remove('dark')}}catch(e){}})()`,
          }}
        />
      </head>
      <body className="font-sans">
        <ThemeProvider>
          <ScrollProgressBar />
          <AppShell>
            {children}
            <Footer />
          </AppShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
