import { useState } from 'react'
import { cn } from '@/lib/utils'

interface EvidenceImageProps {
  /** Image URL; when empty or failing to load, a textured placeholder is shown. */
  src?: string
  alt?: string
  /** Used to render the initial-letter placeholder and a sensible alt. */
  title: string
  /** Size of the placeholder initial (a Tailwind text size, e.g. "text-6xl"). */
  initialClassName?: string
  className?: string
}

/**
 * A case-file "evidence photo" image.
 *
 * Falls back to a textured initial-letter placeholder both when `src` is absent
 * and when the image fails to load (Steam CDN block / 404), so a broken image
 * never renders as a browser's default broken-icon.
 */
export function EvidenceImage({
  src,
  alt,
  title,
  initialClassName = 'text-6xl',
  className,
}: EvidenceImageProps) {
  const [failed, setFailed] = useState(false)
  const showImage = Boolean(src) && !failed

  return (
    <div className={cn('relative h-full w-full overflow-hidden bg-card', className)}>
      {showImage ? (
        <img
          src={src}
          alt={alt ?? `${title} evidence`}
          className="h-full w-full object-cover"
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <>
          <div className="absolute inset-0 bg-gradient-to-br from-muted to-card" />
          <div className="absolute inset-0 bg-grid-faint opacity-50" />
          <div className="absolute inset-0 bg-scanlines" />
          <span
            className={cn(
              'absolute inset-0 grid place-items-center font-display font-bold text-foreground/10',
              initialClassName,
            )}
          >
            {title.charAt(0)}
          </span>
        </>
      )}
    </div>
  )
}
