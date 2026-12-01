import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getErrorMessage } from '../api/errors';
import { deletePost, updatePost } from '../api/posts';
import { useAuth } from '../context/useAuth';
import type { Post } from '../types/api';
import { timeAgo } from '../utils/time';
import Avatar from './Avatar';
import CommentSection from './CommentSection';
import ReactionBar from './ReactionBar';

interface PostCardProps {
  post: Post;
  onDeleted?: () => void;
}

export default function PostCard({ post, onDeleted }: PostCardProps) {
  const { user } = useAuth();
  const { author, images } = post;

  // The text, and editing it
  const [content, setContent] = useState(post.content);
  const [updatedAt, setUpdatedAt] = useState(post.updatedAt);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(post.content);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Deleted posts draw nothing
  const [deleted, setDeleted] = useState(false);

  // Comments
  const [commentCount, setCommentCount] = useState(post._count.comments);
  const [showComments, setShowComments] = useState(false);

  const isOwner = user?.id === post.authorId;

  // The post counts as "edited" if it was updated more than a second after creation
  const wasEdited =
    new Date(updatedAt).getTime() - new Date(post.createdAt).getTime() > 1000;

  async function handleSaveEdit() {
    const trimmed = editText.trim();

    if (!trimmed) {
      setError('The text cannot be empty');
      return;
    }

    if (trimmed === content) {
      setEditing(false);
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const updated = await updatePost(post.id, trimmed);
      setContent(updated.content);
      setUpdatedAt(updated.updatedAt);
      setEditing(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this post? This cannot be undone.')) return;

    setError(null);

    try {
      await deletePost(post.id);
      setDeleted(true);
      onDeleted?.();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  // Comments and replies tell the post when the total changes
  function handleCountChange(delta: number) {
    setCommentCount((count) => Math.max(0, count + delta));
  }

  if (deleted) return null;

  return (
    <article className="rounded-xl bg-white p-4 shadow">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Link to={`/users/${author.id}`}>
            <Avatar user={author} />
          </Link>
          <div className="min-w-0">
            <Link
              to={`/users/${author.id}`}
              className="font-semibold hover:underline"
            >
              {author.firstName} {author.lastName}
            </Link>
            <p className="text-xs text-gray-500">
              @{author.username} · {timeAgo(post.createdAt)}
              {wasEdited && ' · Edited'}
            </p>
          </div>
        </div>

        {isOwner && !editing && (
          <div className="flex shrink-0 gap-3 text-sm text-gray-500">
            <button
              onClick={() => {
                setEditText(content);
                setError(null);
                setEditing(true);
              }}
              className="hover:underline"
            >
              Edit
            </button>
            <button onClick={handleDelete} className="hover:underline">
              Delete
            </button>
          </div>
        )}
      </div>

      {editing ? (
        <div className="mt-3">
          <textarea
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            rows={3}
            maxLength={5000}
            className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
          <div className="mt-2 flex gap-2">
            <button
              onClick={handleSaveEdit}
              disabled={saving}
              className="rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button
              onClick={() => setEditing(false)}
              className="rounded-lg border border-gray-300 px-4 py-1.5 text-sm hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        content && (
          <p className="mt-3 whitespace-pre-wrap break-words">{content}</p>
        )
      )}

      {error && (
        <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {images.length > 0 && (
        <div
          className={`mt-3 grid gap-2 ${images.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}
        >
          {images.map((image) => (
            <img
              key={image.id}
              src={image.url}
              alt="Post attachment"
              loading="lazy"
              className="max-h-96 w-full rounded-lg object-cover"
            />
          ))}
        </div>
      )}

      <div className="mt-3 border-t border-gray-100 pt-3">
        <ReactionBar postId={post.id} />

        <button
          onClick={() => setShowComments(!showComments)}
          className="mt-2 text-sm text-gray-500 hover:underline"
        >
          💬 {commentCount} {commentCount === 1 ? 'comment' : 'comments'}
        </button>
      </div>

      {showComments && (
        <div className="mt-3 border-t border-gray-100 pt-3">
          <CommentSection
            postId={post.id}
            postAuthorId={post.authorId}
            onCountChange={handleCountChange}
          />
        </div>
      )}
    </article>
  );
}
