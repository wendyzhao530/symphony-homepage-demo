import type { Metadata } from "next";
import "./globals.css";
import TopNav from "@/components/TopNav";
import SideNav from "@/components/SideNav";
import BgGradient from "@/components/BgGradient";
import HomeShell from "@/components/HomeShell";
import HomeFixedBg from "@/components/HomeFixedBg";
import ThemeProvider from "@/components/ThemeProvider";

const themeInitScript = `(function(){try{var k='symphony-theme';var s=localStorage.getItem(k);var d=s==='dark'||(s!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('dark');}catch(e){}})();`;

export const metadata: Metadata = {
  title: "Symphony Creative Studio",
  description: "Generate ads with top TikTok trends and templates",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <body className="h-full bg-transparent">
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <ThemeProvider>
          <HomeShell>
            {/* Stack: solid surface (z-0) → home_bg (z-1) → decorative gradient (z-2, light only) → chrome + main (z-10+) */}
            <div
              className="home-page-surface fixed inset-0 z-0 bg-[var(--color-neutral-surface)] transition-colors duration-200"
              aria-hidden
            />
            <HomeFixedBg />
            <BgGradient />
            <TopNav />
            <SideNav />

            {/* Main scrollable content — above background layers, below topnav/sidenav z-40/50 */}
            <main
              className="relative z-10 flex min-h-0 flex-col overflow-hidden bg-transparent"
              style={{
                marginTop: "64px",
                marginLeft: "56px",
                height: "calc(100vh - 64px)",
              }}
            >
              {children}
            </main>
          </HomeShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
