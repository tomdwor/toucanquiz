import { Link, useParams } from 'react-router-dom'
import { PageContainer } from '../components/layout/PageContainer'
import { QuizCard } from '../components/quiz-list/QuizCard'
import { ErrorMessage } from '../components/shared/ErrorMessage'
import { LoadingSpinner } from '../components/shared/LoadingSpinner'
import { RichContent } from '../components/shared/RichContent'
import { useCourseData } from '../hooks/useCourseData'
import { getCourseQuizzes } from '../utils/courses'

export function CoursePage() {
  const { slug = '' } = useParams<{ slug: string }>()
  const { courses, quizzes, loading, error, load } = useCourseData()

  const course = courses.find((c) => c.slug === slug)
  const courseQuizzes = getCourseQuizzes(quizzes, slug)

  return (
    <PageContainer>
      <div className="mb-4">
        <Link to="/courses" className="text-sm text-amber-600 hover:underline">
          ← All courses
        </Link>
      </div>

      {loading && <LoadingSpinner message="Loading course..." />}
      {error && <ErrorMessage message={error} onRetry={load} />}
      {!loading && !error && !course && (
        <ErrorMessage title="Course not found" message={`There is no course "${slug}".`} />
      )}

      {!loading && !error && course && (
        <>
          <h1 className="mb-6 text-2xl font-bold text-gray-900 sm:text-3xl">{course.name}</h1>

          {course.description && (
            <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5 text-gray-700 shadow-sm">
              <RichContent content={course.description} />
            </div>
          )}

          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-500">
            Quizzes ({courseQuizzes.length})
          </h2>
          {courseQuizzes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 py-16 text-center text-gray-500">
              This course has no quizzes yet.
            </div>
          ) : (
            <ol className="space-y-4">
              {courseQuizzes.map((quiz, i) => (
                <li key={quiz.id} className="flex items-start gap-3 sm:gap-4">
                  <span className="mt-4 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-sm font-bold text-amber-700">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <QuizCard quiz={quiz} />
                  </div>
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </PageContainer>
  )
}
