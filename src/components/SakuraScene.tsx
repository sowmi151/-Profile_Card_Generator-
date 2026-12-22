import React from 'react';

interface SakuraSceneProps {
  variant: 'form' | 'card';
  children: React.ReactNode;
}

const PETALS = [
  {left: '6%', size: 11, delay: '0s', duration: '15s', rotate: 18},
  {left: '16%', size: 8, delay: '-4s', duration: '19s', rotate: -25},
  {left: '28%', size: 13, delay: '-9s', duration: '17s', rotate: 42},
  {left: '44%', size: 9, delay: '-2s', duration: '21s', rotate: -14},
  {left: '58%', size: 12, delay: '-11s', duration: '16s', rotate: 28},
  {left: '72%', size: 10, delay: '-6s', duration: '18s', rotate: -34},
  {left: '84%', size: 13, delay: '-13s', duration: '20s', rotate: 12},
  {left: '93%', size: 8, delay: '-7s', duration: '14s', rotate: 50},
];

const STARS = [
  {top: '12%', left: '22%', size: 3, delay: '0s', duration: '3.8s'},
  {top: '18%', left: '42%', size: 2.5, delay: '1.1s', duration: '4.4s'},
  {top: '9%', left: '61%', size: 3.5, delay: '0.5s', duration: '3.5s'},
  {top: '27%', left: '14%', size: 2, delay: '2.1s', duration: '4.8s'},
  {top: '24%', left: '78%', size: 2.5, delay: '1.6s', duration: '4.1s'},
  {top: '36%', left: '89%', size: 3, delay: '0.9s', duration: '5.1s'},
];

export function SakuraScene({variant, children}: SakuraSceneProps) {
  const rightCharacterSrc =
    variant === 'form'
      ? '/assets/stickers/anime-girl-headphones.png'
      : '/assets/stickers/anime-girl-butterfly.png';

  const rightCharacterAlt =
    variant === 'form'
      ? 'Anime girl with glowing lavender headphones gazing at the moonlit sky'
      : 'Anime girl with a glowing purple butterfly hair clip in the night breeze';

  return (
    <div className="sakura-world-bg relative min-h-screen w-full overflow-x-hidden flex flex-col">
      {/* Subtle atmospheric aura pools behind characters to integrate them into the landscape */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        <div
          className="absolute -bottom-24 -left-16 h-[520px] w-[480px] rounded-full opacity-45 blur-[110px]"
          style={{
            background:
              'radial-gradient(circle, rgba(102,80,200,0.68) 0%, rgba(48,32,107,0.18) 60%, transparent 100%)',
          }}
        />
        <div
          className="absolute -bottom-24 -right-16 h-[520px] w-[480px] rounded-full opacity-45 blur-[110px]"
          style={{
            background:
              'radial-gradient(circle, rgba(230,167,245,0.52) 0%, rgba(102,80,200,0.22) 60%, transparent 100%)',
          }}
        />
      </div>

      {/* Twinkling stars */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        {STARS.map((star, index) => (
          <span
            key={index}
            className="animate-star absolute rounded-full bg-[#F8F4FF]"
            style={{
              top: star.top,
              left: star.left,
              width: `${star.size}px`,
              height: `${star.size}px`,
              animationDelay: star.delay,
              animationDuration: star.duration,
              boxShadow: '0 0 10px 2px rgba(230, 167, 245, 0.85)',
            }}
          />
        ))}
      </div>

      {/* Floating cherry blossom petals */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-10"
      >
        {PETALS.map((petal, index) => (
          <span
            key={index}
            className="animate-petal absolute top-0 rounded-tl-full rounded-br-full"
            style={{
              left: petal.left,
              width: `${petal.size}px`,
              height: `${petal.size * 0.72}px`,
              background:
                'linear-gradient(135deg, rgba(248,244,255,0.92) 0%, rgba(230,167,245,0.84) 65%, rgba(165,139,238,0.6) 100%)',
              boxShadow: '0 0 10px rgba(230, 167, 245, 0.55)',
              animationDelay: petal.delay,
              animationDuration: petal.duration,
              transform: `rotate(${petal.rotate}deg)`,
            }}
          />
        ))}
      </div>

      {/* Subtle drifting glowing butterfly from sticker sheet */}
      <img
        src="/assets/stickers/butterfly-glow.png"
        alt=""
        aria-hidden="true"
        className="animate-butterfly pointer-events-none fixed top-[22%] left-[12%] z-10 hidden lg:block w-14 opacity-75 select-none character-subtle-glow"
      />

      {/* Left anime character naturally blended into the moonlit scenery */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 left-0 z-10 select-none flex items-end"
      >
        <img
          src="/assets/stickers/anime-boy.png"
          alt="Dark-haired anime boy gazing toward the moonlit sakura sky"
          className="character-blend-left animate-breath object-contain object-bottom
            w-[170px] opacity-35 -translate-x-10
            sm:w-[220px] sm:opacity-45 sm:-translate-x-8
            lg:w-[320px] lg:opacity-90 lg:-translate-x-4
            xl:w-[385px] xl:translate-x-2"
        />
      </div>

      {/* Right anime character naturally blended into the moonlit scenery */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 right-0 z-10 select-none flex items-end justify-end"
      >
        <img
          src={rightCharacterSrc}
          alt={rightCharacterAlt}
          className="character-blend-right animate-breath object-contain object-bottom
            w-[180px] opacity-35 translate-x-10
            sm:w-[235px] sm:opacity-45 sm:translate-x-8
            lg:w-[345px] lg:opacity-90 lg:translate-x-4
            xl:w-[415px] xl:-translate-x-2"
          style={{animationDelay: '-2.6s'}}
        />
      </div>

      {/* Peaceful sleeping cat accent on wide screens */}
      {variant === 'form' && (
        <img
          src="/assets/stickers/sleeping-cat.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none fixed bottom-2 left-[19%] z-10 hidden 2xl:block w-28 opacity-85 select-none character-subtle-glow"
        />
      )}

      {/* Subtle chibi companion on card page wide screens */}
      {variant === 'card' && (
        <img
          src="/assets/stickers/anime-chibi-girl.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none fixed bottom-0 left-[21%] z-10 hidden 2xl:block w-36 opacity-80 select-none character-blend-left"
        />
      )}

      {/* Soft bottom mist gradient to anchor blended characters into the scene */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 h-28 z-10"
        style={{
          background:
            'linear-gradient(to top, rgba(24, 15, 56, 0.72) 0%, rgba(36, 27, 77, 0.18) 55%, transparent 100%)',
        }}
      />

      {/* Foreground interactive content */}
      <main className="relative z-20 flex-1 flex flex-col items-center justify-center px-4 py-10 sm:px-6 sm:py-12">
        {children}
      </main>
    </div>
  );
}
