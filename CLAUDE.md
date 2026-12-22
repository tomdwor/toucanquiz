# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # start dev server (http://localhost:5173)
npm run build     # TypeScript check + Vite production build
npm run preview   # preview production build
npm run lint      # ESLint
```

Before running `dev` or `build` for the first time, copy the sample data:
```bash
cp -r data_example public/data
```

## Architecture

**React + TypeScript + Vite + TailwindCSS + React Router v6.**

### Application modes (`public/config.json`, loaded at runtime)

- `static` — loads quizzes from `public/data/` (gitignored JSON files)
- `api` — calls a REST backend (`backend_url`); redirects to `signin_page_url` on 401

The active mode determines which `IDataService` implementation is used. The factory is in `src/services/createDataService.ts`.

### Service layer (strategy pattern)

`src/services/DataService.ts` defines `IDataService` with `listQuizzes()`, `listCourses()`, `getQuiz()`, `submitExamSession()`. Two implementations: `StaticDataService` (fetches `/data/*.json`) and `ApiDataService` (fetches `{backend_url}/api/v1/...`). Provided to all components via `ServiceContext`.

### Quiz session state

`src/context/SessionContext.tsx` — `useReducer` holds the entire `QuizSession` object. `src/utils/sessionBuilder.ts` builds the initial session (shuffles questions and choices, applies `question_limit`). Session flows: start → per-question answers → complete → review (practice) or submit (exam).

### Rich content rendering

`src/components/shared/RichContent.tsx` — single component used everywhere content is displayed (quiz description, questions, choices, explanations, review). Pipeline: `react-markdown` → `remark-math` → `rehype-katex` → `rehype-highlight`. Mermaid diagrams rendered by `MermaidChart.tsx` (lazy-loaded via dynamic import to keep initial bundle small).

Supported content features (usable in all text fields):
- **Markdown** — bold, italics, tables, lists, links (via `remark-gfm`)
- **Math** — `$inline$` and `$$block$$` LaTeX (via `remark-math` + `rehype-katex`)
- **Code** — inline `` `code` `` and fenced blocks ` ```python ` with syntax highlighting (via `rehype-highlight` + highlight.js github theme imported in `src/styles/index.css`)
- **Mermaid diagrams** — fenced ` ```mermaid ` blocks (lazy-loaded)

Images, Mermaid diagrams and SMILES structures open in a full-screen viewer on click (`Zoomable.tsx`). Pass `zoomable={false}` to `RichContent` when it is rendered inside a link (as in `QuizCard`).

### Keyboard navigation

`src/hooks/useKeyboardNav.ts` — window-level keydown listener attached in `QuizSessionPage`. Arrow keys move focus between choices (tracked as index, not DOM focus). `Space` selects, `Enter` confirms/advances. Suspended for `text` question type.

### Data file location

Quiz data lives in `public/data/` (gitignored). `public/data/index.json` contains `quizzes` (`QuizSummary[]`) and optional `courses` (`Course[]`); each quiz is a separate `public/data/{uuid}.json` file.

### Naming conventions

- `question_limit` — max questions shown per session (subset of total)
- `choices` — answer options within a question
- `explanation` — note shown after answering (practice mode only)
- `language` — BCP 47 language code on quiz/summary (`"en"`, `"pl"`, `"es"`, etc.)
- `course_slug` — optional on quiz/summary; slug of the single course it belongs to (absent = independent quiz)
- `course_order` — position of a quiz within its course, ascending
- `created_at` / `modified_at` — ISO 8601 timestamps on quiz/summary
- Question types: `text` | `single_choice` | `multiple_choice` | `open`
