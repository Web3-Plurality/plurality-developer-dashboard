"use client"

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, X } from "lucide-react";

export const TagSelectionQuestion = ({
  mainQuestion,
  supportingText,
  setMainQuestion,
  setSupportingText,
  categories,
  addCategory,
  updateCategoryName,
  addTag,
  updateTag,
  removeTag,
  removeCategory,
}) => {
  return (
    <div className="space-y-4">
      <Input
        placeholder="Main question"
        value={mainQuestion}
        onChange={(e) => setMainQuestion(e.target.value)}
      />
      {/* <Input
        placeholder="Supporting text (optional)"
        value={supportingText}
        onChange={(e) => setSupportingText(e.target.value)}
      /> */}

      <div className="space-y-4">
        {categories.map((category) => (
          <div key={category.id} className="border rounded-lg p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Input
                value={category.name}
                onChange={(e) => updateCategoryName(category.id, e.target.value)}
                className="font-medium"
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeCategory(category.id)}
                disabled={categories.length <= 1}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-2">
              {category.tags.map((tag) => (
                <div key={tag.id} className="flex items-center gap-2">
                  <Input
                    value={tag.text}
                    onChange={(e) => updateTag(category.id, tag.id, e.target.value)}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeTag(category.id, tag.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>

            <Button
              variant="ghost"
              size="sm"
              className="text-teal-600"
              onClick={() => addTag(category.id)}
            >
              <Plus className="h-4 w-4 mr-1" />
              Add Tag
            </Button>
          </div>
        ))}
      </div>

      <Button
        variant="ghost"
        size="sm"
        className="text-teal-600"
        onClick={addCategory}
      >
        <Plus className="h-4 w-4 mr-1" />
        Add Category
      </Button>
    </div>
  );
};