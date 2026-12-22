import { useEffect, useId, useState, type CSSProperties } from 'react'
import { Zoomable } from './Zoomable'

interface MermaidChartProps {
  source: string
}

/** CSS widths for the full-screen viewer, based on the diagram's own size (SVG viewBox) */
function viewerWidths(svg: string) {
  const match = svg.match(/viewBox="[-\d.]+[ ,]+[-\d.]+[ ,]+([\d.]+)[ ,]+([\d.]+)"/)
  const width = Number(match?.[1]) || 4
  const height = Number(match?.[2]) || 3
  const fit = `min(100vw - 4rem, (100vh - 9rem) * ${width / height})`
  return { fit, enlarged: `max(${width * 2}px, 1.5 * ${fit})` }
}

export function MermaidChart({ source }: MermaidChartProps) {
  const id = useId().replace(/:/g, '-')
  const [svg, setSvg] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function render() {
      try {
        const mermaid = (await import('mermaid')).default
        mermaid.initialize({ startOnLoad: false, theme: 'neutral' })

        const { svg } = await mermaid.render(`mermaid-${id}`, source)
        if (!cancelled) setSvg(svg)
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to render diagram')
        }
      }
    }

    render()
    return () => {
      cancelled = true
    }
  }, [id, source])

  if (error) {
    return (
      <div className="my-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">
        <strong>Diagram error:</strong> {error}
        <pre className="mt-2 text-xs opacity-75">{source}</pre>
      </div>
    )
  }

  return (
    <Zoomable
      label="Diagram"
      className="my-4 block overflow-x-auto rounded border border-gray-200 bg-gray-50 p-4 [&_svg]:mx-auto [&_svg]:max-w-full"
      renderFull={(actualSize) => {
        const widths = viewerWidths(svg)
        return (
          <span
            className="block p-4 [&_svg]:!h-auto [&_svg]:!w-[calc(var(--zoom-width))] [&_svg]:!max-w-none"
            style={{ '--zoom-width': actualSize ? widths.enlarged : widths.fit } as CSSProperties}
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        )
      }}
    >
      <span className="block" dangerouslySetInnerHTML={{ __html: svg }} />
    </Zoomable>
  )
}
