import type { ImageAnalysis, Role } from '../../types'
import type { AnalyzeRequest, AnalyzeResponse } from './messages'

type Pending = {
  resolve: (analysis: ImageAnalysis) => void
  reject: (error: Error) => void
}

let worker: Worker | null = null
let seq = 0
const pending = new Map<string, Pending>()

function getWorker(): Worker {
  if (!worker) {
    worker = new Worker(new URL('./worker.ts', import.meta.url), {
      type: 'module',
    })
    worker.addEventListener('message', (event: MessageEvent<AnalyzeResponse>) => {
      const job = pending.get(event.data.requestId)
      if (!job) return
      pending.delete(event.data.requestId)
      if (event.data.error || !event.data.analysis) {
        job.reject(new Error(event.data.error ?? 'Analysis failed'))
        return
      }
      job.resolve(event.data.analysis)
    })
    worker.addEventListener('error', (event) => {
      for (const job of pending.values()) {
        job.reject(event.error instanceof Error ? event.error : new Error('Worker error'))
      }
      pending.clear()
      worker = null
    })
  }
  return worker
}

export async function analyzeImage(
  role: Role,
  blob: Blob,
): Promise<ImageAnalysis> {
  const bitmap = await createImageBitmap(blob)
  const requestId = String((seq += 1))
  return new Promise((resolve, reject) => {
    pending.set(requestId, { resolve, reject })
    const request: AnalyzeRequest = { requestId, role, bitmap }
    getWorker().postMessage(request, [bitmap])
  })
}
