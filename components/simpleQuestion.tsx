import React from "react";
import { Input } from "@/components/ui/input";
import { SimpleQuestionInputFieldsProps } from "./interfaces";

export const SimpleQuestion: React.FC<SimpleQuestionInputFieldsProps> = ({
  mainQuestion,
  supportingText,
  setMainQuestion,
  setSupportingText,
  className = "",
}) => {
  return (
    <div className={`space-y-3 ${className}`}>
      <Input
        placeholder="Your question here"
        value={mainQuestion}
        onChange={(e) => setMainQuestion(e.target.value)}
      />
      <Input
        placeholder="Supporting text here (optional)"
        value={supportingText}
        onChange={(e) => setSupportingText(e.target.value)}
      />
      <div className="border-t border-gray-300 my-4" />
    </div>
  );
};
