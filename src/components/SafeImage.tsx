import React, { useEffect, useState } from "react";
import { ImageOff } from "lucide-react";

interface SafeImageProps {
  src?: string;
  alt: string;
  fallbackTitle?: string;
  className?: string;
}

export function SafeImage({
  src,
  alt,
  fallbackTitle,
  className = "w-full h-full object-cover",
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div className="w-full h-full bg-[#FFF6C9]/45 flex flex-col items-center justify-center p-4 text-center gap-2">
        <ImageOff className="w-6 h-6 text-[#6B6A63]" />
        <span className="font-mono text-[11px] text-[#6B6A63] uppercase tracking-[0.06em] line-clamp-2">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
