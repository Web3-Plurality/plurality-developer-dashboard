"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import axios from "axios"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { useProjects } from "@/contexts/ProjectContext"
import { useAuth } from "@/contexts/AuthContext"

export default function OTPPage() {
  const [otp, setOtp] = useState("")
  const [error, setError] = useState("")
  const [isLogin, setIsLogin] = useState(false)
  const [isLoading, setIsLoading] = useState(false) // Added loading state
  const router = useRouter()
    const { addProject , project} = useProjects() 

    const { login, logout } = useAuth()

  // New dev dashboard

  useEffect(() => {
    // Check if we're coming from login or registration
    const website = localStorage.getItem("website")
    setIsLogin(!website)
    logout()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true) // Set loading to true

    const website = localStorage.getItem("website")
    const projectName = localStorage.getItem("projectName")
    const emailId = localStorage.getItem("emailId")

    const url = `${process.env.NEXT_PUBLIC_DASHBOARD_API}/crm/client/authenticate`

    try {
      const response = await axios.post(url, {
        code: otp,
        projectName: isLogin ? undefined : projectName,
        projectWebsite: isLogin ? undefined : website,
        emailId: emailId,
      });
    
      if (response?.data?.success) {
        const client = response?.data?.client;
    
        // Check if client info is missing
        if (!client?.projectName && !client?.projectWebsite) {
          setError("The account was not found. Please sign up first.");
          return;
        }
    
        // Save tokens to localStorage
        localStorage.setItem("clientId", client.id);
        
        login(response.data.stytchToken);

        const authFlow = localStorage.getItem("auth");
        if(authFlow === "true"){
          localStorage.removeItem("auth");
          router.push("/dashboard");
          return;
        }  

        const data = localStorage.getItem("configData");
        const isEditMode = localStorage.getItem("editMode");

        const onboardingConfig = data ? JSON.parse(data) : null;
        const editMode = isEditMode ? JSON.parse(isEditMode) : null;

        const { id, ...payload } = onboardingConfig;
    
        const newData = {
          ...payload,
          clientId: client.id
        }

        let response1;
        
        // Create client app
        if(!editMode){
           response1 = await axios.post(
            `${process.env.NEXT_PUBLIC_DASHBOARD_API}/crm/client-app`,
            newData,
            {
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${response.data.stytchToken}`,
              },
              validateStatus: () => true,
            }
          );
        }else{
          response1 = await axios.put(
            `${process.env.NEXT_PUBLIC_DASHBOARD_API}/crm/client-app/${id}`,
            newData,
            {
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${response.data.stytchToken}`,
              },
              validateStatus: () => true,
            }
          );
        }

    
        if (response1.status === 200) {
          // Save credentials to context
          addProject({
            clientAppId: response1.data.data.clientAppId,
            clientAppSecret: response1.data.data.clientAppSecret,
          });
          router.push("/dashboard");
        } else if (response.status === 401) {
          localStorage.clear();
          localStorage.setItem("configData", JSON.stringify(data));
          router.push("/auth");
        }
         else {
          alert("Failed to create client app.");
        }
      } else {
        setError("Authentication failed. Please try again.");
      }
    } catch (error) {
      console.error("Error during OTP verification:", error);
      setError("An error occurred. Please try again.");
      setIsLoading(false)
    } 
    
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <Card className="w-[350px]">
      <CardHeader className="text-center">
          <div className="flex justify-center items-center space-x-2 cursor-pointer">
            <img src="/logo.png" alt="Logo" className="h-20" onClick={() => window.open("https://plurality.network", "_blank", "noopener,noreferrer")} />
          </div>
          <CardTitle>Developer Dashboard</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <div className="flex flex-col space-y-1.5">
              <Input id="otp" value={otp} onChange={(e) => setOtp(e.target.value.trim())} placeholder="Enter OTP from your email" />
            </div>
            {error && <div className="mt-4 text-red-500 text-sm">{error}</div>}
          </form>
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button type="submit" onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? "Verifying..." : "Verify OTP"}
          </Button>
          {error && <p onClick={() => router.push("/auth")} className="text-sm text-blue-500 cursor-pointer">
              Go back to <span className="text-blue-500 cursor-pointer">login</span>
          </p>}
        </CardFooter>
      </Card>
    </div>
  )
}

