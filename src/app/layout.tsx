import type { Metadata } from "next";
import "./globals.css";
import DarkModeToggle from "@/components/DarkModeToggle";
import LanguageToggle from "@/components/LanguageToggle";
import LanguageProvider from "@/components/LanguageProvider";
import UserProvider from "@/components/UserProvider";
import UserBadge from "@/components/UserBadge";
import AppShell from "@/components/AppShell";
import HeaderTitle from "@/components/HeaderTitle";

export const metadata: Metadata = {
  title: "TX Insurance Exam Prep",
  description: "Texas Life & Health Insurance License Exam Practice",
};

const themeScript = `
(function() {
  try {
    var theme = localStorage.getItem('theme');
    if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    }
  } catch(e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <UserProvider>
          <LanguageProvider>
            <div className="min-h-screen">
              <header className="bg-primary text-white py-2 sm:py-4 px-3 sm:px-4 shadow-md">
                <div className="max-w-3xl mx-auto flex items-center justify-between">
                  <HeaderTitle />
                  <div className="flex items-center gap-1">
                    <UserBadge />
                    <LanguageToggle />
                    <DarkModeToggle />
                  </div>
                </div>
              </header>
              <main className="max-w-3xl mx-auto px-3 sm:px-4 py-3 sm:py-6">
                <AppShell>
                  {children}
                </AppShell>
              </main>
            </div>
          </LanguageProvider>
        </UserProvider>
      </body>
    </html>
  );
}
