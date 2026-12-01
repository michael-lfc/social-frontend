import { useEffect, useState } from 'react';
import { createComment, fetchComments } from '../api/comments';
import { getErrorMessage } from '../api/errors';
import type { Comment } from '../types/api';
import CommentForm from './CommentForm';
import CommentItem from './CommentItem';

interface CommentSectionProps {
  postId: string;
  postAuthorId: string;
  onCountChange: (delta: number) => void;
}

export default function CommentSection({
  postId,
  postAuthorId,
  onCountChange,
}: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);

  // First load
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  // Loading more, and small messages for the user
  const [loadingMore, setLoadingMore] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Load the first batch of comments
  useEffect(() => {
    const loadFirstPage = async () => {
      try {
        const page = await fetchComments(postId);
        setComments(page.data);
        setNextCursor(page.nextCursor);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    loadFirstPage();
  }, [postId, attempt]);

  function handleRetry() {
    setLoading(true);
    setError(null);
    setAttempt((count) => count + 1);
  }

  async function handleLoadMore() {
    if (!nextCursor) return;

    setLoadingMore(true);
    setNotice(null);

    try {
      const page = await fetchComments(postId, nextCursor);
      setComments((current) => [...current, ...page.data]);
      setNextCursor(page.nextCursor);
    } catch (err) {
      setNotice(getErrorMessage(err));
    } finally {
      setLoadingMore(false);
    }
  }

  async function handleNewComment(text: string) {
    const comment = await createComment(postId, text);
    onCountChange(1);

    if (nextCursor === null) {
      // Every comment is on screen, so the new one goes at the end
      setComments((current) => [...current, comment]);
      setNotice(null);
    } else {
      setNotice('Your comment was posted. Load more comments to see it.');
    }
  }

  function handleDeleted(commentId: string, removedCount: number) {
    setComments((current) =>
      current.filter((comment) => comment.id !== commentId),
    );
    onCountChange(-removedCount);
  }

  if (loading) {
    return <p className="text-sm text-gray-500">Loading comments...</p>;
  }

  if (error) {
    return (
      <div className="text-center">
        <p className="text-sm text-red-600">{error}</p>
        <button
          onClick={handleRetry}
          className="mt-2 rounded-lg border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {comments.length === 0 && (
        <p className="text-sm text-gray-500">No comments yet.</p>
      )}

      {comments.map((comment) => (
        <CommentItem
          key={comment.id}
          comment={comment}
          postAuthorId={postAuthorId}
          onDeleted={handleDeleted}
          onCountChange={onCountChange}
        />
      ))}

      {nextCursor && (
        <button
          onClick={handleLoadMore}
          disabled={loadingMore}
          className="text-sm font-medium text-blue-600 hover:underline disabled:opacity-60"
        >
          {loadingMore ? 'Loading...' : 'Load more comments'}
        </button>
      )}

      {notice && <p className="text-sm text-gray-600">{notice}</p>}

      <CommentForm placeholder="Write a comment..." onSubmit={handleNewComment} />
    </div>
  );
}
