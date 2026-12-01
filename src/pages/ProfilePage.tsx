import { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { getErrorMessage } from '../api/errors';
import { fetchProfile } from '../api/users';
import PostList from '../components/PostList';
import ProfileHeader from '../components/ProfileHeader';
import { useAuth } from '../context/useAuth';
import type { PublicUser, SelfUser } from '../types/api';

// Reads the id from the URL. The key makes React start fresh whenever
// the id changes, so one person's data never shows on another's page.
export default function ProfilePage() {
  const { id } = useParams();

  if (!id) return <Navigate to="/" replace />;

  return <ProfileContent key={id} userId={id} />;
}

function ProfileContent({ userId }: { userId: string }) {
  const { user, updateUser } = useAuth();

  const [profile, setProfile] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isOwnProfile = user?.id === userId;

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setProfile(await fetchProfile(userId));
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [userId]);

  // Your profile changed: update this page and the shared user (the navbar)
  function handleChanged(updated: SelfUser) {
    setProfile(updated);
    updateUser(updated);
  }

  if (loading) {
    return <p className="text-center text-gray-500">Loading profile...</p>;
  }

  if (error || !profile) {
    return (
      <p className="rounded-xl bg-white p-6 text-center text-red-600 shadow">
        {error ?? 'Profile not found'}
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <ProfileHeader
        profile={profile}
        isOwnProfile={isOwnProfile}
        onChanged={handleChanged}
      />

      <PostList
        key={userId}
        userId={userId}
        emptyText={`${profile.firstName} has not posted yet.`}
      />
    </div>
  );
}