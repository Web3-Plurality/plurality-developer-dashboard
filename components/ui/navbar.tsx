"use client"

import Link from "next/link"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { Moon, Sun } from "lucide-react"
import { useEffect, useState } from "react"

export default function Navbar() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null
  
  return (
    <header className="w-full border-b bg-background">
      <div className="flex h-16 items-center justify-between px-4 md:px-8">
        <Link href="/" className="flex items-center gap-2">
          <img src="/logo.png" alt="Logo" className="h-20 w-auto" />
        </Link>

        <div className="flex items-center gap-4">
          <div className="relative flex justify-around h-8 w-[64px] gap-2 rounded-full bg-gray-200 dark:bg-gray-700 p-1 shadow-inner">
            <div
              className={`absolute left-1 top-1 h-6 w-6 rounded-full transition-transform duration-300 ease-in-out ${theme === "dark" ? "translate-x-[32px]" : "translate-x-0"
                }`}
              style={{
                backgroundColor: "rgba(0, 206, 186, 0.15)",
              }}
            />

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme("light")}
              className={`h-6 w-6 rounded-full p-0 z-10 transition-colors`}
              aria-label="Light mode"
            >
              <Sun
                className="h-4 w-4"
                style={{ color: theme === "light" ? "#00CEBA" : "#9CA3AF" }} // gray-400 fallback
              />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme("dark")}
              className={`h-6 w-6 rounded-full p-0 z-10 transition-colors`}
              aria-label="Dark mode"
            >
              <Moon
                className="h-4 w-4"
                style={{ color: theme === "dark" ? "#00CEBA" : "#9CA3AF" }} // gray-400 fallback
              />
            </Button>
          </div>


          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href="/docs">Docs</Link>
            </Button>
            <Button size="sm" className={`bg-teal-500 hover:bg-teal-600 ${theme === "dark" ? "text-white" : "text-black" }}`} asChild>
              <Link href="/get-started">Get Started</Link>
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}
