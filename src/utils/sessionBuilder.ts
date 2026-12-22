import { v4 as uuidv4 } from 'uuid'
import type { Question, Quiz } from '../types/quiz'
import type { QuizSession, SessionQuestion } from '../types/session'
import { shuffle } from './shuffle'

function toSessionQuestion(question: Question): SessionQuestion {
  return {
    question,
    // 'open' questions have no choices; 'text' keeps choices for exact-match evaluation
    shuffled_choices: question.type === 'open' ? [] : shuffle(question.choices),
  }
}

export function buildSession(quiz: Quiz): QuizSession {
  // Select and shuffle questions
  const shuffled = shuffle(quiz.questions)
  const limit =
    quiz.question_limit && quiz.question_limit > 0 && quiz.question_limit < shuffled.length
      ? quiz.question_limit
      : shuffled.length

  const selected = shuffled.slice(0, limit)

  // Build session questions with shuffled choices
  const questions = selected.map(toSessionQuestion)

  return {
    session_id: uuidv4(),
    quiz_id: quiz.id,
    quiz_name: quiz.name,
    mode: quiz.mode,
    pass_threshold: quiz.pass_threshold,
    questions,
    total_questions: quiz.questions.length,
    current_index: 0,
    answers: {},
    status: 'active',
    started_at: Date.now(),
    completed_at: null,
  }
}

/** Fresh session with the same questions as a previous one, in a new order */
export function rebuildSession(previous: QuizSession): QuizSession {
  return {
    ...previous,
    session_id: uuidv4(),
    questions: shuffle(previous.questions).map((sq) => toSessionQuestion(sq.question)),
    current_index: 0,
    answers: {},
    status: 'active',
    started_at: Date.now(),
    completed_at: null,
  }
}
