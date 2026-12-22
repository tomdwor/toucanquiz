import type { IDataService } from './DataService'
import type { Course } from '../types/course'
import type { Quiz, QuizSummary } from '../types/quiz'
import type { QuizSession } from '../types/session'
import type { ExamResult } from '../types/api'

interface IndexJson {
  quizzes: QuizSummary[]
  courses?: Course[]
}

export class StaticDataService implements IDataService {
  private async loadIndex(): Promise<IndexJson> {
    const res = await fetch('/data/index.json')
    if (!res.ok) {
      throw new Error(
        `Failed to load quiz index. Make sure you have a /data/index.json file. ` +
          `(Tip: copy the data_example/ folder to data/)`
      )
    }
    return (await res.json()) as IndexJson
  }

  async listQuizzes(): Promise<QuizSummary[]> {
    return (await this.loadIndex()).quizzes
  }

  async listCourses(): Promise<Course[]> {
    return (await this.loadIndex()).courses ?? []
  }

  async getQuiz(quizId: string): Promise<Quiz> {
    const res = await fetch(`/data/${quizId}.json`)
    if (!res.ok) {
      throw new Error(`Quiz not found: ${quizId}`)
    }
    return (await res.json()) as Quiz
  }

  submitExamSession(_session: QuizSession): Promise<ExamResult> {
    return Promise.reject(
      new Error('Exam mode requires API backend. Set mode to "api" in config.json.')
    )
  }

  async getQuizDocument(quizId: string, filename: string): Promise<string> {
    const res = await fetch(`/data/quiz_documents/${quizId}/${filename}`)
    if (!res.ok) throw new Error(`Document not found: ${filename}`)
    return res.text()
  }
}
