// src/contexts/AuthContext.tsx
"use client"

import { createContext, useContext, useEffect, useState } from "react"

interface AuthContextType {
  token: string | null
  login: (newToken: string) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setToken] = useState<string | null>(null)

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
    localStorage.removeItem("stytchToken")
    setToken(null)
    window.location.href = "/"
  }

  return (
    <AuthContext.Provider value={{ token, login, logout }}>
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
