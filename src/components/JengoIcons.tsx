import React from "react";
import { ToolId } from "../types/jenga";

interface IconProps {
  className?: string;
}

/** Flat, line-based construction-motif icons per Jengo AI Design Language v1.0 */
export function ToolMotifIcon({
  id,
  className = "w-5 h-5",
}: {
  id: ToolId;
  className?: string;
}) {
  switch (id) {
    case "overview":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
          <rect x="3" y="3" width="8" height="8" />
          <rect x="13" y="3" width="8" height="8" />
          <rect x="3" y="13" width="8" height="8" />
          <rect x="13" y="13" width="8" height="8" fill="#FFD100" />
        </svg>
      );
    case "promptsoko":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
          <path d="M3 9h18v11H3z" />
          <path d="M3 9l2-5h14l2 5" />
          <path d="M9 14h6v6H9z" />
        </svg>
      );
    case "safarilearn":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
          <path d="M4 18h16" />
          <path d="M6 18V12h4v6" />
          <path d="M10 18V8h4v10" />
          <path d="M14 18V4h4v14" />
        </svg>
      );
    case "jengaprompts":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
          <rect x="3" y="4" width="18" height="5" />
          <rect x="3" y="10" width="12" height="5" />
          <rect x="3" y="16" width="18" height="4" />
        </svg>
      );
    case "thumbnailsafi":
    case "vizprompts":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
          <rect x="3" y="4" width="13" height="12" />
          <rect x="8" y="8" width="13" height="12" fill="#FAF9F5" />
          <path d="M11 16l3-3 2 2 3-4" />
        </svg>
      );
    case "workflowstacks":
    case "jengacontext":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
          <path d="M4 6h16M4 12h16M4 18h10" />
          <rect x="16" y="15" width="4" height="5" />
        </svg>
      );
    case "vibeshare":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
          <path d="M12 3v12" />
          <path d="M7 8l5-5 5 5" />
          <path d="M4 15v5h16v-5" />
        </svg>
      );
    case "bookshare":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
          <path d="M4 4h7v16H4z" />
          <path d="M11 4h9v16h-9z" />
          <path d="M14 9h3" />
        </svg>
      );
    case "jengaui":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
          <rect x="3" y="4" width="18" height="16" />
          <path d="M3 9h18" />
          <path d="M9 9v11" />
        </svg>
      );
    case "bunifuagent":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
          <path d="M4 15a8 8 0 0116 0" />
          <path d="M2 15h20" />
          <path d="M12 7V4" />
          <path d="M7 19h10" />
        </svg>
      );
    case "datamambo":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
          <path d="M3 20h18" />
          <path d="M6 20v-6h3v6" />
          <path d="M11 20V9h3v11" />
          <path d="M16 20V5h3v15" />
        </svg>
      );
    case "kahawapay":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
          <path d="M4 8h13v8a4 4 0 01-4 4H8a4 4 0 01-4-4V8z" />
          <path d="M17 10h2a2 2 0 010 4h-2" />
          <path d="M8 4v2M12 4v2" />
        </svg>
      );
    case "postiflow":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
          <rect x="3" y="4" width="6" height="6" />
          <rect x="15" y="4" width="6" height="6" />
          <rect x="9" y="14" width="6" height="6" />
          <path d="M9 7h6M6 10v7h3M18 10v7h-3" />
        </svg>
      );
  }
}

export function CraneMark({ className = "w-6 h-6" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M5 21V3h14" />
      <path d="M5 8l5-5" />
      <path d="M16 3v7" />
      <rect x="13" y="10" width="6" height="5" />
      <path d="M2 21h8" />
    </svg>
  );
}
