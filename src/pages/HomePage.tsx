import { useEffect, useMemo, useState } from 'react'
import type { Course } from '../types/course'
import type { QuizSummary } from '../types/quiz'
import { useDataService } from '../context/ServiceContext'
import { useConfig } from '../context/ConfigContext'
import { PageContainer } from '../components/layout/PageContainer'
import { QuizList } from '../components/quiz-list/QuizList'
import { QuizFilter } from '../components/quiz-list/QuizFilter'
import { QuizSort, type SortDir, type SortField } from '../components/quiz-list/QuizSort'
import { Pagination } from '../components/quiz-list/Pagination'
import { LoadingSpinner } from '../components/shared/LoadingSpinner'
import { ErrorMessage } from '../components/shared/ErrorMessage'
import { sortCoursesByNewest } from '../utils/courses'

export function HomePage() {
  const service = useDataService()
  const config = useConfig()
  const perPage = config.quizzes_per_page ?? 10

  const [quizzes, setQuizzes] = useState<QuizSummary[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Filter state
  const [nameQuery, setNameQuery] = useState('')
  const [showCourseQuizzes, setShowCourseQuizzes] = useState(true)
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([])

  // Sort state
  const [sortField, setSortField] = useState<SortField>('created_at')
  const [sortDir, setSortDir] = useState<SortDir>('desc')

  // Pagination state
  const [page, setPage] = useState(1)

  const load = () => {
    setLoading(true)
    setError(null)
    service
      .listQuizzes()
      .then((data) => {
        setQuizzes(data)
        setLoading(false)
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Failed to load quizzes')
        setLoading(false)
      })
    // Courses are optional here: the quiz list must work even if they fail to load
    service
      .listCourses()
      .then((data) => setCourses(sortCoursesByNewest(data)))
      .catch(() => setCourses([]))
  }

  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Collect all unique tags, most used first
  const allTags = useMemo(() => {
    const counts = new Map<string, number>()
    for (const tag of quizzes.flatMap((q) => q.tags)) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1)
    }
    return Array.from(counts)
      .sort(([a, aCount], [b, bCount]) => bCount - aCount || a.localeCompare(b))
      .map(([tag]) => tag)
  }, [quizzes])

  const hasCourseQuizzes = useMemo(() => quizzes.some((q) => q.course_slug), [quizzes])

  // Collect all unique languages
  const allLanguages = useMemo(
    () => Array.from(new Set(quizzes.map((q) => q.language).filter(Boolean))).sort(),
    [quizzes]
  )

  // Filter + sort
  const filtered = useMemo(() => {
    let list = quizzes

    if (nameQuery.trim()) {
      const q = nameQuery.trim().toLowerCase()
      list = list.filter((quiz) => quiz.name.toLowerCase().includes(q))
    }

    if (!showCourseQuizzes) {
      list = list.filter((quiz) => !quiz.course_slug)
    }

    if (selectedTags.length > 0) {
      list = list.filter((quiz) => selectedTags.every((t) => quiz.tags.includes(t)))
    }

    if (selectedLanguages.length > 0) {
      list = list.filter((quiz) => quiz.language && selectedLanguages.includes(quiz.language))
    }

    return [...list].sort((a, b) => {
      let cmp: number
      if (sortField === 'name') {
        cmp = a.name.localeCompare(b.name)
      } else if (sortField === 'modified_at') {
        const aDate = a.modified_at ?? a.created_at
        const bDate = b.modified_at ?? b.created_at
        cmp = aDate.localeCompare(bDate)
      } else {
        cmp = a.created_at.localeCompare(b.created_at)
      }
      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [quizzes, nameQuery, showCourseQuizzes, selectedTags, selectedLanguages, sortField, sortDir])

  // Reset to page 1 when filters/sort change
  useEffect(() => { setPage(1) }, [nameQuery, showCourseQuizzes, selectedTags, selectedLanguages, sortField, sortDir])

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage))
  const paginated = filtered.slice((page - 1) * perPage, page * perPage)

  const toggleTag = (tag: string) =>
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    )

  const toggleLanguage = (lang: string) =>
    setSelectedLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    )

  return (
    <PageContainer>
      <h1 className="mb-6 text-2xl font-bold text-gray-900 sm:text-3xl">Quizzes</h1>

      {loading && <LoadingSpinner message="Loading quizzes..." />}
      {error && <ErrorMessage message={error} onRetry={load} />}

      {!loading && !error && (
        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Sidebar filters */}
          <aside className="w-full lg:w-64 lg:shrink-0">
            <QuizFilter
              nameQuery={nameQuery}
              onNameChange={setNameQuery}
              courses={courses}
              hasCourseQuizzes={hasCourseQuizzes}
              showCourseQuizzes={showCourseQuizzes}
              onShowCourseQuizzesChange={setShowCourseQuizzes}
              allTags={allTags}
              selectedTags={selectedTags}
              onTagToggle={toggleTag}
              allLanguages={allLanguages}
              selectedLanguages={selectedLanguages}
              onLanguageToggle={toggleLanguage}
            />
          </aside>

          {/* Main content */}
          <div className="min-w-0 flex-1">
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="text-sm text-gray-500">
                {filtered.length} quiz{filtered.length !== 1 ? 'zes' : ''}
              </p>
              <QuizSort
                sortField={sortField}
                sortDir={sortDir}
                onSortFieldChange={setSortField}
                onSortDirChange={setSortDir}
              />
            </div>
            <div className="-mt-2 mb-4">
              <Pagination page={page} totalPages={totalPages} onChange={setPage} />
            </div>
            <QuizList quizzes={paginated} />
            <Pagination page={page} totalPages={totalPages} onChange={setPage} />
          </div>
        </div>
      )}
    </PageContainer>
  )
}
