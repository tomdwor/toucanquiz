import { useCallback, useEffect, useState } from 'react'
import type { Course } from '../types/course'
import type { QuizSummary } from '../types/quiz'
import { useDataService } from '../context/ServiceContext'

/** Loads all courses together with all quiz summaries. */
export function useCourseData() {
  const service = useDataService()
  const [courses, setCourses] = useState<Course[]>([])
  const [quizzes, setQuizzes] = useState<QuizSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    Promise.all([service.listCourses(), service.listQuizzes()])
      .then(([courseData, quizData]) => {
        setCourses(courseData)
        setQuizzes(quizData)
        setLoading(false)
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Failed to load courses')
        setLoading(false)
      })
  }, [service])

  useEffect(() => { load() }, [load])

  return { courses, quizzes, loading, error, load }
}
