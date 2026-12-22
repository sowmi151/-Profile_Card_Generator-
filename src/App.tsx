import {useCallback, useEffect, useState} from 'react';
import {ProfileCardPage} from './components/ProfileCardPage';
import {ProfileFormPage} from './components/ProfileFormPage';
import {
  DRAFT_STORAGE_KEY,
  PROFILE_STORAGE_KEY,
  isSafeHttpsUrl,
  type ProfileData,
} from './types/profile';

type AppRoute = 'form' | 'card';

function readStoredProfile(): ProfileData | null {
  try {
    const raw = sessionStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ProfileData>;
    if (
      typeof parsed.name !== 'string' ||
      !parsed.name.trim() ||
      typeof parsed.bio !== 'string' ||
      !parsed.bio.trim() ||
      typeof parsed.image_url !== 'string' ||
      !isSafeHttpsUrl(parsed.image_url)
    ) {
      return null;
    }
    return {
      name: parsed.name,
      bio: parsed.bio,
      image_url: parsed.image_url,
      created_at:
        typeof parsed.created_at === 'string' ? parsed.created_at : undefined,
    };
  } catch {
    return null;
  }
}

function getRouteFromPath(): AppRoute {
  return window.location.pathname.endsWith('/card.html') ? 'card' : 'form';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => getRouteFromPath());
  const [profile, setProfile] = useState<ProfileData | null>(() =>
    readStoredProfile(),
  );

  const navigate = useCallback((nextRoute: AppRoute, replace = false) => {
    const targetPath = nextRoute === 'card' ? '/card.html' : '/';
    if (window.location.pathname !== targetPath) {
      if (replace) {
        window.history.replaceState({}, '', targetPath);
      } else {
        window.history.pushState({}, '', targetPath);
      }
    }
    setRoute(nextRoute);
  }, []);

  // Redirect directly from /card.html back to Page 1 if no validated profile exists
  useEffect(() => {
    if (route === 'card') {
      const stored = profile ?? readStoredProfile();
      if (!stored) {
        navigate('form', true);
      } else if (!profile) {
        setProfile(stored);
      }
    }
  }, [route, profile, navigate]);

  // Keep in sync with browser Back / Forward buttons
  useEffect(() => {
    const onPopState = () => {
      const next = getRouteFromPath();
      const stored = readStoredProfile();
      if (next === 'card' && !stored) {
        navigate('form', true);
        return;
      }
      if (stored) {
        setProfile(stored);
      }
      setRoute(next);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [navigate]);

  const handleSuccess = useCallback(
    (validatedProfile: ProfileData) => {
      setProfile(validatedProfile);
      navigate('card');
    },
    [navigate],
  );

  const handleEdit = useCallback(() => {
    navigate('form');
  }, [navigate]);

  const handleCreateAnother = useCallback(() => {
    try {
      sessionStorage.removeItem(PROFILE_STORAGE_KEY);
      sessionStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setProfile(null);
    navigate('form');
  }, [navigate]);

  if (route === 'card' && profile) {
    return (
      <ProfileCardPage
        profile={profile}
        onEdit={handleEdit}
        onCreateAnother={handleCreateAnother}
      />
    );
  }

  return <ProfileFormPage onSuccess={handleSuccess} />;
}
