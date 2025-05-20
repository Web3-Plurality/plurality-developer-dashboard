// src/contexts/AuthContext.tsx
"use client"

import { createContext, useContext, useEffect, useState } from "react"

interface AuthContextType {
  token: string | null
  showDashboard: boolean
  login: (newToken: string) => void
  logout: () => void
  routeToDashboard: () => void
  hideDashboard: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setToken] = useState<string | null>(null)
  const [showDashboard, setShowDashboard] = useState(false)
  const location = typeof window !== "undefined" ? window.location : null

  useEffect(() => {
    const storedToken = localStorage.getItem("stytchToken")
    if (location && storedToken && location.pathname === "/") {
      setShowDashboard(true)
    } else {
      setShowDashboard(false)
    }
  }, [location?.pathname])

  useEffect(() => {
    const storedToken = localStorage.getItem("stytchToken")
    if (storedToken) {
      setToken(storedToken)
    }
  }, [])

  const login = (newToken: string) => {
    localStorage.setItem("stytchToken", newToken)
    setToken(newToken)
  }

  const logout = () => {
    if(window.location.pathname === "/otp") {
      localStorage.removeItem("stytchToken")
      return;
    }
    localStorage.clear()
    setToken(null)
    setShowDashboard(false)
    window.location.href = "/"
  }

  const routeToDashboard = () => {
    setShowDashboard(true)
  }

  const hideDashboard = () => {
    setShowDashboard(false)
  }

  return (
    <AuthContext.Provider value={{ token, showDashboard, routeToDashboard, hideDashboard, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
