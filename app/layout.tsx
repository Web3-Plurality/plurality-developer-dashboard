import { ProjectProvider } from "@/contexts/ProjectContext"
import { ThemeProvider } from "next-themes"
import "./globals.css"
import Navbar from "@/components/ui/navbar"
import { Lexend } from 'next/font/google';
import { AuthProvider } from "@/contexts/AuthContext";

const lexend = Lexend({
  subsets: ['latin'],
  variable: '--font-lexend',
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={lexend.className} suppressHydrationWarning>
      <head>
        <title>Plurality Developer Dashboard</title>
        <link rel="icon" href="favicon.png" type="image/x-icon" />
      </head>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <AuthProvider>
            <Navbar />
            <ProjectProvider>
              {children}
            </ProjectProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
