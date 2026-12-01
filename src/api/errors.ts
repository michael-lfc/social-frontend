import axios from 'axios';

// Turns any error into a message that is safe to show to the user
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return 'Cannot reach the server. Is the backend running?';
    }

    const body = error.response.data?.message;

    if (typeof body === 'string') return body;
    if (Array.isArray(body)) return body.join(', ');

    if (body && typeof body === 'object') {
      const inner = (body as { message?: string | string[] }).message;
      if (Array.isArray(inner)) return inner.join(', ');
      if (typeof inner === 'string') return inner;
    }
  }

  return 'Something went wrong. Please try again.';
}
