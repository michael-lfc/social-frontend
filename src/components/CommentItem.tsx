import { useState } from 'react';
import {
  createComment,
  deleteComment,
  fetchReplies,
  updateComment,
} from '../api/comments';
import { getErrorMessage } from '../api/errors';
import { useAuth } from '../context/useAuth';
import type { Comment } from '../types/api';
import { timeAgo } from '../utils/time';
import Avatar from './Avatar';
import CommentForm from './CommentForm';

interface CommentItemProps {
  comment: Comment;
  postAuthorId: string;
  isReply?: boolean;
  onDeleted: (commentId: string, removedCount: number) => void;
  onCountChange?: (delta: number) => void;
}

export default function CommentItem({
  comment,
  postAuthorId,
  isReply = false,
  onDeleted,
  onCountChange,
}: CommentItemProps) {
  const { user } = useAuth();

  // The comment text, and editing it
  const [content, setContent] = useState(comment.content);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(comment.content);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Replies (only used on top-level comments)
  const [replyCount, setReplyCount] = useState(comment._count.replies);
  const [replies, setReplies] = useState<Comment[]>([]);
  const [repliesOpen, setRepliesOpen] = useState(false);
  // A comment with no replies counts as "fully loaded" (an empty list)
  const [repliesLoaded, setRepliesLoaded] = useState(
    comment._count.replies === 0,
  );
  const [repliesCursor, setRepliesCursor] = useState<string | null>(null);
  const [loadingReplies, setLoadingReplies] = useState(false);
  const [replying, setReplying] = useState(false);

  const canEdit = user?.id === comment.authorId;
  const canDelete = canEdit || user?.id === postAuthorId;

  async function handleSaveEdit() {
    const trimmed = editText.trim();

    if (!trimmed) {
      setError('A comment cannot be empty');
      return;
    }

    if (trimmed === content) {
      setEditing(false);
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const updated = await updateComment(comment.id, trimmed);
      setContent(updated.content);
      setEditing(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this comment?')) return;

    setError(null);

    try {
      await deleteComment(comment.id);
      // Deleting a comment also deletes its replies, so they leave the count too
      onDeleted(comment.id, isReply ? 1 : 1 + replyCount);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function loadReplies() {
    setLoadingReplies(true);
    setError(null);

    try {
      const page = await fetchReplies(comment.id, repliesCursor ?? undefined);
      setReplies((current) => [...current, ...page.data]);
      setRepliesCursor(page.nextCursor);
      setRepliesLoaded(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoadingReplies(false);
    }
  }

  function handleToggleReplies() {
    if (repliesOpen) {
      setRepliesOpen(false);
      return;
    }

    setRepliesOpen(true);
    if (!repliesLoaded) {
      loadReplies();
    }
  }

  async function handleReplySubmit(text: string) {
    const reply = await createComment(comment.postId, text, comment.id);

    setReplyCount((count) => count + 1);
    onCountChange?.(1);
    setReplying(false);
    setRepliesOpen(true);

    if (repliesLoaded && repliesCursor === null) {
      // Every reply is already on screen, so just add the new one at the end
      setReplies((current) => [...current, reply]);
    } else if (!repliesLoaded) {
      // Replies were never opened: load them from the server
      await loadReplies();
    }
    // Otherwise only some replies are loaded: "Load more replies" will show it
  }

  function handleReplyDeleted(replyId: string) {
    setReplies((current) => current.filter((reply) => reply.id !== replyId));
    setReplyCount((count) => count - 1);
    onCountChange?.(-1);
  }

  return (
    <div className="flex gap-2">
      <Avatar user={comment.author} size={32} />

      <div className="min-w-0 flex-1">
        <div className="rounded-2xl bg-gray-100 px-3 py-2">
          <p className="text-sm font-semibold">
            {comment.author.firstName} {comment.author.lastName}
          </p>

          {editing ? (
            <div className="mt-1">
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                rows={2}
                maxLength={2000}
                className="w-full resize-none rounded-lg border border-gray-300 px-2 py-1 text-sm outline-none focus:border-blue-500"
              />
              <div className="mt-1 flex gap-2">
                <button
                  onClick={handleSaveEdit}
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save'}
                </button>
                <button
                  onClick={() => setEditing(false)}
                  className="rounded-lg border border-gray-300 px-3 py-1 text-xs hover:bg-white"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <p className="whitespace-pre-wrap break-words text-sm">{content}</p>
          )}
        </div>

        <div className="mt-1 flex gap-3 px-2 text-xs text-gray-500">
          <span>{timeAgo(comment.createdAt)}</span>

          {!isReply && (
            <button
              onClick={() => setReplying(!replying)}
              className="font-medium hover:underline"
            >
              Reply
            </button>
          )}

          {canEdit && !editing && (
            <button
              onClick={() => {
                setEditText(content);
                setEditing(true);
              }}
              className="font-medium hover:underline"
            >
              Edit
            </button>
          )}

          {canDelete && (
            <button
              onClick={handleDelete}
              className="font-medium hover:underline"
            >
              Delete
            </button>
          )}
        </div>

        {error && <p className="mt-1 px-2 text-xs text-red-600">{error}</p>}

        {replying && (
          <div className="mt-2">
            <CommentForm
              placeholder={`Reply to ${comment.author.firstName}...`}
              submitLabel="Reply"
              autoFocus
              onSubmit={handleReplySubmit}
              onCancel={() => setReplying(false)}
            />
          </div>
        )}

        {!isReply && replyCount > 0 && (
          <button
            onClick={handleToggleReplies}
            className="mt-2 px-2 text-xs font-medium text-blue-600 hover:underline"
          >
            {repliesOpen
              ? 'Hide replies'
              : `View ${replyCount} ${replyCount === 1 ? 'reply' : 'replies'}`}
          </button>
        )}

        {repliesOpen && (
          <div className="mt-2 space-y-3">
            {replies.map((reply) => (
              <CommentItem
                key={reply.id}
                comment={reply}
                postAuthorId={postAuthorId}
                isReply
                onDeleted={handleReplyDeleted}
              />
            ))}

            {loadingReplies && (
              <p className="text-xs text-gray-500">Loading replies...</p>
            )}

            {repliesCursor && !loadingReplies && (
              <button
                onClick={loadReplies}
                className="px-2 text-xs font-medium text-blue-600 hover:underline"
              >
                Load more replies
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
