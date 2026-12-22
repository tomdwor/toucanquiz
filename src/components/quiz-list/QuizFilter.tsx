import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Course } from '../../types/course'
import { TagBadge } from '../shared/TagBadge'
import { langName } from '../../utils/langName'

const MAX_COURSES = 10
const MAX_TAGS = 10

interface QuizFilterProps {
  nameQuery: string
  onNameChange: (v: string) => void
  /** Sorted newest first; only the first few are shown */
  courses: Course[]
  hasCourseQuizzes: boolean
  showCourseQuizzes: boolean
  onShowCourseQuizzesChange: (v: boolean) => void
  /** Sorted by relevance; only the first few are shown until expanded */
  allTags: string[]
  selectedTags: string[]
  onTagToggle: (tag: string) => void
  allLanguages: string[]
  selectedLanguages: string[]
  onLanguageToggle: (lang: string) => void
}

export function QuizFilter({
  nameQuery,
  onNameChange,
  courses,
  hasCourseQuizzes,
  showCourseQuizzes,
  onShowCourseQuizzesChange,
  allTags,
  selectedTags,
  onTagToggle,
  allLanguages,
  selectedLanguages,
  onLanguageToggle,
}: QuizFilterProps) {
  const [tagsExpanded, setTagsExpanded] = useState(false)

  // Selected tags stay visible when collapsed so that no active filter is hidden
  const visibleTags = tagsExpanded
    ? allTags
    : allTags.filter((tag, i) => i < MAX_TAGS || selectedTags.includes(tag))

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-amber-600">
        Filter
      </h2>

      <div className="space-y-4">
        {/* Name search */}
        <div>
          <label htmlFor="quiz-name-filter" className="mb-1 block text-sm font-bold text-amber-700">
            Name
          </label>
          <input
            id="quiz-name-filter"
            type="text"
            value={nameQuery}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="Search quizzes..."
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
        </div>

        {/* Courses */}
        {(courses.length > 0 || hasCourseQuizzes) && (
          <div>
            <p className="mb-1.5 text-sm font-bold text-amber-700">Courses</p>
            {courses.length > 0 && (
              <ul className="mb-1.5 list-disc space-y-1 pl-4 text-sm leading-tight marker:text-amber-500">
                {courses.slice(0, MAX_COURSES).map((course) => (
                  <li key={course.slug}>
                    <Link
                      to={`/courses/${encodeURIComponent(course.slug)}`}
                      className="break-words text-gray-700 hover:text-amber-700 hover:underline"
                    >
                      {course.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/courses" className="text-xs font-medium text-amber-600 hover:underline">
              All courses
            </Link>
            <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={showCourseQuizzes}
                onChange={(e) => onShowCourseQuizzesChange(e.target.checked)}
                className="h-4 w-4 accent-amber-600"
              />
              Display course quizzes
            </label>
          </div>
        )}

        {/* Tags */}
        {allTags.length > 0 && (
          <div>

            <p className="mb-1.5 text-sm font-bold text-amber-700">Tags</p>
            <div className="flex flex-wrap gap-1.5">
              {visibleTags.map((tag) => (
                <TagBadge
                  key={tag}
                  tag={tag}
                  active={selectedTags.includes(tag)}
                  onClick={() => onTagToggle(tag)}
                />
              ))}
            </div>
            {allTags.length > MAX_TAGS && (
              <button
                type="button"
                onClick={() => setTagsExpanded((v) => !v)}
                aria-expanded={tagsExpanded}
                className="mt-2 text-xs font-medium text-amber-600 hover:underline"
              >
                {tagsExpanded ? 'Show fewer' : `Show all tags (${allTags.length})`}
              </button>
            )}
          </div>
        )}

        {/* Language */}
        {allLanguages.length > 0 && (
          <div>

            <p className="mb-1.5 text-sm font-bold text-amber-700">Language</p>
            <div className="flex flex-wrap gap-1.5">
              {allLanguages.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onLanguageToggle(code)}
                  className={`rounded px-2 py-0.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                    selectedLanguages.includes(code)
                      ? 'bg-amber-600 text-white'
                      : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                  }`}
                >
                  {langName(code)}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
