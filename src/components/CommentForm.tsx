import { useState, type FormEvent } from 'react';
import { getErrorMessage } from '../api/errors';

interface CommentFormProps {
  placeholder: string;
  submitLabel?: string;
  autoFocus?: boolean;
  onSubmit: (text: string) => Promise<void>;
  onCancel?: () => void;
}

export default function CommentForm({
  placeholder,
  submitLabel = 'Send',
  autoFocus = false,
  onSubmit,
  onCancel,
}: CommentFormProps) {
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const trimmed = text.trim();
    if (!trimmed) return;

    setError(null);
    setSubmitting(true);

    try {
      await onSubmit(trimmed);
      setText('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          maxLength={2000}
          autoFocus={autoFocus}
          className="min-w-0 flex-1 rounded-full border border-gray-300 px-4 py-1.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
        />
        <button
          type="submit"
          disabled={submitting || !text.trim()}
          className="rounded-full bg-blue-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {submitting ? '...' : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50"
          >
            Cancel
          </button>
        )}
      </div>

      {error && <p className="mt-1 px-2 text-sm text-red-600">{error}</p>}
    </form>
  );
}
