"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import axios from "axios"
import { Loader2 } from "lucide-react"
import { selectProfileType } from "@/lib/orbis-utils"
import ClientInterface from "@/components/clientInterface"
import WidgetCard from "@/components/WidgetCard"
import { useAppStore } from "./store/useAppStore"
import { useProjects } from "@/contexts/ProjectContext"

interface ClientApp {
  logo: string | null
  profileName: string
  profileDescription: string
  domains: string[],
  id: string,
  clientSecret: string,
  streamId: string
}

type ProfileType = {
  id: string;
  label: string;
  streamId?: string;
  platforms?: any[];
}

type SimpleQuestionType = {
  id: number
  type: "SIMPLE_QUESTION"
  mainQuestion: string
  supportingText: string
}

type MultiChoiceQuestionType = {
  id: number
  type: "MULTICHOICE_QUESTION"
  choiceOptions: Option[]
}

type TagSelectionQuestionType = {
  id: number
  type: "CATEGORY_QUESTION"
  mainQuestion: string
  supportingText: string
  categories: { id: number; name: string }[]
  tags: Tag[]
}

type Question = SimpleQuestionType | MultiChoiceQuestionType | TagSelectionQuestionType

export default function DashboardPage() {
  const router = useRouter()
  const [clientApps, setClientApps] = useState<ClientApp[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [projectName, setProjectName] = useState("");
  const [projectWebsite, setProjectWebsite] = useState("");
  const [expandedSection, setExpandedSection] = useState("customize")
  const { app, setApp } = useAppStore(); // use for edit flow
  const { addProject, project } = useProjects() // use for secrt flow

  // 1.  CUSTOMIZATION DATA
  const [customizationData, setCustomizationData] = useState({
    general: {
      theme: "light",
      icon: {
        light: "",
        dark: ""
      }
    },
    authOptions: {
      email: false,
      gmail: true,
      metamask: true
    }
  })

  // 2. PROFILE CONFIGURATION DATA
  const [selectedProfileType, setSelectedProfileType] = useState<ProfileType | null>(null)
  const [profileName, setProfileName] = useState("<profile_name>")
  const [profileDescription, setProfileDescription] = useState("Your custom profile description here")

  // 3. DEPLOYMENT CONFIGURATIONS DATA
  const [urls, setUrls] = useState([])
  const [appName, setAppName] = useState("<app_name_here>")

  // 4. ONBOARDING CONFIGURATIONS DATA
  const [enableOnboarding, setEnableOnboarding] = useState(false)
  const [questions, setQuestions] = useState<Question[]>([])

  // const data={
  //   customizationData,
  //   profile
  // }

  // save for later (local storage)

  // finish setup (API bhejna hai)
  const handleFinishSetup = async () => {
    try {
      setIsLoading(true);
  
      const onboardingConfig = {
        customOnboarding: enableOnboarding,
        questions: questions.map((question) => ({
          type: question.type,
          question: question.mainQuestion,
          supportingText: question.supportingText,
          options:
            question.type === "MULTICHOICE_QUESTION"
              ? question.choiceOptions.map((option) => ({
                  text: option.text,
                }))
              : [],
          tagGroups:
            question.type === "CATEGORY_QUESTION"
              ? question.categories.map((category) => ({
                  category: category.name,
                  tags: category.tags?.map((tag) => tag.text) || [],
                }))
              : [],
        })),
      };
  
      const data = {
        profileName,
        profileDescription,
        isUniversalProfileSelected: selectedProfileType?.id !== "custom",
        universalProfileName: selectedProfileType?.id,
        logos: {
          light: customizationData.general.icon.light,
          dark: customizationData.general.icon.dark,
        },
        authOptions: customizationData.authOptions,
        clientId: localStorage.getItem("clientId"),
        domains: urls,
        appName,
        onboardingConfig,
        platformNeeded:
          selectedProfileType?.id === "custom"
            ? selectedProfileType.platforms
            : [],
      };

      const token = localStorage.getItem("stytchToken");
  
      if (!token) {
        console.log("Here 5");
        localStorage.setItem("configData", JSON.stringify(data));
        router.push("/auth");
        return;
      }
        
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_DASHBOARD_API}/crm/client-app`,
        data,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          validateStatus: () => true,
        }
      );
  
      console.log("Response from API:", response.status);

      if (response.status === 200) {
        addProject({
          clientAppId: response.data.data.clientAppId,
          clientAppSecret: response.data.data.clientAppSecret,
        });
        router.push("/dashboard");
      } else if (response.status === 401) {
        localStorage.removeItem("stytchToken");
        localStorage.setItem("configData", JSON.stringify(data));
        router.push("/auth");
      } else {
        alert("Failed to create client app.");
      }
    } catch (error) {
      console.error("Error creating client app:", error);
      alert("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };
  




// const getClientApps = async () => {
//   const url = `${process.env.NEXT_PUBLIC_DASHBOARD_API}/crm/client`
//   const clientId = localStorage.getItem("clientId")
//   const stytchToken = localStorage.getItem("stytchToken");

//   if (!clientId) {
//     setError("Client ID not found. Please log in again.")
//     setIsLoading(false)
//     localStorage.clear();
//     router.push("/")

//     return
//   }

//   try {
//     const response = await axios.get(`${url}/`, {
//       headers: {
//         Authorization: `Bearer ${stytchToken}`
//       }
//     })
//     // console.log("Response=> ", response)
//     if (response.data.client && Array.isArray(response.data.client.apps)) {
//       setProjectName(response.data.client.projectName)
//       setProjectWebsite(response.data.client.projectWebsite)
//       const newApp = response.data.client.apps;

//       const updatedApps = await Promise.all(newApp.map(async (app: any) => {
//         try {
//           const { streamId } = app;

//           // Fetch stream data using selectProfileType
//           const stream_data = await selectProfileType(streamId);

//           // If the rows array is empty, we can set default values
//           const { profile_name = '', description = '' } = stream_data?.rows[0] || {};

//           return {
//             ...app,  // Retain the existing app properties
//             profileName: profile_name,  // Add the profiles information
//             profileDescription: description,  // Add the profiles information
//           };
//         } catch (error) {
//           console.error(`Error processing app with streamId ${app.streamId}:`, error);
//           return app; // If an error occurs, return the original app object
//         }

//       })
//       );
//       // console.log("UPDATED APPS => ",updatedApps);

//       // const stream_data=await selectProfileType("kjzl6kcym7w8y6hhihqpmq4ul15xjxpwgxgu3zgr02fce448rtqn1tmsyea3110")
//       // console.log("Stream Data=> ", stream_data)
//       // setClientApps(response.data.client.apps)

//       setClientApps(updatedApps);
//     } else {
//       setError("Unexpected data format received from server")
//     }
//   } catch (err) {
//     setError("You are not authorize please login again")
//     console.error("Error fetching client apps:", err)
//     localStorage.clear();
//     router.push("/")
//   } finally {
//     setIsLoading(false)
//   }
// }

// useEffect(() => {
//   getClientApps()
// }, []) //Fixed useEffect dependency issue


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
  <div className="mx-auto flex justify-around items-center mt-4">
    <WidgetCard
      customizationData={customizationData}
      setCustomizationData={setCustomizationData}
      expandedSection={expandedSection}
      setExpandedSection={setExpandedSection}
      selectedProfileType={selectedProfileType}
      setSelectedProfileType={setSelectedProfileType}
      profileName={profileName}
      setProfileName={setProfileName}
      profileDescription={profileDescription}
      setProfileDescription={setProfileDescription}
      urls={urls}
      setUrls={setUrls}
      handleFinishSetup={handleFinishSetup}
      enableOnboarding={enableOnboarding}
      setEnableOnboarding={setEnableOnboarding}
      questions={questions}
      setQuestions={setQuestions}
      appName={appName}
      setAppName={setAppName}
      currentQuestionIndex={currentQuestionIndex}
      setCurrentQuestionIndex={setCurrentQuestionIndex}
    />
    <ClientInterface
      customizationData={customizationData}
      expandedSection={expandedSection}
      selectedProfileType={selectedProfileType}
      profileName={profileName}
      profileDescription={profileDescription}
      questions={questions}
      appName={appName}
      currentQuestionIndex={currentQuestionIndex}
      setCurrentQuestionIndex={setCurrentQuestionIndex}
    />
  </div>

)
}

