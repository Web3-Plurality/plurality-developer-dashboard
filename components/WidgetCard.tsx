"use client"

import { useEffect, useRef, useState } from "react"
import { ChevronDown, ChevronUp, ArrowRight, Upload, X, Plus, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import axios from "axios"
import { toTitleCase } from "@/lib/utils"
import { SimpleQuestion } from "./simpleQuestion"
import { MultiChoiceQuestion } from "./multiChoiceQuestion"
import { TagSelectionQuestion } from "./tagSelectionQuestion"
import type { Option, Tag } from "./interfaces"
import { PlatformConnection } from "./platformConnection"
import { selectProfileType } from "@/lib/orbis-utils"
import { convertToBase64 } from "@/lib/utils"
import { useSearchParams } from "next/navigation"
import { useAppStore } from "@/app/store/useAppStore"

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

type UniversalProfile = {
  name: string
  streamId: string
}

type QuestionType = "SIMPLE_QUESTION" | "MULTICHOICE_QUESTION" | "CATEGORY_QUESTION"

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

export default function WidgetCard({
  customizationData,
  setCustomizationData,
  expandedSection,
  setExpandedSection,
  selectedProfileType,
  setSelectedProfileType,
  profileName,
  setProfileName,
  profileDescription,
  setProfileDescription,
  urls,
  setUrls,
  handleFinishSetup: handleFinishSetupProp,
  enableOnboarding,
  setEnableOnboarding,
  questions,
  setQuestions,
  appName,
  setAppName,
  currentQuestionIndex,
  setCurrentQuestionIndex,
  showRoulette,
  setShowRoulette,
}) {
  const [uploadedFile, setUploadedFile] = useState({ light: null, dark: null })
  const fileInputRef = useRef({})
  const [currentUrl, setCurrentUrl] = useState("")
  const [questionType, setQuestionType] = useState("")
  const [profileTypes, setProfileTypes] = useState<ProfileType[]>([])
  const [disable, setDisable] = useState(false)
  const [customPlatformsDisable, setCustomPlatformsDisable] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isReturningUser, setIsReturningUser] = useState(false)
  const [isWidget, setIsWidget] = useState<boolean>(false)
  const [hasUploadedImage, setHasUploadedImage] = useState<boolean>(false)

  const { app, setApp } = useAppStore() // use for edit flow
  const searchParams = useSearchParams()
  const id = searchParams.get("id")

  useEffect(() => {
    const config = window?.localStorage.getItem("widgetConfig")
    if (config) {
      setIsWidget(true)
    }
  }, [])

  const handleAddQuestion = (type: QuestionType) => {
    if (questions.length == 3) return
    const id = Date.now()
    let newQuestion: Question

    if (type === "SIMPLE_QUESTION") {
      newQuestion = { id, type, mainQuestion: "", supportingText: "" }
    } else if (type === "MULTICHOICE_QUESTION") {
      newQuestion = {
        id,
        type,
        choiceOptions: [
          { id: 1, text: "Option 1" },
          { id: 2, text: "Option 2" },
          { id: 3, text: "Option 3" },
        ],
      }
    } else {
      // CATEGORY_QUESTION with proper structure
      newQuestion = {
        id,
        type: "CATEGORY_QUESTION",
        mainQuestion: "Pick topics that interest you",
        supportingText: "",
        categories: [
          {
            id: Date.now() + 1,
            name: "Category 1",
            tags: [
              { id: Date.now() + 2, text: "Tag 1" },
              { id: Date.now() + 3, text: "Tag 2" },
            ],
          },
        ],
      }
    }

    setQuestions((prev) => [...prev, newQuestion])
    setCurrentQuestionIndex((prev) => {
      if (questions.length === 0) {
        return 1
      } else {
        return Math.min(questions.length, prev + 1)
      }
    })
  }

  const updateQuestion = (id: number, updatedFields: Partial<Question>) => {
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, ...updatedFields } : q)))
  }

  const updateChoiceOption = (questionId: number, optionId: number, text: string) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id === questionId && q.type === "MULTICHOICE_QUESTION") {
          return {
            ...q,
            choiceOptions: q.choiceOptions.map((o) => (o.id === optionId ? { ...o, text } : o)),
          }
        }
        return q
      }),
    )
  }

  const addChoiceOption = (questionId: number) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id === questionId && q.type === "MULTICHOICE_QUESTION") {
          return {
            ...q,
            choiceOptions: [...q.choiceOptions, { id: Date.now(), text: `Option ${q.choiceOptions.length + 1}` }],
          }
        }
        return q
      }),
    )
  }

  const removeChoiceOption = (questionId: number, optionId: number) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id === questionId && q.type === "MULTICHOICE_QUESTION") {
          return {
            ...q,
            choiceOptions: q.choiceOptions.filter((o) => o.id !== optionId),
          }
        }
        return q
      }),
    )
  }

  // In your WidgetCard component

  // Add a new category with default tags
  const addCategory = (questionId: number) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id === questionId && q.type === "CATEGORY_QUESTION") {
          // ✅ Check if category limit is reached
          if (q.categories.length >= 3) return q

          const newId = Date.now()
          return {
            ...q,
            categories: [
              ...q.categories,
              {
                id: newId,
                name: `Category ${q.categories.length + 1}`,
                tags: [
                  { id: newId + 1, text: "Tag 1" },
                  { id: newId + 2, text: "Tag 2" },
                ],
              },
            ],
          }
        }
        return q
      }),
    )
  }

  // Update a category name
  const updateCategoryName = (questionId: number, categoryId: number, newName: string) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id === questionId && q.type === "CATEGORY_QUESTION") {
          return {
            ...q,
            categories: q.categories.map((cat) => (cat.id === categoryId ? { ...cat, name: newName } : cat)),
          }
        }
        return q
      }),
    )
  }

  // Add a tag to a specific category
  const addTag = (questionId: number, categoryId: number) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id === questionId && q.type === "CATEGORY_QUESTION") {
          return {
            ...q,
            categories: q.categories.map((cat) => {
              if (cat.id === categoryId) {
                // Prevent adding more than 8 tags
                if (cat.tags.length >= 8) return cat

                return {
                  ...cat,
                  tags: [
                    ...cat.tags,
                    {
                      id: Date.now(),
                      text: `Tag ${cat.tags.length + 1}`,
                    },
                  ],
                }
              }
              return cat
            }),
          }
        }
        return q
      }),
    )
  }

  // Update a tag's text
  const updateTag = (questionId: number, categoryId: number, tagId: number, text: string) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id === questionId && q.type === "CATEGORY_QUESTION") {
          return {
            ...q,
            categories: q.categories.map((cat) =>
              cat.id === categoryId
                ? {
                    ...cat,
                    tags: cat.tags.map((tag) => (tag.id === tagId ? { ...tag, text } : tag)),
                  }
                : cat,
            ),
          }
        }
        return q
      }),
    )
  }

  // Remove a tag from a category
  const removeTag = (questionId: number, categoryId: number, tagId: number) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id === questionId && q.type === "CATEGORY_QUESTION") {
          return {
            ...q,
            categories: q.categories.map((cat) =>
              cat.id === categoryId
                ? {
                    ...cat,
                    tags: cat.tags.filter((tag) => tag.id !== tagId),
                  }
                : cat,
            ),
          }
        }
        return q
      }),
    )
  }

  // Remove a category (and all its tags)
  const removeCategory = (questionId: number, categoryId: number) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id === questionId && q.type === "CATEGORY_QUESTION") {
          const filteredCategories = q.categories.filter((cat) => cat.id !== categoryId)
          return {
            ...q,
            categories:
              filteredCategories.length > 0
                ? filteredCategories
                : [
                    {
                      id: Date.now(),
                      name: "New Category",
                      tags: [
                        { id: Date.now() + 1, text: "Tag 1" },
                        { id: Date.now() + 2, text: "Tag 2" },
                      ],
                    },
                  ],
          }
        }
        return q
      }),
    )
  }

  function removeQuestion(questionId: number) {
    setQuestions((prev) => prev.filter((q) => q.id !== questionId))
  }

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (e, mode) => {
    const file = e.target.files[0]
    if (file) {
      // Convert file to base64
      const base64String = await convertToBase64(file)
      setUploadedFile((prev) => ({ ...prev, [mode]: file }))
      setCustomizationData((prev) => ({
        ...prev,
        general: {
          ...prev.general,
          icon: {
            ...prev.general.icon,
            [mode]: base64String,
          },
        },
      }))
    }
  }

  const handleRemoveFile = (mode) => {
    setUploadedFile((prev) => ({ ...prev, [mode]: null }))
    setHasUploadedImage(false)
    if (fileInputRef.current?.[mode]) {
      fileInputRef.current[mode].value = null

      setCustomizationData((prev) => ({
        ...prev,
        general: {
          ...prev.general,
          icon: {
            ...prev.general.icon,
            [mode]: "",
          },
        },
      }))
    }
  }

  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section)
  }

  const handleAuthOptionChange = (option) => {
    setCustomizationData((prev) => {
      const current = prev.authOptions
      const isCurrentlyEnabled = current[option]

      // Count how many options are currently enabled
      const enabledCount = Object.values(current).filter(Boolean).length

      // Prevent disabling the last enabled option
      if (isCurrentlyEnabled && enabledCount === 1) {
        return prev // Don't allow unchecking the last one
      }

      return {
        ...prev,
        authOptions: {
          ...current,
          [option]: !isCurrentlyEnabled,
        },
      }
    })
  }

  const handleThemeChange = (val) => {
    setCustomizationData((prev) => ({
      ...prev,
      general: {
        ...prev.general,
        theme: val,
      },
    }))
  }

  const addUrl = () => {
    const trimmedUrl = currentUrl.trim()
    if (trimmedUrl && !urls.includes(trimmedUrl)) {
      const urlPattern = /^(https?:\/\/)(www\.)?[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*(:\d+)?$/

      if (urlPattern.test(trimmedUrl)) {
        setUrls([...urls, trimmedUrl])
        setCurrentUrl("")
      } else {
        alert("Please enter a valid URL (e.g., https://example.com)")
      }
    }
  }

  const removeUrl = (urlToRemove) => {
    setUrls(urls.filter((url) => url !== urlToRemove))
  }

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault()
      if(urls.length < 3) {
        addUrl()
      }
    }
  }

  const handleManualAdd = () => {
    if (!currentUrl.trim()) return
    addUrl()
  }

  useEffect(() => {
    const getUniversalProfiles = async () => {
      setIsLoading(true)
      const response = await axios.get(`${process.env.NEXT_PUBLIC_DASHBOARD_API}/crm/client-app/universal-profile`)
      const universalProfiles = response?.data?.data?.universalProfiles
      if (universalProfiles) {
        const updatedProfiles = await Promise.all(
          universalProfiles.map(async (profile: UniversalProfile) => {
            try {
              const data = await selectProfileType(profile.streamId)

              const profileDetails = {
                profileName: data?.profileTypeData?.profileName,
                profileDescription: data?.profileTypeData?.description,
                id: data?.profileTypeData?.id,
                label: toTitleCase(data?.profileTypeData?.profileName),
                streamId: profile.streamId,
              }
              const platforms = data?.profileTypeData?.platforms
                ? JSON.parse(data.profileTypeData.platforms)?.map((platformObj: any) => platformObj.platform)
                : []
              return { platforms, profileDetails }
            } catch (error) {
              console.error("Error fetching platform data:", error)
              return profile
            }
          }),
        )

        // Then we can set the profiles in state
        const updatedProfilesWithCustom = [
          ...updatedProfiles,
          {
            profileDetails: {
              proifileName: "custom",
              profileDescription: "This is my custom profile",
              id: "custom",
              label: "I want to design my own profile",
            },
          },
        ]

        setProfileTypes(updatedProfilesWithCustom)
        const savedConfig = window?.localStorage.getItem("widgetConfig")
        // Set the first profile as selected if it exists
        if (updatedProfilesWithCustom.length > 0 && !savedConfig) {
          setSelectedProfileType(updatedProfilesWithCustom[0])
        }
        setIsLoading(false)
      }
    }
    getUniversalProfiles()
  }, [])

  useEffect(() => {
    // Reset to first step when questions are added/removed
    if (questions.length > 0 && currentQuestionIndex >= questions.length) {
      setCurrentQuestionIndex(Math.max(0, questions.length - 1))
    }
    if (customizationData?.general?.icon?.light) {
      setHasUploadedImage(true)
    }
  }, [questions.length, currentQuestionIndex])

  const getCustomAppPlatforms = async (appStreamId: string) => {
    const data = await selectProfileType(appStreamId)
    const customPlatforms = data?.profileTypeData?.platforms
      ? JSON.parse(data.profileTypeData.platforms)?.map((platformObj: any) => platformObj.platform)
      : []
    setSelectedProfileType((prev) => ({
      ...prev,
      platforms: customPlatforms,
    }))
  }

  useEffect(() => {
    if (!id) return
    if (app) {
      const appStreamId = app?.streamId
      const matchedProfile = profileTypes?.find((profile) => profile?.profileDetails?.streamId === appStreamId)

      if (matchedProfile) {
        setDisable(true)
        setSelectedProfileType(matchedProfile)
      } else {
        const customProfile = profileTypes?.find((profile) => profile?.profileDetails?.id === "custom")
        getCustomAppPlatforms(appStreamId)
        setSelectedProfileType(customProfile)
        setDisable(false) // Enable only "custom"
      }

      if (app.logos?.dark || app.logos?.light) {
        setHasUploadedImage(true)
      }
    }
  }, [id, profileTypes, app])

  const sections = [
    {
      id: "customize",
      title: "Customize",
      description: "Customize the look and feel of your embedded widget to match your app needs",
      content: (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-2">
                <div className="flex flex-col gap-4">
                  {/* Light Mode Icon */}
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium min-w-16">App Icon</span>

                    <input
                      type="file"
                      ref={(el) => (fileInputRef.current = { ...fileInputRef.current, light: el })}
                      onChange={(e) => handleFileChange(e, "light")}
                      className="hidden"
                      accept="image/*"
                    />

                    {(uploadedFile?.light || hasUploadedImage) ? (
                      <div className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-md text-xs text-gray-700">
                        <span className="truncate max-w-[120px]">{uploadedFile?.light?.name || "image"} </span>
                        <button onClick={() => handleRemoveFile("light")}>
                          <X className="w-4 h-4 text-red-500 hover:text-red-700" />
                        </button>
                      </div>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-xs h-8 px-3 border-gray-300 flex items-center gap-1"
                        onClick={() => fileInputRef.current?.light?.click()}
                      >
                        <Upload className="h-3 w-3" />
                        Upload file
                      </Button>
                    )}
                  </div>

                  {/* Dark Mode Icon */}
                  {/* <div className="flex items-center gap-2">
                    <span className="text-sm font-medium min-w-16">Dark Icon</span>

                    <input
                      type="file"
                      ref={(el) => (fileInputRef.current = { ...fileInputRef.current, dark: el })}
                      onChange={(e) => handleFileChange(e, "dark")}
                      className="hidden"
                      accept="image/*"
                    />

                    {uploadedFile?.dark ? (
                      <div className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-md text-xs text-gray-700">
                        <span className="truncate max-w-[120px]">{uploadedFile.dark.name}</span>
                        <button onClick={() => handleRemoveFile("dark")}>
                          <X className="w-4 h-4 text-red-500 hover:text-red-700" />
                        </button>
                      </div>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-xs h-8 px-3 border-gray-300 flex items-center gap-1"
                        onClick={() => fileInputRef.current?.dark?.click()}
                      >
                        <Upload className="h-3 w-3" />
                        Upload file
                      </Button>
                    )}
                  </div> */}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Theme</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleThemeChange("light")}
                    className={`w-8 h-8 rounded-full bg-teal-300 flex items-center justify-center ${customizationData.general.theme === "light" ? "ring-2 ring-offset-2 ring-gray-400" : ""}`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-white"
                    >
                      <circle cx="12" cy="12" r="4"></circle>
                      <path d="M12 2v2"></path>
                      <path d="M12 20v2"></path>
                      <path d="m4.93 4.93 1.41 1.41"></path>
                      <path d="m17.66 17.66 1.41 1.41"></path>
                      <path d="M2 12h2"></path>
                      <path d="M20 12h2"></path>
                      <path d="m6.34 17.66-1.41 1.41"></path>
                      <path d="m19.07 4.93-1.41 1.41"></path>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-4">
            <h3 className="text-sm font-medium mb-3">Authentication</h3>
            <p className="text-xs text-gray-600 mb-3">
              Provide your users the login option they are most comfortable with
            </p>
            <div className="grid grid-cols-3 gap-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="email"
                  checked={customizationData.authOptions.email}
                  onCheckedChange={() => handleAuthOptionChange("email")}
                />
                <label
                  htmlFor="email"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Email
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="gmail"
                  checked={customizationData.authOptions.gmail}
                  onCheckedChange={() => handleAuthOptionChange("gmail")}
                />
                <label
                  htmlFor="gmail"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Gmail
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="metamask"
                  checked={customizationData.authOptions.metamask}
                  onCheckedChange={() => handleAuthOptionChange("metamask")}
                />
                <label
                  htmlFor="metamask"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  MetaMask
                </label>
              </div>
            </div>
            <div
              className="flex items-center gap-3 mt-7 mb-2 p-1 border rounded-md"
              style={{ backgroundColor: "rgba(0, 206, 186, 0.15)" }}
            >
              <img src="/light-icon.png" alt="authentication-tips" className="w-4 h-4 shrink-0" />
              <span className="text-xs text-gray-700">
                Pro tip: If your users are non-technical, stick to just Email/Gmail
              </span>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "profileConfig",
      title: "Profile Configuration",
      description: (
        <span>
          Unlock personalized experiences, gated access, cross-device storage & much more.
          <a href="https://docs.plurality.network/the-core-protocol/structure-of-a-smart-profile" className="text-teal-500 hover:underline ml-1 underline">
            Learn more
          </a>
        </span>
      ),
      content: isLoading ? (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-6 w-6 text-gray-400 animate-spin" />
        </div>
      ) : (
        <div className="space-y-5">
          <div>
            <h3 className="text-sm font-medium mb-3">Select or create profile</h3>
            <div className="bg-teal-50 p-3 rounded-md mb-4 text-xs">
              We offer some pre-built universal profiles. Use these to get access to rich user context and also reduce
              steps for your users
            </div>
      
            <div className="flex flex-wrap gap-2 mb-6">
              {profileTypes.map((type) => {
                const isSelected = selectedProfileType?.profileDetails?.id === type.profileDetails?.id
      
                return (
                  <Button
                    key={type.profileDetails?.id}
                    disabled={id ? disable || (!disable && type.profileDetails.id !== "custom") : false}
                    variant={isSelected ? "default" : "outline"}
                    className={`
                      ${isSelected ? "bg-teal-500 hover:bg-teal-600 text-white" : "bg-white text-gray-700 hover:bg-gray-50"} 
                    `}
                    onClick={() => setSelectedProfileType(type)}
                  >
                    {type.profileDetails?.label}
                  </Button>
                )
              })}
            </div>
          </div>
      
          {selectedProfileType?.profileDetails?.id === "custom" && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4 items-center">
                <label htmlFor="profileName" className="text-sm font-medium">
                  Profile Name
                </label>
                <div className="col-span-2">
                  <Input
                    id="profileName"
                    placeholder="Enter Name"
                    value={profileName}
                    onChange={(e) => {
                      const newValue = e.target.value
                      if(newValue.length <= 25){
                        setProfileName(newValue)
                      }
                    }}
                  />
                </div>
              </div>
      
              <div className="grid grid-cols-3 gap-4 items-center">
                <label htmlFor="profileDescription" className="text-sm font-medium">
                  Description
                </label>
                <div className="col-span-2">
                  <Input
                    id="profileDescription"
                    placeholder="Enter Description"
                    value={profileDescription}
                    onChange={(e) => {
                      const newValue = e.target.value
                      if(newValue.length <= 60){
                        setProfileDescription(newValue)
                      }
                    }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )
      
    },

    {
      id: "userOnboarding",
      title: "Onboarding Questions",
      description: "Get user data during onboarding to enhance their experience on your app",
      content: (
        <div className="space-y-5">
          <div className="flex items-center justify-between bg-gray-100 p-3 rounded-md">
            <span className="text-sm font-medium">Enable custom onboarding flows</span>
            <Switch checked={enableOnboarding} onCheckedChange={() => {
              setEnableOnboarding((prev) => !prev)
              if (enableOnboarding) {
                setQuestions([])
                setCurrentQuestionIndex(0)
              }
            }} />
          </div>

          {enableOnboarding && (
            <>
              <div className="flex items-center justify-between">
                <div className="w-full">
                  <Select value={questionType} onValueChange={setQuestionType}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Question Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SIMPLE_QUESTION">Simple Question</SelectItem>
                      <SelectItem value="MULTICHOICE_QUESTION">Multiple Choice (Single Answer) </SelectItem>
                      <SelectItem value="CATEGORY_QUESTION">Multiple Choice (Multiple Answers)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {questionType && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="ml-2 rounded-full bg-gray-100"
                    onClick={() => handleAddQuestion(questionType as QuestionType)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                )}
              </div>

              <div className="space-y-4">
                {questions.length > 0 ? (
                  <div className="border rounded-md overflow-hidden">
                    {/* Stepper Header */}
                    <div className="flex border-b bg-gray-50">
                      {questions.map((question, index) => (
                        <button
                          key={`step-${question.id}`}
                          className={`flex-1 py-2 text-sm font-medium border-b-2 ${index === currentQuestionIndex
                            ? "border-teal-500 text-teal-600"
                            : "border-transparent text-gray-500 hover:text-gray-700"
                            }`}
                          onClick={() => setCurrentQuestionIndex(index)}
                        >
                          Question {index + 1}
                        </button>
                      ))}
                    </div>

                    {/* Current Question */}
                    <div className="p-4 relative">
                      <div className="absolute top-2 right-2 z-10">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 rounded-full bg-red-100 hover:bg-red-100"
                          onClick={() => removeQuestion(questions[currentQuestionIndex].id)}
                        >
                          <X className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>

                      {questions[currentQuestionIndex]?.type === "SIMPLE_QUESTION" ? (
                        <SimpleQuestion
                          key={questions[currentQuestionIndex].id}
                          mainQuestion={questions[currentQuestionIndex].mainQuestion}
                          supportingText={questions[currentQuestionIndex].supportingText}
                          setMainQuestion={(val) =>
                            updateQuestion(questions[currentQuestionIndex].id, { mainQuestion: val })
                          }
                          setSupportingText={(val) =>
                            updateQuestion(questions[currentQuestionIndex].id, { supportingText: val })
                          }
                        />
                      ) : questions[currentQuestionIndex]?.type === "MULTICHOICE_QUESTION" ? (
                        <MultiChoiceQuestion
                          key={questions[currentQuestionIndex].id}
                          choiceOptions={questions[currentQuestionIndex].choiceOptions}
                          updateOption={(id, text) => updateChoiceOption(questions[currentQuestionIndex].id, id, text)}
                          addOption={() => addChoiceOption(questions[currentQuestionIndex].id)}
                          removeOption={(id) => removeChoiceOption(questions[currentQuestionIndex].id, id)}
                          mainQuestion={questions[currentQuestionIndex].mainQuestion}
                          supportingText={questions[currentQuestionIndex].supportingText}
                          setMainQuestion={(val) =>
                            updateQuestion(questions[currentQuestionIndex].id, { mainQuestion: val })
                          }
                          setSupportingText={(val) =>
                            updateQuestion(questions[currentQuestionIndex].id, { supportingText: val })
                          }
                        />
                      ) : questions[currentQuestionIndex]?.type === "CATEGORY_QUESTION" ? (
                        <TagSelectionQuestion
                          key={questions[currentQuestionIndex].id}
                          mainQuestion={questions[currentQuestionIndex].mainQuestion}
                          supportingText={questions[currentQuestionIndex].supportingText}
                          setMainQuestion={(val) =>
                            updateQuestion(questions[currentQuestionIndex].id, { mainQuestion: val })
                          }
                          setSupportingText={(val) =>
                            updateQuestion(questions[currentQuestionIndex].id, { supportingText: val })
                          }
                          categories={questions[currentQuestionIndex].categories}
                          addCategory={() => addCategory(questions[currentQuestionIndex].id)}
                          updateCategoryName={(categoryId, newName) =>
                            updateCategoryName(questions[currentQuestionIndex].id, categoryId, newName)
                          }
                          addTag={(categoryId) => addTag(questions[currentQuestionIndex].id, categoryId)}
                          updateTag={(categoryId, tagId, text) =>
                            updateTag(questions[currentQuestionIndex].id, categoryId, tagId, text)
                          }
                          removeTag={(categoryId, tagId) =>
                            removeTag(questions[currentQuestionIndex].id, categoryId, tagId)
                          }
                          removeCategory={(categoryId) =>
                            removeCategory(questions[currentQuestionIndex].id, categoryId)
                          }
                        />
                      ) : null}
                    </div>

                    {/* Stepper Navigation */}
                    <div className="flex justify-between p-3 bg-gray-50 border-t">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
                        disabled={currentQuestionIndex === 0}
                      >
                        Previous
                      </Button>
                      <div className="text-sm text-gray-500">
                        {currentQuestionIndex + 1} of {questions.length}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentQuestionIndex((prev) => Math.min(questions.length - 1, prev + 1))}
                        disabled={currentQuestionIndex === questions.length - 1}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center p-6 border border-dashed rounded-md text-gray-500">
                    No questions added yet. Add your first question above.
                  </div>
                )}
              </div>

              {/* Pro Tip */}
              <div
                className="flex items-center justify-start gap-2 p-2 rounded-md text-sm"
                style={{ backgroundColor: "rgba(0, 206, 186, 0.15)" }}
              >
                <img src="/light-icon.png" alt="" />
                <span className="text-xs mt-[3px]">
                  Pro tip: Less is more. Limit questions to max 3 to reduce friction
                </span>
              </div>
            </>
          )}
        </div>
      ),
    },
    {
      id: "platformConnection",
      title: "Platform Connections",
      description: "Supercharge your app with user data from relevant platforms",
      content: isLoading ? (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-6 w-6 text-gray-400 animate-spin" />
        </div>
      ) : (
        <>
          {!showRoulette && <div className="mb-5">
            <PlatformConnection
              setSelectedProfileType={setSelectedProfileType}
              selectedProfileType={selectedProfileType}
            />
          </div>}
      
          <div className="flex items-center justify-between bg-gray-100 p-3 rounded-md">
            <span className="text-xs font-medium">
              I don’t want user data from platforms in my application
            </span>
            <Switch checked={showRoulette} onCheckedChange={setShowRoulette} />
          </div>
      
          {showRoulette && (
            <p className="text-xs text-amber-600 mt-2">
              Platforms view disabled
            </p>
          )}
        </>
      )
      
    },
    {
      id: "deploymentConfig",
      title: "Deployment Configurations",
      description: "Set up your application URLs",
      content: (
        <div className="space-y-6">
          {/* App Name Input */}
          <div>
            <h3 className="text-sm font-medium mb-1">App Name</h3>
            <Input
              type="text"
              placeholder="Enter your app name"
              value={appName}
              onChange={(e) => {
                const newValue = e.target.value
                if (newValue.length <= 25) {
                  setAppName(newValue)
                }
              }}
            />
          </div>

          {/* App URLs */}
          <div>
            <h3 className="text-sm font-medium mb-1">App URLs</h3>
            <p className="text-xs text-gray-500 mb-3">
              Add the domains/URLs (not full paths) that will host this widget (e.g., <code>https://mywebsite.com</code>
              , <code>https://app.com</code>).
            </p>

            {/* URL Input with Add Button */}
            <div className="flex items-center gap-2 mb-3">
              <Input
                type="url"
                placeholder="Enter URL (e.g., https://example.com)"
                value={currentUrl}
                onChange={(e) => setCurrentUrl(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1"
              />
              <Button onClick={handleManualAdd} disabled={!currentUrl.trim() || urls.length === 3} variant="outline" className="shrink-0">
                Add
              </Button>
            </div>

            {/* Existing URLs List */}
            {urls.length > 0 ? (
              <div className="flex flex-wrap gap-2 mt-3">
                {urls.map((url, index) => (
                  <div key={index} className="flex items-center gap-1 bg-gray-100 px-3 py-1.5 rounded-full text-sm">
                    <span className="truncate max-w-[200px]">{url}</span>
                    <button onClick={() => removeUrl(url)} className="ml-1 text-gray-500 hover:text-red-500">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-gray-500 italic mt-2">No URLs added yet</div>
            )}

            {urls.length >= 3 && (
              <p className="text-xs text-amber-600 mt-2">
                Maximum of 3 URLs allowed. Remove an existing URL to add a new one.
              </p>
            )}
          </div>
        </div>
      ),
    },
  ]

  const isButtonDisabled = () => {
    if (!customizationData.general.icon.light) return true
    if (!urls.length) return true
    if (!appName || appName == "<app_name_here>") return true

    if (
      selectedProfileType?.profileDetails?.id == "custom" &&
      !showRoulette &&
      (!profileName ||
        profileName == "<profile_name>" ||
        !profileDescription ||
        profileDescription == "Your custom profile description here" ||
        !selectedProfileType?.platforms?.length)
    ) {
      return true
    }

    if (enableOnboarding && questions.length == 0) return true
  }

  const saveConfigForLater = () => {
    const configData = {
      customizationData,
      profileType: selectedProfileType,
      profileName,
      profileDescription,
      urls,
      appName,
      enableOnboarding,
      questions,
      currentQuestionIndex,
      showRoulette,
      savedAt: new Date().getTime(), // Add timestamp
    }

    window?.localStorage.setItem("widgetConfig", JSON.stringify(configData))
    alert("Configuration saved successfully! Your progress will be restored when you return.")
  }

  const resetConfig = () => {
    window?.localStorage.removeItem("widgetConfig")
    // Reset to default values
    setCustomizationData({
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
    setSelectedProfileType(profileTypes[0])
    setProfileName("<profile_name>")
    setProfileDescription("Your custom profile description here")
    setUrls([])
    setAppName("<app_name_here>")
    setEnableOnboarding(false)
    setQuestions([])
    setShowRoulette(false)
    setCurrentQuestionIndex(0)
    setIsReturningUser(false)
    setIsWidget(false)
  }

  useEffect(() => {
    // Don't load saved config if we're in edit mode (id exists)
    if (!id) {
      const savedConfig = window?.localStorage.getItem("widgetConfig")
      if (savedConfig) {
        const parsedConfig = JSON.parse(savedConfig)

        // Check if this is a returning user (page was previously closed)
        // We consider a user returning if they saved the config more than 5 seconds ago
        const savedAt = parsedConfig.savedAt || 0
        const now = new Date().getTime()
        const isReturning = now - savedAt > 5000 // 5 seconds threshold

        setIsReturningUser(isReturning)

        // Load the saved configuration
        setCustomizationData(parsedConfig.customizationData || customizationData)
        setSelectedProfileType(parsedConfig.profileType || selectedProfileType)
        setProfileName(parsedConfig.profileName || profileName)
        setProfileDescription(parsedConfig.profileDescription || profileDescription)
        setUrls(parsedConfig.urls || urls)
        setAppName(parsedConfig.appName || appName)
        setEnableOnboarding(parsedConfig.enableOnboarding || enableOnboarding)
        setQuestions(parsedConfig.questions || questions)
        setCurrentQuestionIndex(parsedConfig.currentQuestionIndex || currentQuestionIndex)
      }
    }
  }, [id])

  // Add a new function to check if any data has been modified from default values
  const hasUserEnteredData = () => {
    // Check if any customization data has been modified
    if (customizationData.general.icon.light || customizationData.general.icon.dark) return true
    if (customizationData.authOptions.email !== false) return true

    // Check if profile data has been modified
    if (profileName !== "<profile_name>" && profileName !== "") return true
    if (profileDescription !== "Your custom profile description here" && profileDescription !== "") return true

    // Check if deployment data has been modified
    if (urls.length > 0) return true
    if (appName !== "<app_name_here>" && appName !== "") return true

    // Check if onboarding data has been modified
    if (enableOnboarding) return true
    if (questions.length > 0) return true

    // No data has been modified
    return false
  }

  return (
    <div className="h-[800px] min-w-[500px] max-w-md bg-white rounded-xl flex flex-col shadow-lg border border-gray-100 overflow-hidden">
      {isWidget && isReturningUser && (
        <div className="bg-blue-50 p-2 flex justify-between items-center">
          <span className="text-xs text-blue-700">Configuration loaded from saved data</span>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs text-blue-700 hover:bg-blue-100"
            onClick={resetConfig}
          >
            Reset
          </Button>
        </div>
      )}
      <div className="p-6 flex flex-col flex-1 overflow-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
        <div>
          <h2 className="text-xl font-semibold mb-1">Welcome to our Demo!</h2>
          <p className="text-sm text-gray-600 mb-6">
            Play around, find out what works best for your application, and then click next to generate your customized
            widget
          </p>
          {sections.map((section) => (
            <div key={section.id} className="mb-4 border-b border-gray-200 last:border-b-0 pb-4 last:pb-0">
              <button
                onClick={() => toggleSection(section.id)}
                className="w-full flex items-center justify-between py-2"
              >
                <span className="font-medium text-left">{section.title}</span>
                {expandedSection === section.id ? (
                  <ChevronUp className="h-5 w-5 text-gray-500" />
                ) : (
                  <ChevronDown className="h-5 w-5 text-gray-500" />
                )}
              </button>
              {expandedSection === section.id && (
                <div className="mt-2">
                  {section.description && <div className="text-xs text-gray-600 mb-4">{section.description}</div>}
                  {section.content ? (
                    section.content
                  ) : (
                    <p className="text-sm text-gray-600">
                      Configuration options for {section.title.toLowerCase()} will appear here.
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer always at the bottom */}
        <div className="mt-auto pt-10 flex justify-end gap-2">
          {!id && <Button
            variant="outline"
            className="text-gray-700 border-gray-300 hover:bg-gray-100"
            onClick={saveConfigForLater}
            disabled={!hasUserEnteredData()}
          >
            Save config for later
          </Button>}
          <Button
            className="bg-emerald-500 hover:bg-emerald-600 text-white flex items-center gap-1"
            onClick={handleFinishSetupProp}
            disabled={isButtonDisabled()}
          >
            {id ? 'Update Config' : 'Finish Setup'} <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
