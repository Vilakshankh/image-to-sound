import type { ImageAnalysis, Role } from '../../types'

export type AnalyzeRequest = {
  requestId: string
  role: Role
  bitmap: ImageBitmap
}

export type AnalyzeResponse = {
  requestId: string
  analysis?: ImageAnalysis
  error?: string
}
