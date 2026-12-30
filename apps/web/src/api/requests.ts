import { SignedOutError } from '@/features/auth/utils/signed-out-error'

/** An API answer other than success, with the code the API gives for why, where it gives one. */
export class RequestError extends Error {
  constructor(
    readonly status: number,
    readonly code: string | undefined,
    message: string,
  ) {
    super(message)
  }
}

const codeOf = async (response: Response) => {
  try {
    const { code } = (await response.json()) as { code?: unknown }

    return typeof code === 'string' ? code : undefined
  } catch {
    return undefined
  }
}

export const send = async (url: string, init?: RequestInit) => {
  const response = await fetch(url, init)

  if (response.status === 401) throw new SignedOutError(url)

  if (!response.ok)
    throw new RequestError(
      response.status,
      await codeOf(response),
      `${init?.method ?? 'GET'} ${url} failed with ${response.status}`,
    )

  return response
}

export const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})
