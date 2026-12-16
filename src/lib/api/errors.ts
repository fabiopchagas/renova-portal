export type ApiErrorCode =
  'VALIDATION_ERROR' | 'NOT_FOUND' | 'CONFLICT' | 'INTERNAL_ERROR' | 'NETWORK_ERROR';

export type FieldErrors = Record<string, string>;

interface ErrorBody {
  error?: { code?: string; message?: string; details?: unknown };
}

const KNOWN_CODES: ApiErrorCode[] = ['VALIDATION_ERROR', 'NOT_FOUND', 'CONFLICT', 'INTERNAL_ERROR'];

function toFieldErrors(details: unknown, message: string): FieldErrors {
  if (Array.isArray(details)) {
    return Object.fromEntries(
      details
        .filter(
          (item): item is { field: string; messages?: string[] } => typeof item?.field === 'string',
        )
        .map((item) => [item.field, item.messages?.[0] ?? message]),
    );
  }
  if (details && typeof details === 'object' && 'field' in details) {
    const { field } = details as { field: unknown };
    if (typeof field === 'string') return { [field]: message };
  }
  return {};
}

export class ApiError extends Error {
  override readonly name = 'ApiError';

  constructor(
    readonly status: number,
    readonly code: ApiErrorCode,
    message: string,
    readonly fieldErrors: FieldErrors = {},
  ) {
    super(message);
  }

  static network(): ApiError {
    return new ApiError(0, 'NETWORK_ERROR', 'Não foi possível conectar à API.');
  }

  static fromResponse(status: number, body: unknown): ApiError {
    const error = (body as ErrorBody | undefined)?.error;
    const rawCode = error?.code as ApiErrorCode | undefined;
    const code = rawCode && KNOWN_CODES.includes(rawCode) ? rawCode : 'INTERNAL_ERROR';
    const message = error?.message ?? 'Erro inesperado. Tente novamente.';
    return new ApiError(status, code, message, toFieldErrors(error?.details, message));
  }
}

export const isApiError = (error: unknown, code?: ApiErrorCode): error is ApiError =>
  error instanceof ApiError && (code === undefined || error.code === code);
