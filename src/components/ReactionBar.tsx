import { useEffect, useState } from 'react';
import { getErrorMessage } from '../api/errors';
import {
  fetchReactionSummary,
  reactToPost,
  removeReaction,
} from '../api/reactions';
import type { ReactionSummary, ReactionType } from '../types/api';
import { getReaction, REACTIONS } from '../utils/reactions';

export default function ReactionBar({ postId }: { postId: string }) {
  const [summary, setSummary] = useState<ReactionSummary | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // When the bar appears, ask the backend for this post's reaction totals
  useEffect(() => {
    const loadSummary = async () => {
      try {
        setSummary(await fetchReactionSummary(postId));
      } catch (err) {
        setError(getErrorMessage(err));
      }
    };

    loadSummary();
  }, [postId]);

  // Choosing your current reaction again removes it
  async function handleChoose(type: ReactionType) {
    if (busy) return;

    setBusy(true);
    setError(null);
    setPickerOpen(false);

    try {
      if (summary?.myReaction === type) {
        await removeReaction(postId);
      } else {
        await reactToPost(postId, type);
      }

      setSummary(await fetchReactionSummary(postId));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const mine = summary?.myReaction ? getReaction(summary.myReaction) : null;

  // The most-used reactions on this post, as emojis (for example "👍❤️")
  const topEmojis = summary
    ? REACTIONS.filter((reaction) => summary.counts[reaction.type] > 0)
        .sort((a, b) => summary.counts[b.type] - summary.counts[a.type])
        .slice(0, 3)
        .map((reaction) => reaction.emoji)
        .join('')
    : '';

  return (
    <div>
      <div className="relative flex items-center gap-3">
        <button
          onClick={() => setPickerOpen(!pickerOpen)}
          disabled={busy}
          className={`rounded-lg border px-3 py-1 text-sm font-medium hover:bg-gray-50 disabled:opacity-60 ${
            mine ? 'border-blue-300 text-blue-600' : 'border-gray-300 text-gray-600'
          }`}
        >
          {mine ? `${mine.emoji} ${mine.label}` : '🙂 React'}
        </button>

        <span className="text-sm text-gray-500">
          {summary && summary.total > 0
            ? `${topEmojis} ${summary.total}`
            : 'Be the first to react'}
        </span>

        {pickerOpen && (
          <div className="absolute bottom-full left-0 mb-2 flex gap-1 rounded-full bg-white px-2 py-1 shadow-lg ring-1 ring-gray-200">
            {REACTIONS.map((reaction) => (
              <button
                key={reaction.type}
                onClick={() => handleChoose(reaction.type)}
                aria-label={reaction.label}
                title={reaction.label}
                className="rounded-full p-1 text-2xl transition hover:scale-125"
              >
                {reaction.emoji}
              </button>
            ))}
          </div>
        )}
      </div>

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
