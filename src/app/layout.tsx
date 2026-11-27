import type { Metadata } from"next";
import { Suspense } from "react";
import { ClerkProvider, Show, UserButton } from"@clerk/nextjs";
import localFont from "next/font/local";
import { PostHogProvider } from"@/components/providers/posthog-provider";
import"./globals.css";

const inter = localFont({
 src: "./fonts/GeistVF.woff",
 variable: "--font-inter",
 display: "swap",
});

export const metadata: Metadata = {
 title:"Kenbe — Send, Receive, Connect",
 description:
"A three-sided marketplace connecting Senders, Partners, and Receivers across Haiti.",
};

export default function RootLayout({
 children,
}: Readonly<{
 children: React.ReactNode;
}>) {
 return (
 <html lang="en" suppressHydrationWarning>
  <body
    className={`${inter.variable} font-sans antialiased relative`}
  >
    <script dangerouslySetInnerHTML={{ __html: `
      try {
        const savedTheme = localStorage.getItem('color-scheme');
        if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      } catch (e) {}
    `}} />
 <ClerkProvider>
 <PostHogProvider>
 <Suspense fallback={null}>
 <header className="absolute top-4 right-6 z-[100] flex items-center gap-4">
 <Show when="signed-in">
 <UserButton />
 </Show>
 </header>
 </Suspense>
 {children}
 </PostHogProvider>
 </ClerkProvider>
 </body>
 </html>
 );
}
