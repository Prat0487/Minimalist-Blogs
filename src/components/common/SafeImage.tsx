"use client";

import Image, { type ImageProps } from 'next/image';
import { ImageOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

type SafeImageProps = Omit<ImageProps, 'src'> & {
  src: string;
  fallbackClassName?: string;
};

export default function SafeImage({
  src,
  alt,
  className,
  fallbackClassName,
  ...props
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const trimmed = src?.trim() || '';
  const isValid =
    trimmed.startsWith('/') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:image/');

  if (!isValid || failed) {
    return (
      <div
        className={cn(
          'flex flex-col items-center justify-center bg-gradient-to-br from-secondary via-muted to-secondary/70 text-muted-foreground',
          props.fill ? 'absolute inset-0' : 'w-full h-full',
          fallbackClassName
        )}
        role="img"
        aria-label={alt || 'Article cover'}
      >
        <ImageOff className="h-8 w-8 opacity-60 mb-1.5" />
        <span className="text-xs opacity-75">Image unavailable</span>
      </div>
    );
  }

  const isExternal = trimmed.startsWith('http://') || trimmed.startsWith('https://');

  return (
    <Image
      {...props}
      src={trimmed}
      alt={alt}
      unoptimized={isExternal || trimmed.startsWith('data:image/')}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
