"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import axios from "axios"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2 } from "lucide-react"

export default function AuthPage() {
  const [activeTab, setActiveTab] = useState("register")
  const [projectName, setProjectName] = useState("")
  const [website, setWebsite] = useState("")
  const [email, setEmail] = useState("")
  const [errors, setErrors] = useState<{ [key: string]: string }>({})
  const [isLoading, setIsLoading] = useState(false) // Added loading state
  const [stytchToken, setStytchToken] = useState<string | null>(null);
  const router = useRouter()

  // if token is already have then redirect to dashboard
  useEffect(()=>{
   const token =  localStorage.getItem("stytchToken")
    if (token) {
      router.push("/dashboard")
    }else{
      setIsLoading(false);
    }

  },[])

  useEffect(() => {
    setStytchToken(localStorage.getItem("stytchToken"));
    const editMode = localStorage.getItem('editMode')
    if(editMode){
      setActiveTab("login")
    }
  }, []);

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {}
    if (activeTab === "register") {
      if (!projectName) newErrors.projectName = "Project name is required"
      if (!website) {
        newErrors.website = "Website is required"
      } else if (!/^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/.test(website)) {
        newErrors.website = "Please enter a valid URL"
      }
    }
    if (!email) {
      newErrors.email = "Email is required"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Please enter a valid email"
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (validateForm()) {
      setIsLoading(true) // Set loading to true

      const url = `${process.env.NEXT_PUBLIC_DASHBOARD_API}/crm/client/login`
      try {
        
        const response = await axios.post(url, { email })

        if (response?.data?.success) {
          if (activeTab === "register") {
            localStorage.setItem("website", website)
            localStorage.setItem("projectName", projectName)
          }
          localStorage.setItem("emailId", response.data.emailId)
          router.push("/otp")
        } else {
          console.log("Something went wrong with the request")
          setErrors({ ...errors, submit: "Login failed. Please try again." })
        }
      } catch (error) {
        console.error("Error during submission:", error)
        setErrors({ ...errors, submit: "An error occurred. Please try again." })
      } finally {
        setIsLoading(false) // Set loading to false
      }
    }
  }

  if (!stytchToken && isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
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
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="register">Register</TabsTrigger>
              <TabsTrigger value="login">Login</TabsTrigger>
            </TabsList>
            <TabsContent value="register">
              <form onSubmit={handleSubmit}>
                <div className="grid w-full items-center gap-4">
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="projectName">Name of your project</Label>
                    <Input id="projectName" value={projectName} onChange={(e) => setProjectName(e.target.value)} />
                    {errors.projectName && <span className="text-red-500 text-sm">{errors.projectName}</span>}
                  </div>
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="website">Website</Label>
                    <Input id="website" value={website} onChange={(e) => setWebsite(e.target.value)} />
                    {errors.website && <span className="text-red-500 text-sm">{errors.website}</span>}
                  </div>
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="email">Business Email</Label>
                    <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value.trim())} />
                    {errors.email && <span className="text-red-500 text-sm">{errors.email}</span>}
                  </div>
                </div>
              </form>
            </TabsContent>
            <TabsContent value="login">
              <form onSubmit={handleSubmit}>
                <div className="grid w-full items-center gap-4">
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="loginEmail">Business Email</Label>
                    <Input id="loginEmail" type="email" value={email} onChange={(e) => setEmail(e.target.value.trim())} />
                    {errors.email && <span className="text-red-500 text-sm">{errors.email}</span>}
                  </div>
                </div>
              </form>
            </TabsContent>
          </Tabs>
          {errors.submit && <div className="mt-4 text-red-500 text-sm">{errors.submit}</div>}
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button type="submit" onClick={handleSubmit} disabled={isLoading}>
            {" "}
            {/* Updated button */}
            {isLoading ? "Processing..." : activeTab === "register" ? "Register" : "Login"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}

