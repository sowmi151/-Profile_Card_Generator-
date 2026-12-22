export const MAX_BIO_LENGTH = 160;
export const MAX_NAME_LENGTH = 60;

export const PROFILE_STORAGE_KEY = 'sakura_validated_profile_card';
export const DRAFT_STORAGE_KEY = 'sakura_profile_draft';

export interface ProfileData {
  name: string;
  bio: string;
  image_url: string;
  created_at?: string;
}

export interface ProfileFieldErrors {
  name?: string;
  bio?: string;
  image_url?: string;
}

export interface ProfileApiResponse {
  ok: boolean;
  name?: string;
  bio?: string;
  image_url?: string;
  profile?: ProfileData;
  created_at?: string;
  error?: string;
  errors?: ProfileFieldErrors;
}

export function isSafeHttpsUrl(value: string): boolean {
  if (!value.startsWith('https://')) {
    return false;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}
