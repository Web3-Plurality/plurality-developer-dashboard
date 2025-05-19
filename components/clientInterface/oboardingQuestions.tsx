"use client"

import { useEffect, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface SimpleQuestion {
  id: number
  type: "SIMPLE_QUESTION"
  mainQuestion: string
  supportingText: string
  answer?: string
}

interface Option {
  id: number
  text: string
}

interface MultiChoiceQuestion {
  id: number
  type: "MULTICHOICE_QUESTION"
  choiceOptions: Option[]
  mainQuestion?: string
  supportingText?: string
  answer?: string
}

interface Tag {
  id: number
  text: string
  selected?: boolean
}

interface Category {
  id: number
  name: string
  tags?: Tag[]
}

interface CategoryQuestion {
  id: number
  type: "CATEGORY_QUESTION"
  mainQuestion: string
  supportingText: string
  categories: Category[]
  tags?: Tag[] // Flattened tags for selection logic
  selectedTags?: number[]
}

type Question = SimpleQuestion | MultiChoiceQuestion | CategoryQuestion

interface OnboardingQuestionsProps {
  questions: Question[]
  currentQuestionIndex: number
  setCurrentQuestionIndex: React.Dispatch<React.SetStateAction<number>>
  onComplete?: (answers: Question[]) => void
}

const OnboardingQuestions = ({ questions, currentQuestionIndex, setCurrentQuestionIndex, onComplete }: OnboardingQuestionsProps) => {
  const [answers, setAnswers] = useState<Question[]>([])

  useEffect(() => {
    setAnswers(questions.map((q) => {
      if (q.type === "CATEGORY_QUESTION") {
        // Flatten tags from all categories
        const allTags = q.categories.flatMap(cat => 
          cat.tags?.map(tag => ({ ...tag, selected: false })) || []
        )
        return {
          ...q,
          tags: allTags,
          selectedTags: []
        }
      }
      return q
    }))
  }, [questions])

  if (!questions.length) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-600">No questions available.</p>
      </div>
    )
  }

  const isFirstQuestion = currentQuestionIndex === 0
  const isLastQuestion = currentQuestionIndex === questions.length - 1

  const handleTextInputChange = (value: string) => {
    const updatedAnswers = [...answers]
    updatedAnswers[currentQuestionIndex] = {
      ...updatedAnswers[currentQuestionIndex],
      answer: value,
    }
    setAnswers(updatedAnswers)
  }

  const handleSelectChange = (value: string) => {
    const updatedAnswers = [...answers]
    updatedAnswers[currentQuestionIndex] = {
      ...updatedAnswers[currentQuestionIndex],
      answer: value,
    }
    setAnswers(updatedAnswers)
  }

  const handleTagToggle = (tagId: number) => {
    if (questions[currentQuestionIndex]?.type === "CATEGORY_QUESTION") {
      const updatedAnswers = [...answers]
      const question = updatedAnswers[currentQuestionIndex] as CategoryQuestion

      const updatedTags = question.tags!.map((tag) =>
        tag.id === tagId ? { ...tag, selected: !tag.selected } : tag
      )

      const selectedTagIds = updatedTags
        .filter((tag) => tag.selected)
        .map((tag) => tag.id)

      updatedAnswers[currentQuestionIndex] = {
        ...question,
        tags: updatedTags,
        selectedTags: selectedTagIds,
      }

      setAnswers(updatedAnswers)
    }
  }

  const handleNext = () => {
    if (isLastQuestion) {
      onComplete?.(answers)
    } else {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    }
  }

  const handleBack = () => {
    if (!isFirstQuestion) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
    }
  }

  const renderQuestionInput = () => {
    const question = answers[currentQuestionIndex]
    if (!question) return null

    if (question.type === "SIMPLE_QUESTION") {
      return (
        <Input
          value={question.answer || ""}
          onChange={(e) => handleTextInputChange(e.target.value)}
          placeholder="Your answer here"
          className="mb-6 border-gray-300"
        />
      )
    } else if (question.type === "MULTICHOICE_QUESTION") {
      return (
        <Select
          value={question.answer || ""}
          onValueChange={handleSelectChange}
        >
          <SelectTrigger className="mb-6 border-gray-300">
            <SelectValue placeholder="Select an option" />
          </SelectTrigger>
          <SelectContent>
            {question?.choiceOptions?.map((option) => (
              <SelectItem key={option.id} value={option.id.toString()}>
                {option.text}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )
    } else if (question.type === "CATEGORY_QUESTION") {
      const categoryQuestion = question as CategoryQuestion

      return (
        <div className="mb-6">
          {categoryQuestion.categories.map((category) => (
            <div key={category.id} className="mb-6">
              <h3 className="text-lg font-medium text-gray-700 mb-3">
                {category.name}
              </h3>
              <div className="flex flex-wrap gap-2">
                {category.tags?.map((tag) => {
                  const isSelected = categoryQuestion.tags?.find((t) => t.id === tag.id)?.selected
                  return (
                    <button
                      key={tag.id}
                      onClick={() => handleTagToggle(tag.id)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                        isSelected
                          ? "bg-gray-900 text-white"
                          : "bg-white text-gray-800 border border-gray-300 hover:bg-gray-100"
                      }`}
                    >
                      {tag.text}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )
    }

    return null
  }

  return (
    <div className="w-full max-w-md mx-auto">
      {questions[currentQuestionIndex] ? (
        <>
          <div className="p-8">
            {questions[currentQuestionIndex]?.type !== 'CATEGORY_QUESTION' && <div className="text-gray-500 mb-6">
              Question {currentQuestionIndex + 1} of {questions.length}
            </div>}

            <h2 className="text-2xl font-bold text-gray-800 mb-3">
              {questions[currentQuestionIndex]?.type === 'CATEGORY_QUESTION' ? (
                  <>{questions[currentQuestionIndex]?.mainQuestion || 'Pick topics that interest you'}</>
              ) : (
                <>
                 {questions[currentQuestionIndex]?.mainQuestion || `Question ${currentQuestionIndex + 1}`}
                </>
              )}
             
            </h2>

            {questions[currentQuestionIndex]?.type !== 'CATEGORY_QUESTION' && <p className="text-gray-600 mb-6">
              {questions[currentQuestionIndex]?.supportingText || "Please provide your answer below"}
            </p>}

            {renderQuestionInput()}

            <Button
              onClick={handleNext}
              className="w-full bg-gray-700 hover:bg-gray-800 text-white py-3 rounded-lg mb-3"
            >
              {isLastQuestion ? "Submit" : "Continue"}
            </Button>

            {!isFirstQuestion && (
              <button
                onClick={handleBack}
                className="w-full text-center text-gray-500 hover:text-gray-700"
              >
                Back
              </button>
            )}
          </div>

          <div className="flex items-center justify-center mt-6">
            <button
              onClick={handleBack}
              disabled={isFirstQuestion}
              className={`p-2 ${isFirstQuestion ? "text-gray-300" : "text-gray-600 hover:text-gray-800"}`}
            >
              <ChevronLeft size={20} />
            </button>
            <span className="mx-2 text-gray-600">
              {currentQuestionIndex + 1} of {questions.length}
            </span>
            <button
              onClick={handleNext}
              disabled={isLastQuestion && !onComplete}
              className={`p-2 ${isLastQuestion && !onComplete ? "text-gray-300" : "text-gray-600 hover:text-gray-800"}`}
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </>
      ) : (
        <div className="bg-white rounded-3xl shadow-lg p-8 text-center">
          <p className="text-gray-600">Loading questions...</p>
        </div>
      )}
    </div>
  )
}

export default OnboardingQuestions
