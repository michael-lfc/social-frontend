import { useState } from 'react';
import type { PublicUser } from '../types/api';

interface AvatarProps {
  user: Pick<PublicUser, 'firstName' | 'lastName' | 'avatarUrl'>;
  size?: number;
}

// Shows the profile picture, or the user's initials if there is none
// (or if the picture fails to load)
export default function Avatar({ user, size = 40 }: AvatarProps) {
  // The address of a picture that failed to load, if any
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const style = { width: size, height: size };

  if (user.avatarUrl && failedUrl !== user.avatarUrl) {
    return (
      <img
        src={user.avatarUrl}
        alt={`${user.firstName} ${user.lastName}`}
        style={style}
        className="rounded-full object-cover"
        onError={() => setFailedUrl(user.avatarUrl)}
      />
    );
  }

  const initials =
    `${user.firstName[0] ?? ''}${user.lastName[0] ?? ''}`.toUpperCase();

  return (
    <div
      style={style}
      className="flex shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700"
    >
      {initials}
    </div>
  );
}
