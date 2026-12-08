import { useEffect, useState } from 'react'

type FoodImageProps = {
  src: string | null
  alt: string
  priority?: boolean
  className?: string
}

export function FoodImage({ src, alt, priority = false, className }: FoodImageProps) {
  const [failed, setFailed] = useState(src == null)

  useEffect(() => {
    setFailed(src == null)
  }, [src])

  return (
    <div className={className ? `media ${className}` : 'media'}>
      {failed || !src ? (
        <div className="media-fallback" />
      ) : (
        <img
          src={src}
          alt={alt}
          width={800}
          height={600}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'low'}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  )
}
