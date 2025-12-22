
export interface QuestionLog {
  id: string;
  questionNumber: number;
  timeInSeconds: number;
  timestamp: number;
  subject?: string;
}

export enum Subject {
  Physics = 'Physics',
  Chemistry = 'Chemistry',
  Math = 'Math',
  Other = 'Other'
}
