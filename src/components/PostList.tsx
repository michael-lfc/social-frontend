import { useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '../api/errors';
import { fetchPosts } from '../api/posts';
import { fetchUserPosts } from '../api/users';
import type { Post } from '../types/api';
import PostCard from './PostCard';

interface PostListProps {
  userId?: string; // leave out to show everyone's posts
  emptyText?: string; // leave out to hide the "no posts" message
}

// With a userId we load that person's posts, otherwise the main feed
function loadPage(userId: string | undefined, cursor?: string) {
  return userId ? fetchUserPosts(userId, cursor) : fetchPosts(cursor);
}

export default function PostList({ userId, emptyText }: PostListProps) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);

  // First load
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  // Loading the next batch
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState<string | null>(null);

  // An invisible marker at the bottom of the list
  const bottomRef = useRef<HTMLDivElement>(null);

  // Load the first batch of posts
  useEffect(() => {
    const loadFirstPage = async () => {
      try {
        const page = await loadPage(userId);
        setPosts(page.data);
        setNextCursor(page.nextCursor);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    loadFirstPage();
  }, [userId, attempt]);

  // When the marker scrolls into view, load the next batch
  useEffect(() => {
    const marker = bottomRef.current;
    if (!marker || !nextCursor || moreError) return;

    const observer = new IntersectionObserver(async (entries) => {
      if (!entries[0].isIntersecting || loadingMore) return;

      setLoadingMore(true);
      try {
        const page = await loadPage(userId, nextCursor);
        setPosts((current) => [...current, ...page.data]);
        setNextCursor(page.nextCursor);
      } catch (err) {
        setMoreError(getErrorMessage(err));
      } finally {
        setLoadingMore(false);
      }
    });

    observer.observe(marker);
    return () => observer.disconnect();
  }, [userId, nextCursor, loadingMore, moreError]);

  function handleRetry() {
    setLoading(true);
    setError(null);
    setAttempt((count) => count + 1);
  }

  return (
    <div className="space-y-4">
      {loading && (
        <p className="text-center text-gray-500">Loading posts...</p>
      )}

      {error && (
        <div className="rounded-xl bg-white p-6 text-center shadow">
          <p className="text-red-600">{error}</p>
          <button
            onClick={handleRetry}
            className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && posts.length === 0 && emptyText && (
        <p className="rounded-xl bg-white p-6 text-center text-gray-500 shadow">
          {emptyText}
        </p>
      )}

      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}

      <div ref={bottomRef} />

      {loadingMore && (
        <p className="text-center text-gray-500">Loading more...</p>
      )}

      {moreError && (
        <div className="text-center">
          <p className="text-sm text-red-600">{moreError}</p>
          <button
            onClick={() => setMoreError(null)}
            className="mt-2 rounded-lg border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && posts.length > 0 && !nextCursor && (
        <p className="text-center text-sm text-gray-400">You're all caught up</p>
      )}
    </div>
  );
}
