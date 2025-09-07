export class LogModel {
  id?: number
  message: string
  level: 'debug' | 'info' | 'warn' | 'error'
  timestamp: string
  stack?: string
  source?: string
  userId?: string
  url?: string
  userAgent?: string
  sessionId?: string;
  clientId?: string
  clientVersion?: string
  additionalData?: Record<string, string> | string
}
