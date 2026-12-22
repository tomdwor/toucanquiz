import { useEffect, useRef, useState } from 'react'
import { Zoomable } from './Zoomable'

interface SmilesChartProps {
  source: string
}

interface StructureCanvasProps extends SmilesChartProps {
  width: number
  height: number
  className: string
  onError?: (message: string) => void
}

function StructureCanvas({ source, width, height, className, onError }: StructureCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    let cancelled = false

    async function render() {
      try {
        const SmilesDrawer = (await import('smiles-drawer')).default
        const drawer = new SmilesDrawer.Drawer({ width, height, bondThickness: 1.0 })
        SmilesDrawer.parse(
          source.trim(),
          (tree) => {
            if (!cancelled && canvasRef.current) {
              drawer.draw(tree, canvasRef.current, 'light', false)
            }
          },
          (msg) => {
            if (!cancelled) onError?.(msg)
          }
        )
      } catch (err) {
        if (!cancelled) {
          onError?.(err instanceof Error ? err.message : 'Failed to render structure')
        }
      }
    }

    render()
    return () => {
      cancelled = true
    }
  }, [source, width, height, onError])

  return <canvas ref={canvasRef} className={className} />
}

export function SmilesChart({ source }: SmilesChartProps) {
  const [error, setError] = useState<string | null>(null)

  if (error) {
    return (
      <div className="my-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">
        <strong>Structure error:</strong> {error}
        <pre className="mt-2 text-xs opacity-75">{source}</pre>
      </div>
    )
  }

  return (
    <Zoomable
      label="Chemical structure"
      className="my-4 flex justify-center rounded border border-gray-200 bg-white p-4"
      renderFull={(actualSize) => (
        <StructureCanvas
          source={source}
          width={1600}
          height={1200}
          className={actualSize ? '' : 'max-h-[calc(100vh-7rem)] max-w-[calc(100vw-2rem)]'}
        />
      )}
    >
      <StructureCanvas source={source} width={400} height={300} className="max-w-full" onError={setError} />
    </Zoomable>
  )
}
