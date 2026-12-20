import { z, type ZodType } from 'zod'

import { ApiError, NetworkError, ResponseValidationError } from './errors'

const DEFAULT_TIMEOUT_MS = 10_000

const problemDetailsSchema = z.object({
  code: z.string().optional(),
  traceId: z.string().optional(),
  title: z.string().optional(),
  status: z.number().optional(),
  errors: z.record(z.string(), z.array(z.string())).optional(),
})

type ProblemDetails = z.infer<typeof problemDetailsSchema>

export interface RequestOptions<T> {
  readonly method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  readonly body?: unknown
  readonly signal?: AbortSignal
  readonly schema?: ZodType<T>
  readonly timeoutMs?: number
  readonly headers?: Readonly<Record<string, string>>
}

export type ReadOptions<T> = Omit<RequestOptions<T>, 'method' | 'body'>

interface ParsedBody {
  readonly body: unknown
  readonly invalidJson: boolean
}

interface RequestFailure {
  readonly error: unknown
  readonly path: string
  readonly signal: AbortSignal | undefined
  readonly timedOut: boolean
  readonly timeoutMs: number
}

function buildHeaders(options: Pick<RequestOptions<unknown>, 'body' | 'headers'>): Headers {
  const headers = new Headers({ Accept: 'application/json', ...options.headers })

  if (options.body !== undefined) {
    headers.set('Content-Type', 'application/json')
  }

  return headers
}

function buildBody(body: unknown): string | undefined {
  return body === undefined ? undefined : JSON.stringify(body)
}

async function readJson(response: Response): Promise<ParsedBody> {
  const text = await response.text()

  if (text.length === 0) {
    return { body: undefined, invalidJson: false }
  }

  try {
    return { body: JSON.parse(text) as unknown, invalidJson: false }
  } catch {
    return { body: undefined, invalidJson: true }
  }
}

function parseProblemDetails(body: unknown): ProblemDetails | null {
  const result = problemDetailsSchema.safeParse(body)
  return result.success ? result.data : null
}

function buildApiError(response: Response, body: unknown): ApiError {
  const problem = parseProblemDetails(body)

  return new ApiError({
    status: response.status,
    code: problem?.code ?? null,
    title: problem?.title ?? (response.statusText || 'Request failed.'),
    validationErrors: problem?.errors ?? {},
    traceId: problem?.traceId ?? null,
    body,
  })
}

function parseResponse<T>(
  path: string,
  response: Response,
  parsed: ParsedBody,
  schema: ZodType<T> | undefined,
): T {
  if (!response.ok) {
    throw buildApiError(response, parsed.body)
  }

  if (parsed.invalidJson) {
    throw new ResponseValidationError(path, [
      { path: [], message: 'Response body is not valid JSON.' },
    ])
  }

  if (!schema) {
    return parsed.body as T
  }

  const result = schema.safeParse(parsed.body)

  if (!result.success) {
    throw new ResponseValidationError(path, result.error.issues)
  }

  return result.data
}

function translateRequestFailure(failure: RequestFailure): never {
  if (failure.timedOut) {
    throw new NetworkError(`Request to ${failure.path} timed out after ${failure.timeoutMs} ms.`, {
      cause: failure.error,
    })
  }

  if (failure.signal?.aborted) {
    throw failure.error
  }

  if (failure.error instanceof ApiError || failure.error instanceof ResponseValidationError) {
    throw failure.error
  }

  throw new NetworkError(`Request to ${failure.path} failed.`, { cause: failure.error })
}

export async function request<T>(path: string, options: RequestOptions<T> = {}): Promise<T> {
  const headers = buildHeaders(options)
  const body = buildBody(options.body)
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS
  const controller = new AbortController()
  let timedOut = false

  const timeoutId = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeoutMs)

  const abort = () => controller.abort()
  options.signal?.addEventListener('abort', abort, { once: true })

  if (options.signal?.aborted) {
    controller.abort()
  }

  try {
    const response = await fetch(path, {
      method: options.method ?? 'GET',
      headers,
      body,
      signal: controller.signal,
    })
    const parsed = await readJson(response)

    return parseResponse(path, response, parsed, options.schema)
  } catch (error) {
    return translateRequestFailure({
      error,
      path,
      signal: options.signal,
      timedOut,
      timeoutMs,
    })
  } finally {
    clearTimeout(timeoutId)
    options.signal?.removeEventListener('abort', abort)
  }
}

export const http = {
  get<T>(path: string, options: ReadOptions<T> = {}): Promise<T> {
    return request(path, { ...options, method: 'GET' })
  },
  post<T>(path: string, body: unknown, options: ReadOptions<T> = {}): Promise<T> {
    return request(path, { ...options, method: 'POST', body })
  },
  put<T>(path: string, body: unknown, options: ReadOptions<T> = {}): Promise<T> {
    return request(path, { ...options, method: 'PUT', body })
  },
  patch<T>(path: string, body: unknown, options: ReadOptions<T> = {}): Promise<T> {
    return request(path, { ...options, method: 'PATCH', body })
  },
  delete<T>(path: string, options: ReadOptions<T> = {}): Promise<T> {
    return request(path, { ...options, method: 'DELETE' })
  },
}
