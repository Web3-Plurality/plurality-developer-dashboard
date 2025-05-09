export interface Category {
    id: number;
    name: string;
}
  
export interface Tag {
    id: number;
    text: string;
}

export interface Option {
    id: number;
    text: string;
}

export interface SimpleQuestionInputFieldsProps {
    mainQuestion: string;
    supportingText: string;
    setMainQuestion: (value: string) => void;
    setSupportingText: (value: string) => void;
    className?: string;
}
  
  
export interface MultiChoiceQuestionProps {
    choiceOptions: Option[];
    updateOption: (id: string, value: string) => void;
    removeOption: (id: string) => void;
    addOption: () => void;
    mainQuestion: string;
    supportingText: string;
    setMainQuestion: (value: string) => void;
    setSupportingText: (value: string) => void;
}

export interface TagSelectionQuestionProps {
    tagQuestion: string;
    tagSupportingText: string;
    setTagQuestion: (val: string) => void;
    setTagSupportingText: (val: string) => void;
    categories: Category[];
    tags: Tag[];
    updateTag: (id: string, value: string) => void;
    removeTag: (id: string) => void;
    addTag: () => void;
    addCategory: () => void;
}