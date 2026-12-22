import React, {useEffect, useState} from 'react';
import {AlertCircle, CheckCircle2, ImageIcon, Loader2, Sparkles} from 'lucide-react';
import {SakuraScene} from './SakuraScene';
import {
  DRAFT_STORAGE_KEY,
  MAX_BIO_LENGTH,
  PROFILE_STORAGE_KEY,
  isSafeHttpsUrl,
  type ProfileApiResponse,
  type ProfileData,
  type ProfileFieldErrors,
} from '../types/profile';

interface ProfileFormPageProps {
  onSuccess: (profile: ProfileData) => void;
}

export function ProfileFormPage({onSuccess}: ProfileFormPageProps) {
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [errors, setErrors] = useState<ProfileFieldErrors>({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successToast, setSuccessToast] = useState('');
  const [previewOk, setPreviewOk] = useState(false);

  // Restore saved draft when user clicks Back / Edit Profile
  useEffect(() => {
    try {
      const savedDraft = sessionStorage.getItem(DRAFT_STORAGE_KEY);
      if (savedDraft) {
        const parsed = JSON.parse(savedDraft) as Partial<ProfileData>;
        if (typeof parsed.name === 'string') setName(parsed.name);
        if (typeof parsed.bio === 'string') setBio(parsed.bio);
        if (typeof parsed.image_url === 'string') setImageUrl(parsed.image_url);
      }
    } catch {
      // Ignore invalid draft JSON
    }
  }, []);

  // Save draft seamlessly as the user edits
  useEffect(() => {
    try {
      sessionStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({name, bio, image_url: imageUrl}),
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [name, bio, imageUrl]);

  const trimmedImageUrl = imageUrl.trim();
  const hasHttpsPreviewCandidate = isSafeHttpsUrl(trimmedImageUrl);

  useEffect(() => {
    setPreviewOk(false);
  }, [trimmedImageUrl]);

  const bioLength = bio.length;
  const bioOverLimit = bioLength > MAX_BIO_LENGTH;
  const bioNearLimit = bioLength >= MAX_BIO_LENGTH - 20 && !bioOverLimit;

  const clearFieldError = (field: keyof ProfileFieldErrors) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = {...prev};
      delete next[field];
      return next;
    });
    if (formError) setFormError('');
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');
    setErrors({});
    setSuccessToast('');
    setIsSubmitting(true);

    try {
      const response = await fetch('/profile', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          name,
          bio,
          image_url: imageUrl,
        }),
      });

      const data = (await response.json().catch(() => null)) as ProfileApiResponse | null;

      if (!response.ok || !data || !data.ok) {
        if (data?.errors) {
          setErrors(data.errors);
        }
        setFormError(
          data?.error || 'Please review the highlighted fields and try again.',
        );
        return;
      }

      const validatedProfile: ProfileData = data.profile ?? {
        name: data.name ?? '',
        bio: data.bio ?? '',
        image_url: data.image_url ?? '',
        created_at: data.created_at,
      };

      sessionStorage.setItem(
        PROFILE_STORAGE_KEY,
        JSON.stringify(validatedProfile),
      );
      sessionStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          name: validatedProfile.name,
          bio: validatedProfile.bio,
          image_url: validatedProfile.image_url,
        }),
      );

      setSuccessToast('Profile card created! Opening your card...');
      window.setTimeout(() => {
        onSuccess(validatedProfile);
      }, 520);
    } catch {
      setFormError(
        'Could not reach the server. Please check your connection and try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SakuraScene variant="form">
      <div className="w-full max-w-[490px] flex flex-col items-center">
        {/* Header */}
        <header className="text-center mb-7 px-2">
          <h1 className="font-display title-glow text-[clamp(2rem,4vw,2.7rem)] font-bold leading-tight tracking-tight text-[#F8F4FF] text-balance">
            User Profile Card Generator
          </h1>
          <p className="mt-2.5 text-[15px] font-medium text-[#E9DCFF]/90 tracking-[0.01em]">
            Create your beautiful profile card ✨
          </p>
        </header>

        {/* Central Frosted Glass Form */}
        <section
          aria-label="Profile details form"
          className="glass-panel w-full rounded-[28px] p-6 sm:p-8"
        >
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* General Server Error Alert */}
            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-2xl border border-[#F9A8D4]/55 bg-[#4C1A42]/65 px-4 py-3 text-sm text-[#FCE7F3]"
              >
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-[#F9A8D4]" />
                <span>{formError}</span>
              </div>
            )}

            {/* Success Toast Banner */}
            {successToast && (
              <div
                role="status"
                className="flex items-center gap-2.5 rounded-2xl border border-[#E6A7F5]/60 bg-[#3B2670]/80 px-4 py-3 text-sm font-medium text-[#F8F4FF]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#E6A7F5]" />
                <span>{successToast}</span>
              </div>
            )}

            {/* 1. Name Field */}
            <div>
              <label
                htmlFor="profile-name"
                className="block text-[13.5px] font-semibold text-[#F8F4FF] mb-2 tracking-[0.01em]"
              >
                Name <span className="text-[#E6A7F5]">*</span>
              </label>
              <input
                id="profile-name"
                name="name"
                type="text"
                required
                autoComplete="name"
                placeholder="e.g. Akira Takahashi"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  clearFieldError('name');
                }}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'name-error' : undefined}
                className={`glass-input w-full rounded-2xl px-4 py-3 text-[15px] ${
                  errors.name ? 'glass-input-error' : ''
                }`}
              />
              {errors.name && (
                <p
                  id="name-error"
                  className="mt-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-[#FBCFE8]"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#F9A8D4]" />
                  <span>{errors.name}</span>
                </p>
              )}
            </div>

            {/* 2. Bio Field with Live Counter */}
            <div>
              <div className="flex items-baseline justify-between mb-2">
                <label
                  htmlFor="profile-bio"
                  className="text-[13.5px] font-semibold text-[#F8F4FF] tracking-[0.01em]"
                >
                  Bio <span className="text-[#E6A7F5]">*</span>
                </label>
                <span
                  aria-live="polite"
                  className={`font-mono-counter text-xs font-medium transition-colors ${
                    bioOverLimit
                      ? 'text-[#F9A8D4]'
                      : bioNearLimit
                        ? 'text-[#E6A7F5]'
                        : 'text-[#C9B8F7]'
                  }`}
                >
                  {bioLength} / {MAX_BIO_LENGTH}
                </span>
              </div>
              <textarea
                id="profile-bio"
                name="bio"
                required
                rows={3}
                placeholder="Share a short line about yourself under the moonlit sky..."
                value={bio}
                onChange={(e) => {
                  setBio(e.target.value);
                  clearFieldError('bio');
                }}
                aria-invalid={Boolean(errors.bio || bioOverLimit)}
                aria-describedby={errors.bio ? 'bio-error' : 'bio-helper'}
                className={`glass-input w-full resize-none rounded-2xl px-4 py-3 text-[15px] leading-relaxed ${
                  errors.bio || bioOverLimit ? 'glass-input-error' : ''
                }`}
              />
              {errors.bio ? (
                <p
                  id="bio-error"
                  className="mt-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-[#FBCFE8]"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#F9A8D4]" />
                  <span>{errors.bio}</span>
                </p>
              ) : (
                <p
                  id="bio-helper"
                  className="mt-1.5 text-[12px] text-[#D8CAFA]/75"
                >
                  Text is displayed safely as plain text on your card.
                </p>
              )}
            </div>

            {/* 3. Image URL Field */}
            <div>
              <label
                htmlFor="profile-image-url"
                className="block text-[13.5px] font-semibold text-[#F8F4FF] mb-2 tracking-[0.01em]"
              >
                Image URL <span className="text-[#E6A7F5]">*</span>
              </label>
              <div className="relative flex items-center">
                <input
                  id="profile-image-url"
                  name="image_url"
                  type="url"
                  required
                  placeholder="https://example.com/your-photo.jpg"
                  value={imageUrl}
                  onChange={(e) => {
                    setImageUrl(e.target.value);
                    clearFieldError('image_url');
                  }}
                  aria-invalid={Boolean(errors.image_url)}
                  aria-describedby={
                    errors.image_url ? 'image-url-error' : 'image-url-helper'
                  }
                  className={`glass-input w-full rounded-2xl px-4 py-3 pr-14 text-[15px] ${
                    errors.image_url ? 'glass-input-error' : ''
                  }`}
                />
                <div className="pointer-events-none absolute right-2.5 flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-[#A58BEE]/35 bg-[#241B4D]/80">
                  {hasHttpsPreviewCandidate ? (
                    <>
                      <img
                        src={trimmedImageUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        onLoad={() => setPreviewOk(true)}
                        onError={() => setPreviewOk(false)}
                        className={`h-full w-full object-cover transition-opacity ${
                          previewOk ? 'opacity-100' : 'opacity-0'
                        }`}
                      />
                      {!previewOk && (
                        <ImageIcon className="absolute h-4 w-4 text-[#A58BEE]/75" />
                      )}
                    </>
                  ) : (
                    <ImageIcon className="h-4 w-4 text-[#A58BEE]/70" />
                  )}
                </div>
              </div>
              {errors.image_url ? (
                <p
                  id="image-url-error"
                  className="mt-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-[#FBCFE8]"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#F9A8D4]" />
                  <span>{errors.image_url}</span>
                </p>
              ) : (
                <p
                  id="image-url-helper"
                  className="mt-1.5 text-[12px] text-[#D8CAFA]/75"
                >
                  Must start with https://
                </p>
              )}
            </div>

            {/* 4. Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || Boolean(successToast)}
              className="btn-sakura-primary mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-[15.5px] font-semibold tracking-[0.01em] whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6A7F5]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Creating Card...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Create Card</span>
                </>
              )}
            </button>
          </form>
        </section>
      </div>
    </SakuraScene>
  );
}
