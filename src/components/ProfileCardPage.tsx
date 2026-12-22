import {useState} from 'react';
import {ArrowLeft, BadgeCheck, ImageOff, Plus} from 'lucide-react';
import {SakuraScene} from './SakuraScene';
import {isSafeHttpsUrl, type ProfileData} from '../types/profile';

interface ProfileCardPageProps {
  profile: ProfileData;
  onEdit: () => void;
  onCreateAnother: () => void;
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '✦';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function ProfileCardPage({
  profile,
  onEdit,
  onCreateAnother,
}: ProfileCardPageProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const canRenderImage = isSafeHttpsUrl(profile.image_url) && !imageFailed;

  return (
    <SakuraScene variant="card">
      <div className="w-full max-w-[420px] flex flex-col items-center animate-card-reveal">
        {/* Quiet page heading */}
        <header className="text-center mb-6">
          <h1 className="font-display title-glow text-[clamp(1.75rem,3.4vw,2.25rem)] font-bold tracking-tight text-[#F8F4FF]">
            Your Profile Card
          </h1>
          <p className="mt-1.5 text-sm text-[#E9DCFF]/85">
            Validated &amp; crafted under the moonlit sakura sky
          </p>
        </header>

        {/* Vertical Portrait Glass Profile Card */}
        <article
          aria-label={`Profile card for ${profile.name}`}
          className="profile-card-shell relative w-full max-w-[372px] aspect-[3/4] overflow-hidden rounded-[30px] bg-[#241B4D]"
        >
          {/* User-submitted image or graceful fallback */}
          {canRenderImage ? (
            <img
              src={profile.image_url}
              alt={`${profile.name}'s profile portrait`}
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          ) : (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center px-6 pb-28 text-center"
              style={{
                background:
                  'linear-gradient(155deg, #30206B 0%, #6650C8 52%, #241B4D 100%)',
              }}
            >
              <div className="flex h-24 w-24 items-center justify-center rounded-full border border-[#F8F4FF]/40 bg-[#F8F4FF]/12 font-display text-3xl font-bold text-[#F8F4FF] shadow-[0_0_32px_rgba(230,167,245,0.35)]">
                {getInitials(profile.name)}
              </div>
              <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-[#E9DCFF]/85">
                <ImageOff className="h-3.5 w-3.5 text-[#E6A7F5]" />
                <span>Image preview unavailable from host</span>
              </div>
            </div>
          )}

          {/* Subtle top purple glow sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-28"
            style={{
              background:
                'linear-gradient(180deg, rgba(48,32,107,0.42) 0%, transparent 100%)',
            }}
          />

          {/* Bottom dark transparent scrim for high-contrast typography */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[54%]"
            style={{
              background:
                'linear-gradient(to top, rgba(22,14,52,0.96) 0%, rgba(36,27,77,0.82) 48%, rgba(48,32,107,0.28) 78%, transparent 100%)',
            }}
          />

          {/* Card footer text content (plain text rendering — zero innerHTML) */}
          <div className="relative z-10 flex h-full flex-col justify-end p-6 sm:p-7">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-[1.75rem] font-bold leading-tight text-[#F8F4FF] break-words drop-shadow-[0_2px_14px_rgba(165,139,238,0.45)]">
                {profile.name}
              </h2>
              <BadgeCheck
                aria-label="Validated profile"
                className="h-6 w-6 shrink-0 text-[#E6A7F5] drop-shadow-[0_0_10px_rgba(230,167,245,0.75)]"
              />
            </div>

            <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#EFE8FF]/92 whitespace-pre-wrap break-words">
              {profile.bio}
            </p>
          </div>
        </article>

        {/* Action Buttons */}
        <div className="mt-7 flex w-full max-w-[372px] flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onEdit}
            className="btn-sakura-secondary flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6A7F5]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Edit Profile</span>
          </button>

          <button
            type="button"
            onClick={onCreateAnother}
            className="btn-sakura-primary flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6A7F5]"
          >
            <Plus className="h-4 w-4" />
            <span>Create Another</span>
          </button>
        </div>
      </div>
    </SakuraScene>
  );
}
