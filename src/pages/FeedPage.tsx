import { useState } from 'react';
import PostCard from '../components/PostCard';
import PostForm from '../components/PostForm';
import PostList from '../components/PostList';
import type { Post } from '../types/api';

export default function FeedPage() {
  // Posts created during this visit, shown above the loaded feed
  const [createdPosts, setCreatedPosts] = useState<Post[]>([]);

  function handlePostCreated(post: Post) {
    setCreatedPosts((current) => [post, ...current]);
  }

  return (
    <div className="space-y-4">
      <PostForm onCreated={handlePostCreated} />

      {createdPosts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}

      <PostList
        emptyText={
          createdPosts.length === 0
            ? 'No posts yet. Be the first to post!'
            : undefined
        }
      />
    </div>
  );
}
