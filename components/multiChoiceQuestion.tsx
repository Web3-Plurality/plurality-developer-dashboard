import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, X } from "lucide-react";
import { MultiChoiceQuestionProps } from "./interfaces";

export const MultiChoiceQuestion: React.FC<MultiChoiceQuestionProps> = ({
  choiceOptions,
  updateOption,
  removeOption,
  addOption,
  mainQuestion,
  supportingText,
  setMainQuestion,
  setSupportingText,
}) => {
  return (
    <div className="space-y-2">
      <Input placeholder="Question for choose one option" className="mb-2" value={mainQuestion} onChange={(e) => setMainQuestion(e.target.value)} />
      <Input placeholder="Supporting text here (optional)" className="mb-2" value={supportingText} onChange={(e) => setSupportingText(e.target.value)} />

      {choiceOptions?.map((option) => (
        <div key={option.id} className="flex items-center gap-2">
          <Input
            value={option.text}
            onChange={(e) => updateOption(option.id, e.target.value)}
            className="flex-1"
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => removeOption(option.id)}
            className="h-8 w-8"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ))}

      <Button
        variant="ghost"
        size="sm"
        className="text-teal-500 hover:text-teal-600 hover:bg-teal-50 flex items-center gap-1 mt-1"
        onClick={addOption}
      >
        <Plus className="h-4 w-4" />
        Add Option
      </Button>
      <div className="border-t border-gray-300 my-4" />
    </div>
  );
};