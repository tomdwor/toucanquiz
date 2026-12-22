import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import type { Quiz } from '../types/quiz'
import { useDataService } from '../context/ServiceContext'
import { useSession } from '../context/SessionContext'
import { useConfig } from '../context/ConfigContext'
import { buildSession } from '../utils/sessionBuilder'
import { PageContainer } from '../components/layout/PageContainer'
import { RichContent } from '../components/shared/RichContent'
import { TagBadge } from '../components/shared/TagBadge'
import { LoadingSpinner } from '../components/shared/LoadingSpinner'
import { ErrorMessage } from '../components/shared/ErrorMessage'
import { langName } from '../utils/langName'

export function QuizDetailPage() {
  const { quizId } = useParams<{ quizId: string }>()
  const navigate = useNavigate()
  const service = useDataService()
  const { dispatch } = useSession()
  const config = useConfig()

  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = () => {
    if (!quizId) return
    setLoading(true)
    setError(null)
    service
      .getQuiz(quizId)
      .then((data) => {
        setQuiz(data)
        setLoading(false)
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Failed to load quiz')
        setLoading(false)
      })
  }

  useEffect(() => { load() }, [quizId]) // eslint-disable-line react-hooks/exhaustive-deps

  const examNotAvailable = quiz?.mode === 'exam' && config.mode === 'static'

  const handleStart = () => {
    if (!quiz) return
    const session = buildSession(quiz)
    dispatch({ type: 'START_SESSION', payload: session })
    navigate(`/quiz/${quiz.id}/session`)
  }

  // Allow pressing Enter to start the quiz
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter') return
      const target = e.target as HTMLElement
      if (target.tagName === 'BUTTON' || target.tagName === 'A') return
      if (quiz && !loading && !examNotAvailable) handleStart()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <PageContainer>
      <div className="mb-4 flex flex-wrap gap-x-4 gap-y-1">
        <Link to="/" className="text-sm text-amber-600 hover:underline">
          ← Back to quizzes
        </Link>
        {quiz?.course_slug && (
          <Link
            to={`/courses/${encodeURIComponent(quiz.course_slug)}`}
            className="text-sm text-amber-600 hover:underline"
          >
            View course
          </Link>
        )}
      </div>

      {loading && <LoadingSpinner message="Loading quiz..." />}
      {error && <ErrorMessage message={error} onRetry={load} />}

      {quiz && !loading && (
        <div>
          <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="mb-1 text-2xl font-bold text-gray-900 sm:text-3xl">{quiz.name}</h1>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {quiz.tags.map((tag) => (
                  <TagBadge key={tag} tag={tag} />
                ))}
              </div>
            </div>
            <span
              className={[
                'shrink-0 rounded-full px-3 py-1 text-sm font-bold uppercase tracking-wider',
                'bg-amber-600 text-white',
              ].join(' ')}
            >
              {quiz.mode}
            </span>
          </div>

          {quiz.description && (
            <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm text-gray-700">
              <RichContent content={quiz.description} />
            </div>
          )}

          {quiz.documents && quiz.documents.length > 0 && (
            <div className="mb-6">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-500">
                Documents ({quiz.documents.length})
              </h2>
              <ul className="space-y-2">
                {quiz.documents.map((filename) => (
                  <li key={filename}>
                    <Link
                      to={`/quiz/${quiz.id}/documents/${filename}`}
                      className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3 shadow-sm transition-all hover:border-amber-300 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2"
                    >
                      <svg
                        className="h-5 w-5 shrink-0 text-amber-500"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.5}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
                        />
                      </svg>
                      <span className="flex-1 text-sm font-medium text-gray-800">
                        {filename.replace(/\.md$/i, '').replace(/[-_]/g, ' ').replace(/^\w/, (c) => c.toUpperCase())}
                      </span>
                      <svg
                        className="h-4 w-4 shrink-0 text-gray-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Metadata */}
          <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-white border border-gray-200 p-4 text-center shadow-sm">
              <div className="text-2xl font-bold text-gray-900">{quiz.questions.length}</div>
              <div className="text-sm text-gray-500">Questions</div>
            </div>
            {quiz.question_limit && quiz.question_limit < quiz.questions.length && (
              <div className="rounded-lg bg-white border border-gray-200 p-4 text-center shadow-sm">
                <div className="text-2xl font-bold text-amber-600">{quiz.question_limit}</div>
                <div className="text-sm text-gray-500">Per session</div>
              </div>
            )}
            <div className="rounded-lg bg-white border border-gray-200 p-4 text-center shadow-sm">
              <div className="text-2xl font-bold text-gray-900">{quiz.pass_threshold}%</div>
              <div className="text-sm text-gray-500">Pass threshold</div>
            </div>
            {quiz.language && (
              <div className="rounded-lg bg-white border border-gray-200 p-4 text-center shadow-sm">
                <div className="text-sm font-semibold text-gray-900">{langName(quiz.language)}</div>
                <div className="text-sm text-gray-500">Language</div>
              </div>
            )}
            <div className="rounded-lg bg-white border border-gray-200 p-4 text-center shadow-sm">
              <div className="text-sm font-semibold text-gray-900">
                {new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(quiz.created_at))}
              </div>
              <div className="text-sm text-gray-500">Created</div>
            </div>
            {quiz.modified_at && (
              <div className="rounded-lg bg-white border border-gray-200 p-4 text-center shadow-sm">
                <div className="text-sm font-semibold text-gray-900">
                  {new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(quiz.modified_at))}
                </div>
                <div className="text-sm text-gray-500">Updated</div>
              </div>
            )}
          </div>

          {examNotAvailable && (
            <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              <strong>Exam mode requires API backend.</strong> This quiz is set to exam mode, but
              the app is currently running in static mode. Configure an API backend in{' '}
              <code className="rounded bg-amber-100 px-1">public/config.json</code> to take this
              quiz.
            </div>
          )}

          <button
            onClick={handleStart}
            disabled={!!examNotAvailable}
            className="w-full rounded-xl bg-amber-600 px-6 py-3 text-lg font-semibold text-white shadow-sm hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
          >
            Start quiz →
          </button>
          <p className="mt-2 text-xs text-gray-400">Press Enter to start</p>
        </div>
      )}
    </PageContainer>
  )
}
