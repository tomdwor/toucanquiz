export interface Course {
  /** Unique, URL-safe identifier, referenced by `course_slug` on quizzes */
  slug: string
  name: string
  description: string
  created_at: string
  modified_at: string | null
}
