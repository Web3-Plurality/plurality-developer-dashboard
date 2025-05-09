"use client"

import { useEffect, useRef, useState } from "react"
import { ChevronDown, ChevronUp, ArrowRight, Upload, X, Plus } from "lucide-react"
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

type ProfileType = {
  id: string
  label: string
  streamId?: string
  platforms?: any[]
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
  handleFinishSetup,
  enableOnboarding,
  setEnableOnboarding,
  questions,
  setQuestions,
  appName,
  setAppName
}) {
  const [uploadedFile, setUploadedFile] = useState({ light: null, dark: null })
  const fileInputRef = useRef({})
  const [currentUrl, setCurrentUrl] = useState("")
  const [questionType, setQuestionType] = useState("")
  const [profileTypes, setProfileTypes] = useState<ProfileType[]>([])

  // const handleAddQuestion = (type: QuestionType) => {
  //   if(questions.length == 3) return
  //   const id = Date.now()
  //   let newQuestion: Question
  //   if (type === "SIMPLE_QUESTION") {
  //     newQuestion = { id, type, mainQuestion: "", supportingText: "" }
  //   } else if (type === "MULTICHOICE_QUESTION") {
  //     newQuestion = {
  //       id,
  //       type,
  //       choiceOptions: [
  //         { id: 1, text: "Option 1" },
  //         { id: 2, text: "Option 2" },
  //         { id: 3, text: "Option 3" },
  //       ],
  //     }
  //   } else {
  //     // tags
  //     newQuestion = {
  //       id,
  //       type,
  //       mainQuestion: "",
  //       supportingText: "",
  //       categories: [{ id: 1, name: "Category 1" }],
  //       tags: [
  //         { id: 1, text: "Tag 1" },
  //         { id: 2, text: "Tag 2" },
  //         { id: 3, text: "Tag 3" },
  //       ],
  //     }
  //   }
  //   setQuestions((prev) => [...prev, newQuestion])
  // }

  // const handleAddQuestion = (type: QuestionType) => {
  //   if(questions.length == 3) return;
  //   const id = Date.now();
  //   let newQuestion: Question;

  //   if (type === "SIMPLE_QUESTION") {
  //     newQuestion = { id, type, mainQuestion: "", supportingText: "" };
  //   } else if (type === "MULTICHOICE_QUESTION") {
  //     newQuestion = {
  //       id,
  //       type,
  //       choiceOptions: [
  //         { id: 1, text: "Option 1" },
  //         { id: 2, text: "Option 2" },
  //         { id: 3, text: "Option 3" },
  //       ],
  //     };
  //   } else {
  //     // This is where you add the CATEGORY_QUESTION case
  //     newQuestion = {
  //       id,
  //       type: "CATEGORY_QUESTION",
  //       mainQuestion: "",
  //       supportingText: "",
  //       categories: [{
  //         id: Date.now() + 1,
  //         name: "Category 1",
  //         tags: [
  //           { id: Date.now() + 2, text: "Tag 1" },
  //           { id: Date.now() + 3, text: "Tag 2" },
  //         ],
  //       }],
  //     };
  //   }

  //   setQuestions((prev) => [...prev, newQuestion]);
  // };


  // In WidgetCard component
  const handleAddQuestion = (type: QuestionType) => {
    if (questions.length == 3) return;
    const id = Date.now();
    let newQuestion: Question;

    if (type === "SIMPLE_QUESTION") {
      newQuestion = { id, type, mainQuestion: "", supportingText: "" };
    } else if (type === "MULTICHOICE_QUESTION") {
      newQuestion = {
        id,
        type,
        choiceOptions: [
          { id: 1, text: "Option 1" },
          { id: 2, text: "Option 2" },
          { id: 3, text: "Option 3" },
        ],
      };
    } else {
      // CATEGORY_QUESTION with proper structure
      newQuestion = {
        id,
        type: "CATEGORY_QUESTION",
        mainQuestion: "",
        supportingText: "",
        categories: [{
          id: Date.now() + 1,
          name: "Category 1",
          tags: [
            { id: Date.now() + 2, text: "Tag 1" },
            { id: Date.now() + 3, text: "Tag 2" },
          ],
        }],
      };
    }

    setQuestions((prev) => [...prev, newQuestion]);
  };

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
          if (q.categories.length >= 3) return q;

          const newId = Date.now();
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
          };
        }
        return q;
      })
    );
  };


  // Update a category name
  const updateCategoryName = (questionId: number, categoryId: number, newName: string) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id === questionId && q.type === "CATEGORY_QUESTION") {
          return {
            ...q,
            categories: q.categories.map((cat) =>
              cat.id === categoryId ? { ...cat, name: newName } : cat
            ),
          };
        }
        return q;
      })
    );
  };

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
                if (cat.tags.length >= 8) return cat;

                return {
                  ...cat,
                  tags: [
                    ...cat.tags,
                    {
                      id: Date.now(),
                      text: `Tag ${cat.tags.length + 1}`,
                    },
                  ],
                };
              }
              return cat;
            }),
          };
        }
        return q;
      })
    );
  };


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
                  tags: cat.tags.map((tag) =>
                    tag.id === tagId ? { ...tag, text } : tag
                  ),
                }
                : cat
            ),
          };
        }
        return q;
      })
    );
  };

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
                : cat
            ),
          };
        }
        return q;
      })
    );
  };

  // Remove a category (and all its tags)
  const removeCategory = (questionId: number, categoryId: number) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id === questionId && q.type === "CATEGORY_QUESTION") {
          const filteredCategories = q.categories.filter((cat) => cat.id !== categoryId);
          return {
            ...q,
            categories: filteredCategories.length > 0 ? filteredCategories : [
              {
                id: Date.now(),
                name: "New Category",
                tags: [
                  { id: Date.now() + 1, text: "Tag 1" },
                  { id: Date.now() + 2, text: "Tag 2" },
                ],
              },
            ],
          };
        }
        return q;
      })
    );
  };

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

  // const handleFinishSetup = async () => {
  //   try {
  //     setIsLoading(true)
  //     const onboardingConfig={
  //       customOnboarding: enableOnboarding,
  //     questions: questions.map((question) => ({
  //       type: question.type,
  //       question: question.mainQuestion,
  //       supportingText: question.supportingText,
  //       options: question.type === "MULTICHOICE_QUESTION" ? question.choiceOptions.map((option) => ({
  //         text: option.text
  //       })) : [],
  //       tagGroups: question.type === "CATEGORY_QUESTION" ? question.categories.map((category) => ({
  //         category: category.name,
  //         tags: question.tags.map((tag) => tag.text)
  //       })) : [],
  //     }))
  //   }
  //   const data = {
  //     profileName,
  //     profileDescription,
  //     isUniversalProfileSelected : selectedProfileType?.id === "custom" ? false : true,
  //     universalProfileName : selectedProfileType?.id,
  //     logos : {
  //       light : customizationData.general.icon.light,
  //       dark : customizationData.general.icon.dark
  //     },
  //     authOptions: customizationData.authOptions,
  //     clientId: localStorage.getItem("clientId"),
  //     domains: urls,
  //     onboardingConfig,
  //     platformNeeded: selectedProfileType?.id === "custom" ? selectedProfileType.platforms : [],
  //   }
  //       console.log("data", data)
  //   const response = await axios.post(`${process.env.NEXT_PUBLIC_DASHBOARD_API}/crm/client-app`, data, {
  //     headers: {
  //       "Content-Type": "application/json",
  //       "Authorization": `Bearer ${localStorage.getItem("stytchToken")}`
  //     }
  //   });
  //   if (response.status === 200) {
  //     alert(`client app has been created successfully, ${JSON.stringify(response?.data)}`)
  //     router.push("/dashboard")
  //   } else {
  //     alert("failed to create client app")
  //     }
  //   } catch (error) {
  //     console.error("Error creating client app:", error);
  //     alert("Failed to create client app. Please try again.");
  //   } finally {
  //     setIsLoading(false);
  //   }

  // }

  const addUrl = () => {
    if (currentUrl.trim() && !urls.includes(currentUrl.trim())) {
      setUrls([...urls, currentUrl.trim()])
      setCurrentUrl("")
    }
  }

  const removeUrl = (urlToRemove) => {
    setUrls(urls.filter((url) => url !== urlToRemove))
  }

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault()
      addUrl()
    }
  }

  useEffect(() => {
    const getUniversalProfiles = async () => {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_DASHBOARD_API}/crm/client-app/universal-profile`)
      if (response?.data?.data?.universalProfiles) {
        // Create basic profile types first without platform data
        const universalProfiles = response?.data?.data?.universalProfiles.map((profile: any) => ({
          id: profile.name,
          label: toTitleCase(profile.name),
          streamId: profile.streamId,
          platforms: [],
        }))

        const updatedProfiles = await Promise.all(
          universalProfiles.map(async (profile: ProfileType) => {
            try {
              const data = await selectProfileType(profile.streamId)
              const platforms = data?.rows?.[0]?.platforms
                ? JSON.parse(data.rows[0].platforms)?.map((platformObj: any) => platformObj.platform)
                : []
              return { ...profile, platforms }
            } catch (error) {
              console.error("Error fetching platform data:", error)
              return profile
            }
          }),
        )

        // Then we can set the profiles in state
        const updatedProfilesWithCustom = [
          ...updatedProfiles,
          { id: "custom", label: "I want to design my own profile" },
        ]

        setProfileTypes(updatedProfilesWithCustom)

        // Set the first profile as selected if it exists
        if (updatedProfilesWithCustom.length > 0) {
          setSelectedProfileType(updatedProfilesWithCustom[0])
        }

        console.log("universalProfiles", updatedProfiles[0])
        // Don't log selectedProfileType here - it won't reflect the new value yet
      }
    }
    getUniversalProfiles()
    // Don't log profileTypes here - it will be empty on first render
  }, [])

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

                    {uploadedFile?.light ? (
                      <div className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-md text-xs text-gray-700">
                        <span className="truncate max-w-[120px]">{uploadedFile.light.name}</span>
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
                  {/* <button
                    onClick={() => handleThemeChange("dark")}
                    className={`w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center ${customizationData.general.theme === "dark" ? "ring-2 ring-offset-2 ring-gray-400" : ""}`}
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
                      className="text-gray-600"
                    >
                      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>
                    </svg>
                  </button> */}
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
            {/* <img src={'/light-icon.svg'} alt='authentication-tips' /> */}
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
          <a href="#" className="text-teal-500 hover:underline ml-1 underline">
            Learn more
          </a>
        </span>
      ),
      content: (
        <div className="space-y-5">
          <div>
            <h3 className="text-sm font-medium mb-3">Select or create profile</h3>
            <div className="bg-teal-50 p-3 rounded-md mb-4 text-sm">
              We offer some pre-built universal profiles. Use these to get access to rich user context and also reduce
              steps for your users
            </div>

            <div className="flex flex-wrap gap-2 mb-6">
              {profileTypes.map((type) => (
                <Button
                  key={type.id}
                  variant={selectedProfileType?.id === type.id ? "default" : "outline"}
                  className={`
                    ${selectedProfileType?.id === type.id ? "bg-teal-500 hover:bg-teal-600 text-white" : "bg-white text-gray-700 hover:bg-gray-50"} 
                  `}
                  onClick={() => setSelectedProfileType(type)}
                >
                  {type.label}
                </Button>
              ))}
            </div>
          </div>

          {selectedProfileType?.id === "custom" && (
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
                    onChange={(e) => setProfileName(e.target.value)}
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
                    onChange={(e) => setProfileDescription(e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      ),
    },

    {
      id: "userOnboarding",
      title: "Onboarding Questions",
      description: "Get user data during onboarding to enhance their experience on your app",
      content: (
        <div className="space-y-5">
          <div className="flex items-center justify-between bg-gray-100 p-3 rounded-md">
            <span className="text-sm font-medium">Enable custom onboarding flows</span>
            <Switch checked={enableOnboarding} onCheckedChange={setEnableOnboarding} />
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
                      <SelectItem value="MULTICHOICE_QUESTION">MultiChoice Question</SelectItem>
                      <SelectItem value="CATEGORY_QUESTION">Category Question</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {questionType && <Button
                  size="icon"
                  variant="ghost"
                  className="ml-2 rounded-full bg-gray-100"
                  onClick={() => handleAddQuestion(questionType as QuestionType)}
                >
                  <Plus className="h-4 w-4" />
                </Button>}
              </div>

              <div className="space-y-3">
                {questions.map((question) => (
                  <div key={question.id} className="relative">
                    <div className="absolute top-2 right-2 z-10">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 rounded-full hover:bg-red-100"
                        onClick={() => removeQuestion(question.id)}
                      >
                        <X className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                    {question.type === "SIMPLE_QUESTION" ? (
                      <SimpleQuestion
                        key={question.id}
                        mainQuestion={question.mainQuestion}
                        supportingText={question.supportingText}
                        setMainQuestion={(val) => updateQuestion(question.id, { mainQuestion: val })}
                        setSupportingText={(val) => updateQuestion(question.id, { supportingText: val })}
                      />
                    ) : question.type === "MULTICHOICE_QUESTION" ? (
                      <MultiChoiceQuestion
                        key={question.id}
                        choiceOptions={question.choiceOptions}
                        updateOption={(id, text) => updateChoiceOption(question.id, id, text)}
                        addOption={() => addChoiceOption(question.id)}
                        removeOption={(id) => removeChoiceOption(question.id, id)}
                        mainQuestion={question.mainQuestion}
                        supportingText={question.supportingText}
                        setMainQuestion={(val) => updateQuestion(question.id, { mainQuestion: val })}
                        setSupportingText={(val) => updateQuestion(question.id, { supportingText: val })}
                      />
                    ) : question.type === "CATEGORY_QUESTION" ? (
                      <TagSelectionQuestion
                        key={question.id}
                        mainQuestion={question.mainQuestion}
                        supportingText={question.supportingText}
                        setMainQuestion={(val) => updateQuestion(question.id, { mainQuestion: val })}
                        setSupportingText={(val) => updateQuestion(question.id, { supportingText: val })}
                        categories={question.categories}
                        addCategory={() => addCategory(question.id)}
                        updateCategoryName={(categoryId, newName) =>
                          updateCategoryName(question.id, categoryId, newName)
                        }
                        addTag={(categoryId) => addTag(question.id, categoryId)}
                        updateTag={(categoryId, tagId, text) =>
                          updateTag(question.id, categoryId, tagId, text)
                        }
                        removeTag={(categoryId, tagId) =>
                          removeTag(question.id, categoryId, tagId)
                        }
                        removeCategory={(categoryId) =>
                          removeCategory(question.id, categoryId)
                        }
                      />
                    ) : null}
                  </div>
                ))}
              </div>

              {/* Pro Tip */}
              <div className="flex items-start gap-2 bg-blue-50 p-3 rounded-md text-sm text-blue-800">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="mt-0.5"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 16v-4" />
                  <path d="M12 8h.01" />
                </svg>
                <div>
                  <span className="font-medium">Pro tip:</span> Less is more. Limit questions to max 3 to reduce
                  friction
                </div>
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
      content: (
        <div>
          <PlatformConnection
            setSelectedProfileType={setSelectedProfileType}
            selectedProfileType={selectedProfileType}
          ></PlatformConnection>
        </div>
      ),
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
                if(appName.length < 20) {
                  setAppName(e.target.value)
                }
              }}
            />
          </div>

          {/* App URLs */}
          <div>
            <h3 className="text-sm font-medium mb-1">App URLs</h3>
            <p className="text-xs text-gray-500 mb-3">
              Add the domains/URLs (not full paths) that will host this widget
              (e.g., <code>https://mywebsite.com</code>, <code>https://app.com</code>).
            </p>

            {/* Existing URLs List */}
            <div className="space-y-2">
              {urls.map((url, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="flex-1 p-2 bg-gray-50 text-sm rounded border border-gray-200">
                    {url}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => removeUrl(url)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>

            {/* Add New URL Input */}
            <div className="flex items-center gap-2 mt-4">
              <Input
                type="url"
                placeholder="Enter new URL"
                value={currentUrl}
                onChange={(e) => setCurrentUrl(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1"
              />
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setCurrentUrl("")}
                disabled={!currentUrl.trim()}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <Button
              variant="ghost"
              size="sm"
              className="text-teal-500 hover:text-teal-600 hover:bg-teal-50 flex items-center gap-1 mt-2"
              onClick={addUrl}
              disabled={!currentUrl.trim()}
            >
              <Plus className="h-4 w-4" />
              Add URL
            </Button>
          </div>
        </div>
      ),
    }

  ]

  return (
    <div className="h-[800px] min-w-[500px] max-w-md bg-white rounded-xl flex flex-col shadow-lg border border-gray-100 overflow-hidden">
    <div className="p-6 flex flex-col flex-1 overflow-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
      <div>
        <h2 className="text-xl font-semibold mb-1">Welcome to our Demo!</h2>
        <p className="text-sm text-gray-600 mb-6">
          Play around, find out what works best for your application, and then click next to generate your customized
          widget
        </p>
        {sections.map((section) => (
          <div key={section.id} className="mb-4 border-b border-gray-200 last:border-b-0 pb-4 last:pb-0">
            <button onClick={() => toggleSection(section.id)} className="w-full flex items-center justify-between py-2">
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
        <Button variant="outline" className="text-gray-700 border-gray-300 hover:bg-gray-100" disabled>
          Save config for later
        </Button>
        <Button
          className="bg-emerald-500 hover:bg-emerald-600 text-white flex items-center gap-1"
          onClick={handleFinishSetup}
        >
          Finish Setup <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  </div>
  
  )
}
