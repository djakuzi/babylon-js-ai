export type AssessmentQuestion = { prompt: string; options: readonly string[]; answer: number; explanation: string };
export type AssessmentAnswers = Readonly<Partial<Record<number, number>>>;
export function optionOrder(prompt: string, count: number, attempt?: number): number[];
export function isCorrectAnswer(question: AssessmentQuestion, answer: number | undefined): boolean;
export function scoreAnswers(questions: readonly AssessmentQuestion[], answers: AssessmentAnswers): number;
export function isAssessmentComplete(questions: readonly AssessmentQuestion[], answers: AssessmentAnswers): boolean;
