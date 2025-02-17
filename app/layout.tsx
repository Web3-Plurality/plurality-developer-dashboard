import { ProjectProvider } from "@/contexts/ProjectContext"
import './globals.css'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <title>Plurality Developer Dashboard</title>
        <link rel="icon" href="favicon.png" type="image/x-icon" />
      </head>
      <body>
        <ProjectProvider>{children}</ProjectProvider>
      </body>
    </html>
  )
}
