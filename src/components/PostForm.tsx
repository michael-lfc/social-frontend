import { useState, type ChangeEvent, type FormEvent } from 'react';
import { getErrorMessage } from '../api/errors';
import { createPost } from '../api/posts';
import { useAuth } from '../context/useAuth';
import type { Post } from '../types/api';
import { compressImage } from '../utils/images';
import Avatar from './Avatar';

const MAX_IMAGES = 4;

// Photos are shrunk before upload, so big originals are fine to pick
const MAX_ORIGINAL_MB = 25;

// Vercel rejects requests over 4.5 MB, so everything together stays under 4 MB
const MAX_TOTAL_UPLOAD_BYTES = 4 * 1024 * 1024;

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

interface SelectedImage {
  file: File;
  previewUrl: string;
}

interface PostFormProps {
  onCreated: (post: Post) => void;
}

export default function PostForm({ onCreated }: PostFormProps) {
  const { user } = useAuth();

  const [content, setContent] = useState('');
  const [images, setImages] = useState<SelectedImage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function handleFilesChosen(e: ChangeEvent<HTMLInputElement>) {
    const chosen = Array.from(e.target.files ?? []);

    // Reset the input so the same file can be chosen again later
    e.target.value = '';
    setError(null);

    const accepted: SelectedImage[] = [];

    for (const file of chosen) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError(`${file.name}: only JPEG, PNG, WEBP or GIF images are allowed`);
        continue;
      }

      if (file.size > MAX_ORIGINAL_MB * 1024 * 1024) {
        setError(`${file.name} is bigger than ${MAX_ORIGINAL_MB} MB`);
        continue;
      }

      accepted.push({ file, previewUrl: URL.createObjectURL(file) });
    }

    // Only keep as many as there is room for
    const room = MAX_IMAGES - images.length;
    const toAdd = accepted.slice(0, room);
    const tooMany = accepted.slice(room);

    for (const item of tooMany) {
      URL.revokeObjectURL(item.previewUrl);
    }

    if (tooMany.length > 0) {
      setError(`You can attach up to ${MAX_IMAGES} images`);
    }

    setImages([...images, ...toAdd]);
  }

  function handleRemoveImage(index: number) {
    URL.revokeObjectURL(images[index].previewUrl);
    setImages(images.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!content.trim() && images.length === 0) {
      setError('Write something or add a picture first');
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      // Shrink the photos first, then check that everything fits in one request
      const files = await Promise.all(
        images.map((image) => compressImage(image.file)),
      );

      const totalBytes = files.reduce((sum, file) => sum + file.size, 0);
      if (totalBytes > MAX_TOTAL_UPLOAD_BYTES) {
        setError(
          'These pictures are too large to upload together. Remove one or choose smaller ones.',
        );
        return;
      }

      const post = await createPost(content.trim(), files);

      // Free the memory used by the previews, then clear the form
      for (const image of images) {
        URL.revokeObjectURL(image.previewUrl);
      }
      setContent('');
      setImages([]);

      onCreated(post);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (!user) return null;

  return (
    <form onSubmit={handleSubmit} className="rounded-xl bg-white p-4 shadow">
      <div className="flex gap-3">
        <Avatar user={user} />
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={`What's on your mind, ${user.firstName}?`}
          rows={3}
          maxLength={5000}
          className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
        />
      </div>

      {images.length > 0 && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          {images.map((image, index) => (
            <div key={image.previewUrl} className="relative">
              <img
                src={image.previewUrl}
                alt="Selected"
                className="h-40 w-full rounded-lg object-cover"
              />
              <button
                type="button"
                onClick={() => handleRemoveImage(index)}
                aria-label="Remove image"
                className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {error && (
        <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-3 flex items-center justify-between">
        <label
          className={`cursor-pointer rounded-lg border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50 ${
            images.length >= MAX_IMAGES ? 'pointer-events-none opacity-50' : ''
          }`}
        >
          Add photos ({images.length}/{MAX_IMAGES})
          <input
            type="file"
            multiple
            accept={ALLOWED_TYPES.join(',')}
            onChange={handleFilesChosen}
            className="hidden"
          />
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-blue-600 px-5 py-1.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {submitting ? 'Posting...' : 'Post'}
        </button>
      </div>
    </form>
  );
}
