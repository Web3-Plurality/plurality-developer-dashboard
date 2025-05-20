"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import axios from "axios"
import { Loader2 } from "lucide-react"
import ClientInterface from "@/components/clientInterface"
import WidgetCard from "@/components/WidgetCard"
import { useAppStore } from "./store/useAppStore"
import { useProjects } from "@/contexts/ProjectContext"
import { useAuth } from "@/contexts/AuthContext"

interface ClientApp {
  logo: string | null
  profileName: string
  profileDescription: string
  domains: string[]
  id: string
  clientSecret: string
  streamId: string
}

type ProfileType = {
  platforms?: any[]
  profileDetails: {
    id: string
    label: string
    streamId?: string
    profileName: string
    profileDescription: string
  }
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
  const [expandedSection, setExpandedSection] = useState("customize")
  const [showRoulette, setShowRoulette] = useState(false)
  const { app } = useAppStore() // use for edit flow
  const { addProject, project } = useProjects() // use for secrt flow

  const { routeToDashboard } = useAuth()

  // 1.  CUSTOMIZATION DATA
  const [customizationData, setCustomizationData] = useState({
    general: {
      theme: "light",
      icon: {
        light: "",
        dark: "",
      },
    },
    authOptions: {
      email: true,
      gmail: true,
      metamask: true,
    },
  })

  // 2. PROFILE CONFIGURATION DATA
  const [selectedProfileType, setSelectedProfileType] = useState<ProfileType | null>(null)
  const [profileName, setProfileName] = useState("<profile_name>")
  const [profileDescription, setProfileDescription] = useState("<Your_custom_profile_description_here>")

  // 3. DEPLOYMENT CONFIGURATIONS DATA
  const [urls, setUrls] = useState([])
  const [appName, setAppName] = useState("<app_name_here>")

  // 4. ONBOARDING CONFIGURATIONS DATA
  const [enableOnboarding, setEnableOnboarding] = useState(false)
  const [questions, setQuestions] = useState<Question[]>([])

  const searchParams = useSearchParams()
  const id = searchParams.get("id")

  // finish setup (API bhejna hai)
  const handleFinishSetup = async () => {
    try {
      setIsLoading(true)

      // Clear saved config when setup is finished
      localStorage.removeItem("widgetConfig")
      localStorage.removeItem("auth")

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
      }

      const baseData = {
        profileName,
        profileDescription,
        logos: {
          light: customizationData.general.icon.light,
          dark: customizationData.general.icon.dark,
        },
        authOptions: customizationData.authOptions,
        showRoulette: !showRoulette,
        clientId: localStorage.getItem("clientId"),
        domains: urls,
        appName,
        onboardingConfig,
        platformNeeded: selectedProfileType?.profileDetails?.id === "custom" ? selectedProfileType.platforms : [],
        streamId: id && selectedProfileType?.profileDetails?.id === "custom"? app?.streamId : selectedProfileType?.profileDetails.streamId,
      }

      const dataForStorage = id ? { ...baseData, id } : baseData

      const token = localStorage.getItem("stytchToken")

      if (!token) {
        localStorage.setItem("configData", JSON.stringify(dataForStorage))
        router.push("/auth")
        return
      }

      let response;

      if (!id) {
        response = await axios.post(`${process.env.NEXT_PUBLIC_DASHBOARD_API}/crm/client-app`, baseData, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          validateStatus: () => true,
        })
      } else {
        response = await axios.put(`${process.env.NEXT_PUBLIC_DASHBOARD_API}/crm/client-app/${id}`, baseData, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          validateStatus: () => true,
        })
      }

      if (response.status === 200) {
        addProject({
          clientAppId: response.data.data.clientAppId,
          clientAppSecret: response.data.data.clientAppSecret,
        })
        router.push("/dashboard")
      } else if (response.status === 401) {
        localStorage.clear()
        localStorage.setItem("configData", JSON.stringify(dataForStorage))
        if(id){
          localStorage.setItem("editMode", 'true')
        }
        router.push("/auth")
      } else {
        alert("Failed to create client app.")
      }
    } catch (error) {
      console.error("Error creating client app:", error)
      alert("An error occurred. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    const storedToken = localStorage.getItem("stytchToken")
    if(storedToken){
      routeToDashboard()
    }
  }, [])

  useEffect(() => {
    // Check if there's a saved config in localStorage
    const savedConfig = localStorage.getItem("widgetConfig")

    // Only load saved config if we're not in edit mode and there's no app data
    if (!id && !app && savedConfig) {
      const parsedConfig = JSON.parse(savedConfig)

      // Prefill all the form fields with saved data
      setCustomizationData(parsedConfig.customizationData || customizationData)
      setSelectedProfileType(parsedConfig.profileType || selectedProfileType)
      setProfileName(parsedConfig.profileName || profileName)
      setProfileDescription(parsedConfig.profileDescription || profileDescription)
      setUrls(parsedConfig.urls || urls)
      setAppName(parsedConfig.appName || appName)
      setEnableOnboarding(parsedConfig.enableOnboarding || enableOnboarding)
      setQuestions(parsedConfig.questions || questions)
      setCurrentQuestionIndex(parsedConfig.currentQuestionIndex || currentQuestionIndex)
      setShowRoulette(parsedConfig.showRoulette ?? true)
    }
  }, [id, app])

  useEffect(() => {
    if (id) {
      localStorage.setItem("editMode", 'true')
      setCustomizationData({
        general: {
          theme: "light",
          icon: {
            light: app?.logos.light || "",
            dark: app?.logos.dark || "",
          },
        },
        authOptions: {
          email: app?.authentication?.email ?? true,
          gmail: app?.authentication?.gmail ?? true,
          metamask: app?.authentication.wallet ?? true,
        },
      });

      setProfileName(app?.profileName || "<profile_name>");
      setProfileDescription(app?.profileDescription || "Your custom profile description here");
      setEnableOnboarding(app?.onboardingConfig?.customOnboarding || false);

      let uniqueId = Date.now();

      const transformedQuestions = (app?.onboardingConfig?.questions || []).map((q) => {
        const base = {
          id: uniqueId++,
          type: q.type,
          mainQuestion: q.question,
          supportingText: q.supportingText,
        };

        if (q.type === "MULTICHOICE_QUESTION") {
          return {
            ...base,
            choiceOptions: (q.options || []).map((opt) => ({
              id: uniqueId++,
              text: opt.text,
            })),
          };
        } else if (q.type === "CATEGORY_QUESTION") {
          return {
            ...base,
            categories: (q.tagGroups || []).map((group) => ({
              id: uniqueId++,
              name: group.category,
              tags: (group.tags || []).map((tag) => ({
                id: uniqueId++,
                text: tag,
              })),
            })),
          };
        }

        // fallback for unknown types (optional)
        return base;
      });

      setQuestions(transformedQuestions);

      setAppName(app?.appName || "<app_name_here>");
      setUrls(Array.isArray(app?.domains) ? app.domains : JSON.parse(app?.domains || "[]"));
      setShowRoulette(!app?.showRoulette);
    }else{
      localStorage.removeItem("editMode")
    }
  }, [id, app]);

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
        showRoulette={showRoulette}
        setShowRoulette={setShowRoulette}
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
        showRoulette={showRoulette}
      />
    </div>
  )
}
