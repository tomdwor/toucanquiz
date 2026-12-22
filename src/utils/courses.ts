import type { Course } from '../types/course'
import type { QuizSummary } from '../types/quiz'

export function sortCoursesByNewest(courses: Course[]): Course[] {
  return [...courses].sort((a, b) => b.created_at.localeCompare(a.created_at))
}

/** Quizzes of a course by `course_order`; those without an order go last, ties sorted by name. */
export function getCourseQuizzes(quizzes: QuizSummary[], slug: string): QuizSummary[] {
  return quizzes
    .filter((q) => q.course_slug === slug)
    .sort((a, b) => {
      const aOrder = a.course_order ?? Number.MAX_SAFE_INTEGER
      const bOrder = b.course_order ?? Number.MAX_SAFE_INTEGER
      return aOrder - bOrder || a.name.localeCompare(b.name)
    })
}
