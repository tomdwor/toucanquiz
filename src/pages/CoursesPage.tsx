import { PageContainer } from '../components/layout/PageContainer'
import { CourseCard } from '../components/courses/CourseCard'
import { LoadingSpinner } from '../components/shared/LoadingSpinner'
import { ErrorMessage } from '../components/shared/ErrorMessage'
import { useCourseData } from '../hooks/useCourseData'
import { getCourseQuizzes, sortCoursesByNewest } from '../utils/courses'

export function CoursesPage() {
  const { courses, quizzes, loading, error, load } = useCourseData()

  return (
    <PageContainer>
      <h1 className="mb-6 text-2xl font-bold text-gray-900 sm:text-3xl">Courses</h1>

      {loading && <LoadingSpinner message="Loading courses..." />}
      {error && <ErrorMessage message={error} onRetry={load} />}

      {!loading && !error && (
        courses.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 py-16 text-center text-gray-500">
            No courses yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {sortCoursesByNewest(courses).map((course) => (
              <CourseCard
                key={course.slug}
                course={course}
                quizCount={getCourseQuizzes(quizzes, course.slug).length}
              />
            ))}
          </div>
        )
      )}
    </PageContainer>
  )
}
