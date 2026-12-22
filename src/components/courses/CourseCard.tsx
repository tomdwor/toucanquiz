import { Link } from 'react-router-dom'
import type { Course } from '../../types/course'
import { RichContent } from '../shared/RichContent'
import { formatDate } from '../../utils/formatDate'

interface CourseCardProps {
  course: Course
  quizCount: number
}

export function CourseCard({ course, quizCount }: CourseCardProps) {
  return (
    <Link
      to={`/courses/${encodeURIComponent(course.slug)}`}
      className="group block rounded-xl border border-l-4 border-gray-200 border-l-amber-400 bg-white p-5 shadow-sm transition-all hover:shadow-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2"
    >
      <h2 className="mb-2 text-lg font-semibold text-gray-900 group-hover:text-amber-700">
        {course.name}
      </h2>

      {course.description && (
        <div className="mb-3 line-clamp-2 text-sm text-gray-600">
          <RichContent content={course.description} zoomable={false} />
        </div>
      )}

      <div className="text-xs text-gray-500">
        {quizCount} quiz{quizCount !== 1 ? 'zes' : ''}
      </div>

      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-gray-400">
        <span>Created: {formatDate(course.created_at)}</span>
        {course.modified_at && <span>Updated: {formatDate(course.modified_at)}</span>}
      </div>
    </Link>
  )
}
