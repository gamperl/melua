/**
 * The API's error transport contract. Every JSON error the API returns is built here,
 * so a client never has to guess at a second error shape.
 */

/** Error codes this release returns. A new failure mode adds a code here, not a new shape. */
export type ApiErrorCode = 'not_found';

export interface ApiErrorResponse {
  error: {
    code: ApiErrorCode;
    message: string;
  };
}

/** Messages describe the failure only; a configuration or request value never appears. */
export function apiError(code: ApiErrorCode, message: string): ApiErrorResponse {
  return { error: { code, message } };
}
