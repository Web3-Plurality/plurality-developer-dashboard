"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import axios from "axios"
import { Button } from "@/components/ui/button"
import { PlusCircle, Loader2 } from "lucide-react"
import AppCard from "@/components/AppCard"
import { useAppStore } from "../store/useAppStore"
import { selectProfileType } from "@/lib/orbis-utils"



interface ClientApp {
  logo: string | null
  profileName: string
  profileDescription: string
  domains: string[],
  id: string,
  clientSecret: string,
  streamId: string
}

export default function DashboardPage() {
  const router = useRouter()
  const [clientApps, setClientApps] = useState<ClientApp[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [projectName, setProjectName] = useState("");
  const [projectWebsite, setProjectWebsite] = useState("");
  // Access and update the store
  const { app, setApp } = useAppStore();


  const getClientApps = async () => {
    const url = `${process.env.NEXT_PUBLIC_DASHBOARD_API}/crm/client`
    const clientId = localStorage.getItem("clientId")
    const stytchToken = localStorage.getItem("stytchToken");

    if (!clientId) {
      setError("Client ID not found. Please log in again.")
      setIsLoading(false)
      localStorage.clear();
      router.push("/")

      return
    }

    try {
      const response = await axios.get(`${url}/`, {
        headers: {
          Authorization: `Bearer ${stytchToken}`
        }
      })
      // console.log("Response=> ", response)
      if (response.data.client && Array.isArray(response.data.client.apps)) {
        setProjectName(response.data.client.projectName)
        setProjectWebsite(response.data.client.projectWebsite)
        const newApp = response.data.client.apps;

        const updatedApps = await Promise.all(newApp.map(async (app:any) => {
          try {
          const { streamId } = app;

          // Fetch stream data using selectProfileType
          const stream_data = await selectProfileType(streamId);
          
           // If the rows array is empty, we can set default values
          const { profile_name = '', description = '' } = stream_data.rows[0] || {};

            return {
              ...app,  // Retain the existing app properties
              profileName: profile_name,  // Add the profiles information
              profileDescription: description,  // Add the profiles information
            };
          } catch (error) {
            console.error(`Error processing app with streamId ${app.streamId}:`, error);
            return app; // If an error occurs, return the original app object
          }

          })
        );
        // console.log("UPDATED APPS => ",updatedApps);
        
        // const stream_data=await selectProfileType("kjzl6kcym7w8y6hhihqpmq4ul15xjxpwgxgu3zgr02fce448rtqn1tmsyea3110")
        // console.log("Stream Data=> ", stream_data)
        // setClientApps(response.data.client.apps)

        setClientApps(updatedApps);
      } else {
        setError("Unexpected data format received from server")
      }
    } catch (err) {
      setError("You are not authorize please login again")
      console.error("Error fetching client apps:", err)
      localStorage.clear();
      router.push("/")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    getClientApps()
  }, []) //Fixed useEffect dependency issue


  const logout = () => {
    localStorage.clear();
    router.push("/")
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (error) {
    return <div className="flex justify-center items-center h-screen text-red-500">{error}</div>
  }

  return (
    <div className="container mx-auto p-4">

      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center space-x-4">
          <img src="/logo.png" alt="Logo" className="h-20 w-auto" />
          <h1 className="text-3xl font-bold">Developer Dashboard</h1>
        </div>
        <div className="flex space-x-4">
          <Button onClick={() => router.push("/clientapp")} className="rounded-full flex items-center">
            <PlusCircle className="mr-2 h-4 w-4" /> Add App
          </Button>
          <Button onClick={() => logout()} className="rounded-full flex items-center">
            Logout
          </Button>
        </div>
      </div>

      <div className="bg-white shadow-md rounded-lg p-5 border border-gray-200 gap-6 mb-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h2 className="text-sm text-gray-500">Project Name</h2>
            <p className="text-lg font-semibold">{projectName}</p>
          </div>

          <div>
            <h2 className="text-sm text-gray-500">Website</h2>
            <p className="text-lg font-semibold">{projectWebsite}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {clientApps.map((app) => (
          <AppCard key={app.id} app={app} onEdit={() => {
            setApp({
              logo: app?.logo,
              profileName: app?.profileName,
              profileDescription: app?.profileDescription,
              domains: app?.domains,
              clientAppId: app?.id,
              streamId: app?.streamId              
            })
            router.push(`/clientapp?id=${app.id}`)
          }} />
        ))}
      </div>
    </div>

  )
}

