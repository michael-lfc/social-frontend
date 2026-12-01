import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { getErrorMessage } from '../api/errors';
import { fetchPost } from '../api/posts';
import PostCard from '../components/PostCard';
import type { Post } from '../types/api';

// The key makes React start fresh whenever the id in the URL changes
export default function PostPage() {
  const { id } = useParams();

  if (!id) return <Navigate to="/" replace />;

  return <PostContent key={id} postId={id} />;
}

function PostContent({ postId }: { postId: string }) {
  const navigate = useNavigate();

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadPost = async () => {
      try {
        setPost(await fetchPost(postId));
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    loadPost();
  }, [postId]);

  if (loading) {
    return <p className="text-center text-gray-500">Loading post...</p>;
  }

  if (error || !post) {
    return (
      <div className="rounded-xl bg-white p-6 text-center shadow">
        <p className="text-red-600">{error ?? 'Post not found'}</p>
        <Link to="/" className="mt-3 inline-block text-sm text-blue-600 hover:underline">
          Back to the feed
        </Link>
      </div>
    );
  }

  return <PostCard post={post} onDeleted={() => navigate('/')} />;
}