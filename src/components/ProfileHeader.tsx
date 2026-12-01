import { useState, type ChangeEvent, type FormEvent } from 'react';
import { getErrorMessage } from '../api/errors';
import { removeAvatar, updateProfile, uploadAvatar } from '../api/users';
import type { PublicUser, SelfUser } from '../types/api';
import { compressImage } from '../utils/images';
import Avatar from './Avatar';
import FormField from './FormField';

// Pictures are shrunk before upload, so big originals are fine to pick
const MAX_ORIGINAL_MB = 25;
const AVATAR_MAX_SIDE = 800;

// Vercel rejects requests over 4.5 MB
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

interface ProfileHeaderProps {
  profile: PublicUser;
  isOwnProfile: boolean;
  onChanged: (updated: SelfUser) => void;
}

export default function ProfileHeader({
  profile,
  isOwnProfile,
  onChanged,
}: ProfileHeaderProps) {
  const [editing, setEditing] = useState(false);
  const [firstName, setFirstName] = useState(profile.firstName);
  const [lastName, setLastName] = useState(profile.lastName);
  const [bio, setBio] = useState(profile.bio ?? '');

  const [saving, setSaving] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const joined = new Date(profile.createdAt).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });

  async function handlePhotoChosen(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];

    // Reset the input so the same file can be chosen again later
    e.target.value = '';

    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Only JPEG, PNG, WEBP or GIF images are allowed');
      return;
    }

    if (file.size > MAX_ORIGINAL_MB * 1024 * 1024) {
      setError(`The picture must be smaller than ${MAX_ORIGINAL_MB} MB`);
      return;
    }

    setError(null);
    setPhotoBusy(true);

    try {
      // Shrink first: a profile picture does not need to be big
      const smaller = await compressImage(file, AVATAR_MAX_SIDE);

      if (smaller.size > MAX_UPLOAD_BYTES) {
        setError('This picture is too large. Please choose a smaller one.');
        return;
      }

      const updated = await uploadAvatar(smaller);
      onChanged(updated);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setPhotoBusy(false);
    }
  }

  async function handleRemovePhoto() {
    if (!window.confirm('Remove your profile picture?')) return;

    setError(null);
    setPhotoBusy(true);

    try {
      const updated = await removeAvatar();
      onChanged(updated);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setPhotoBusy(false);
    }
  }

  function handleStartEditing() {
    setFirstName(profile.firstName);
    setLastName(profile.lastName);
    setBio(profile.bio ?? '');
    setError(null);
    setEditing(true);
  }

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!firstName.trim() || !lastName.trim()) {
      setError('First name and last name cannot be empty');
      return;
    }

    setError(null);
    setSaving(true);

    try {
      const updated = await updateProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        bio: bio.trim(),
      });
      onChanged(updated);
      setEditing(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-xl bg-white p-6 shadow">
      <div className="flex items-center gap-4">
        <Avatar user={profile} size={96} />

        <div className="min-w-0">
          <h1 className="text-2xl font-bold">
            {profile.firstName} {profile.lastName}
          </h1>
          <p className="text-gray-500">@{profile.username}</p>
          <p className="mt-1 text-sm text-gray-400">Joined {joined}</p>
        </div>
      </div>

      {profile.bio && !editing && (
        <p className="mt-4 whitespace-pre-wrap break-words">{profile.bio}</p>
      )}

      {isOwnProfile && !editing && (
        <div className="mt-4 flex flex-wrap gap-2">
          <label
            className={`cursor-pointer rounded-lg border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50 ${
              photoBusy ? 'pointer-events-none opacity-50' : ''
            }`}
          >
            {photoBusy
              ? 'Working...'
              : profile.avatarUrl
                ? 'Change photo'
                : 'Add photo'}
            <input
              type="file"
              accept={ALLOWED_TYPES.join(',')}
              onChange={handlePhotoChosen}
              className="hidden"
            />
          </label>

          {profile.avatarUrl && (
            <button
              onClick={handleRemovePhoto}
              disabled={photoBusy}
              className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50 disabled:opacity-50"
            >
              Remove photo
            </button>
          )}

          <button
            onClick={handleStartEditing}
            className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Edit profile
          </button>
        </div>
      )}

      {isOwnProfile && editing && (
        <form onSubmit={handleSave} className="mt-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <FormField
              id="editFirstName"
              label="First name"
              maxLength={50}
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
            <FormField
              id="editLastName"
              label="Last name"
              maxLength={50}
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="editBio"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Bio ({bio.length}/300)
            </label>
            <textarea
              id="editBio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              maxLength={300}
              className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-lg border border-gray-300 px-4 py-1.5 text-sm hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {error && (
        <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
    </section>
  );
}
