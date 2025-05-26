"use client"

import Link from "next/link"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/AuthContext"
import { useEffect, useState } from "react"

export default function Navbar() {
  const { theme, setTheme } = useTheme()
  const { token, showDashboard, logout } = useAuth()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleAuthClick = () => {
    if (token) {
      logout()
    } else {
      localStorage.setItem("auth", "true")
      window.location.href = "/auth"
    }
  }

  if (!mounted) return null

  return (
    <header className="w-full border-b bg-background">
      <div className="flex h-16 items-center justify-between px-4 md:px-8">
        <Link href="/" className="flex items-center gap-2">
          <img src="/logo.png" alt="Logo" className="h-20 w-auto" />
        </Link>

        <div className="flex items-center gap-2">
          {showDashboard && <Button size="sm" className="bg-teal-500 hover:bg-teal-600 text-white" asChild>
            <Link href="/dashboard">Dashboard</Link>
          </Button>}
          <Button size="sm" className="bg-teal-500 hover:bg-teal-600 text-white" asChild>
            <Link href="https://docs.plurality.network/">Docs</Link>
          </Button>
          <Button size="sm" className="bg-teal-500 hover:bg-teal-600 text-white" asChild>
            <Link href="https://docs.plurality.network/developer-guides#technical-guides">Get Started</Link>
          </Button>

          <Button variant="outline" size="sm" onClick={handleAuthClick} >
            {token ? "Logout" : "Login"}
          </Button>
        </div>
      </div>
    </header>
  )
}
