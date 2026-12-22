import 'katex/contrib/mhchem'
import ReactMarkdown from 'react-markdown'
import remarkMath from 'remark-math'
import remarkGfm from 'remark-gfm'
import rehypeKatex from 'rehype-katex'
import rehypeHighlight from 'rehype-highlight'
import type { Components } from 'react-markdown'
import type { ExtraProps } from 'react-markdown'
import type { Element } from 'hast'
import { MermaidChart } from './MermaidChart'
import { SmilesChart } from './SmilesChart'
import { Zoomable } from './Zoomable'
import { ZoomContext } from '../../context/ZoomContext'

interface RichContentProps {
  content: string
  className?: string
  /** Set to false when rendered inside a link or other clickable element */
  zoomable?: boolean
}

type CodeProps = React.ClassAttributes<HTMLElement> &
  React.HTMLAttributes<HTMLElement> &
  ExtraProps

function CodeBlock({ node, className, children, ...props }: CodeProps) {
  const lang = className?.match(/language-(\w+)/)?.[1] ?? ''
  const source = String(children).replace(/\n$/, '')

  if (lang === 'mermaid') {
    return <MermaidChart source={source} />
  }

  if (lang === 'smiles') {
    return <SmilesChart source={source} />
  }

  const isBlock = (node as Element | undefined)?.position?.start.line !==
    (node as Element | undefined)?.position?.end.line ||
    source.includes('\n')

  if (isBlock) {
    return (
      <pre className="my-3 overflow-x-auto rounded-lg bg-gray-100 px-2 py-1 text-sm">
        <code className={className} {...props}>
          {children}
        </code>
      </pre>
    )
  }

  return (
    <code
      className="rounded bg-gray-100 px-1 py-0.5 font-mono text-sm text-gray-800"
      {...props}
    >
      {children}
    </code>
  )
}

function ContentImage({ src, alt = '', title }: React.ImgHTMLAttributes<HTMLImageElement>) {
  return (
    <Zoomable
      label={alt || 'Image'}
      className="mx-auto my-3 block w-fit max-w-full"
      renderFull={(actualSize) => (
        <img
          src={src}
          alt={alt}
          className={actualSize ? 'max-w-none' : 'max-h-[calc(100vh-7rem)] max-w-[calc(100vw-2rem)]'}
        />
      )}
    >
      <img src={src} alt={alt} title={title} />
    </Zoomable>
  )
}

/** Content inside a link is not zoomable, so that clicking it follows the link */
function ContentLink({ node, ...props }: React.ComponentProps<'a'> & ExtraProps) {
  void node // hast node, must not reach the DOM
  return (
    <ZoomContext.Provider value={false}>
      <a {...props} />
    </ZoomContext.Provider>
  )
}

const components: Components = {
  a: ContentLink,
  img: ContentImage,
  code: CodeBlock as Components['code'],
}

export function RichContent({ content, className = '', zoomable = true }: RichContentProps) {
  return (
    <div className={`rich-content ${className}`}>
      <ZoomContext.Provider value={zoomable}>
        <ReactMarkdown
          remarkPlugins={[remarkMath, remarkGfm]}
          rehypePlugins={[rehypeKatex, [rehypeHighlight, { plainText: ['mermaid', 'smiles'] }]]}
          components={components}
        >
          {content}
        </ReactMarkdown>
      </ZoomContext.Provider>
    </div>
  )
}
