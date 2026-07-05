export interface QuizChoice {
  id: string;
  label: string;
  correct: boolean;
  explanation?: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  choices: QuizChoice[];
  kind?: 'single' | 'multiple' | 'boolean';
}

export interface QuizConfig {
  id: string;
  questions: QuizQuestion[];
}
