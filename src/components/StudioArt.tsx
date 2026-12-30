import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Layers } from 'lucide-react';
import { AVATAR_AARAV_MEHTA } from '../data/seedData';

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

interface SafeIllustrationProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  fallbackTitle?: string;
}

export function SafeIllustration({
  src,
  alt,
  className = '',
  imgClassName = '',
  fallbackTitle,
}: SafeIllustrationProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`illustrative-stage flex flex-col items-center justify-center gap-2 p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="h-10 w-10 rounded-lg bg-primary-container text-on-primary-container flex items-center justify-center">
          <Layers className="w-5 h-5" />
        </div>
        {fallbackTitle && (
          <span className="text-[12px] font-medium text-on-surface-secondary">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`overflow-hidden illustrative-stage ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover illustrative-art ${imgClassName}`}
      />
    </div>
  );
}

interface UserAvatarProps {
  name: string;
  initials: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-7 w-7 text-[11px]',
  md: 'h-9 w-9 text-[12px]',
  lg: 'h-12 w-12 text-[14px]',
} as const;

export function UserAvatar({ name, initials, size = 'sm', className = '' }: UserAvatarProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-full bg-primary-container text-on-primary-container font-semibold shrink-0 ${SIZE_MAP[size]} ${className}`}
      >
        {initials}
      </span>
    );
  }

  return (
    <img
      src={AVATAR_AARAV_MEHTA}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`rounded-full object-cover object-top ring-1 ring-outline-strong/60 shrink-0 ${SIZE_MAP[size]} ${className}`}
    />
  );
}

interface IllustrativeBannerProps {
  kicker: string;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  metaItems?: string[];
  actions?: ReactNode;
  compact?: boolean;
}

export function IllustrativeBanner({
  kicker,
  title,
  description,
  imageSrc,
  imageAlt,
  metaItems,
  actions,
  compact = false,
}: IllustrativeBannerProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: EASE_OUT }}
      className="relative overflow-hidden rounded-xl border border-outline hero-drafting-card shadow-card grid grid-cols-1 lg:grid-cols-12 items-stretch"
    >
      <div className="absolute inset-x-0 top-0 h-[2px] accent-top-bar-primary opacity-80" aria-hidden="true" />
      <div
        className={`lg:col-span-7 xl:col-span-8 flex flex-col justify-center gap-2.5 ${
          compact ? 'p-5 lg:px-6 lg:py-5' : 'p-5 lg:px-7 lg:py-6'
        }`}
      >
        <div className="text-[12px] font-medium text-primary tracking-wide">{kicker}</div>
        <h1
          className={`font-headline font-bold tracking-tight text-on-surface leading-[1.16] ${
            compact ? 'text-[22px] lg:text-[26px]' : 'text-[24px] lg:text-[30px]'
          }`}
        >
          {title}
        </h1>
        <p className="text-[14px] text-on-surface-secondary leading-relaxed max-w-2xl">
          {description}
        </p>
        {metaItems && metaItems.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-on-surface-secondary pt-0.5 tabular-nums">
            {metaItems.map((item, idx) => (
              <span key={item} className="inline-flex items-center gap-2.5">
                {idx > 0 && <span aria-hidden="true" className="text-outline-strong">·</span>}
                <span>{item}</span>
              </span>
            ))}
          </div>
        )}
        {actions && <div className="flex flex-wrap items-center gap-2.5 pt-1.5">{actions}</div>}
      </div>

      <div className="lg:col-span-5 xl:col-span-4 relative min-h-[156px] lg:min-h-full border-t lg:border-t-0 lg:border-l border-outline overflow-hidden group">
        <SafeIllustration
          src={imageSrc}
          alt={imageAlt}
          fallbackTitle={title}
          className="absolute inset-0 w-full h-full"
          imgClassName="group-hover:scale-[1.03]"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-l from-transparent via-transparent to-surface/20"
          aria-hidden="true"
        />
      </div>
    </motion.section>
  );
}
