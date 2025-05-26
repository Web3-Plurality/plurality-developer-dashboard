import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useProjects } from "@/contexts/ProjectContext";
import { useState } from "react";
import { IoCopyOutline } from "react-icons/io5";
import { MdModeEdit } from "react-icons/md";
import { Button } from "./ui/button";
import axios from "axios";

interface ClientApp {
  logos: {
    light: string
    dark: string
  },
  profileName: string,
  profileDescription: string,
  domains: string[],
  id: string,
  clientSecret: string,
  streamId: string,
  appName: string,
}


export default function AppCard({ app, onEdit }: { app: ClientApp, onEdit: () => void }) {
  const [copiedStreamId, setCopiedStreamId] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [isLoading, setIsLoading] = useState(false) // Added loading state
  const [copiedClientAppId, setCopiedClientAppId] = useState(false);
  const { addProject, project } = useProjects()


  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    if (field == "stream") {
      setCopiedStreamId(true);
      setTimeout(() => setCopiedStreamId(false), 1500); // Hide message after 1.5s
    }
    else if (field == "secret") {
      setCopiedSecret(true);
      setTimeout(() => setCopiedSecret(false), 1500); // Hide message after 1.5s
    }
    else if (field == "appId") {
      setCopiedClientAppId(true);
      setTimeout(() => setCopiedClientAppId(false), 1500); // Hide message after 1.5s
    }

  };

  const rotateSecret = async (clientAppId: string) => {
    try {
      const url = `${process.env.NEXT_PUBLIC_DASHBOARD_API}/crm/client-app/rotate-secret/${clientAppId}`
      const stytchToken = localStorage.getItem("stytchToken");
      setIsLoading(true);
      const response = await axios.put(url, {}, {
        headers: {
          Authorization: `Bearer ${stytchToken}`
        }
      });

      if (response?.data?.success) {
        addProject({
          clientAppId: clientAppId,
          clientAppSecret: response?.data?.clientAppSecret
        })

      }
      setIsLoading(false);

    } catch (error) {
      console.log(error);
      setIsLoading(false);
    }

  }

  const ShortenId = (id: string, startLength = 6, endLength = 6) => {
    if (id.length <= startLength + endLength) return id;
    return (`${id.slice(0, startLength)}******${id.slice(-endLength)}`);
  };



  return (
    <Card className="flex flex-col min-h-[350px] transition-transform duration-300 ease-in-out transform hover:scale-105 hover:shadow-xl shadow-md rounded-lg border border-gray-200">
      <CardHeader>
        <div className="flex justify-between items-center">
          <div className="flex flex-col">
            <CardTitle className="text-lg font-bold text-gray-800">{app.appName}</CardTitle>
            <span className="text-sm text-gray-500">{app.profileName}</span>
          </div>
          <div className="p-2 border-2  rounded-md shadow-sm shadow-gray-200 cursor-pointer" onClick={onEdit}>
            <MdModeEdit size={20} />
          </div>

        </div>
      </CardHeader>
      <CardContent className="flex flex-col justify-between flex-1">
        <div className="flex-1">
          {/* TOP CONTENT */}
          {app?.logos?.light && (
            <img
              src={app?.logos?.light || "/placeholder.svg"}
              alt={`${app.profileName} logo`}
              className="w-16 h-16 object-cover mb-4 rounded-lg shadow-sm"
            />
          )}

          {/* Stream Id */}
          <p
            onClick={() => copyToClipboard(app.streamId, "stream")}
            className="text-sm text-gray-500 mb-2 flex items-center gap-2 cursor-pointer hover:text-gray-700 transition-colors"
          >
            Stream Id: {ShortenId(app.streamId)}
            <IoCopyOutline className="ml-auto" />
            {copiedStreamId && <span className="text-green-500 text-xs">Copied!</span>}
          </p>

          {/* Client App ID */}
          <p
            onClick={() => copyToClipboard(app.id, "appId")}
            className="text-sm text-gray-500 mb-2 flex items-center gap-2 cursor-pointer hover:text-gray-700 transition-colors"
          >
            Client App Id: {ShortenId(app.id)}
            <IoCopyOutline className="ml-auto" />
            {copiedClientAppId && <span className="text-green-500 text-xs">Copied!</span>}
          </p>

          {/* Client App Secret */}
          <p className="text-sm text-gray-500 mb-2 flex items-center gap-2 cursor-pointer">
            Client App Secret: {project?.clientAppId === app.id ? ShortenId(project.clientAppSecret) : '********************'}
            {project?.clientAppId === app.id && (
              <IoCopyOutline
                className="ml-auto cursor-pointer hover:text-gray-700 transition-colors"
                onClick={() => copyToClipboard(project.clientAppSecret, "secret")}
              />
            )}
            {copiedSecret && <span className="text-green-500 text-xs">Copied!</span>}
          </p>

          {project?.clientAppId === app.id && (
            <p className="text-red-500 text-xs font-semibold">Please copy the secret, it will not be visible next time.</p>
          )}

          {/* App URLs */}
          <div className="mt-3 max-h-24 overflow-y-auto">
            <h4 className="font-semibold">App URLs:</h4>
            <ul className="list-disc list-inside text-sm text-gray-600">
              {JSON.parse(app.domains).map((url, index) => (
                <li key={index} className="hover:text-gray-800 transition-colors">{url}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* ROTATE BUTTON AT THE BOTTOM */}
        <div className="mt-4">
          <Button
            onClick={() => rotateSecret(app.id)}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg transition-all"
          >
            {isLoading ? "Rotating Secret..." : "Rotate Secret"}
          </Button>
        </div>
      </CardContent>


    </Card>
  )
}

