"use client";

/**
 * Renders an icon from the Bonfire design-system sprite.
 * Available ids: community, newsfeed, recos, ask-ai, profile, messages,
 * directory, events, amenities, approval, filehub, dues, violations,
 * finances, community-info, notifications
 */

export type BonfireIconId =
  | "community"
  | "newsfeed"
  | "recos"
  | "ask-ai"
  | "profile"
  | "messages"
  | "directory"
  | "events"
  | "amenities"
  | "approval"
  | "filehub"
  | "dues"
  | "violations"
  | "finances"
  | "community-info"
  | "notifications";

interface BonfireIconProps {
  id: BonfireIconId;
  size?: number;
  className?: string;
}

export function BonfireIcon({ id, size = 18, className = "" }: BonfireIconProps) {
  return (
    <svg
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <use
        href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/bonfire-icons-sprite.svg#icon-${id}`}
      />
    </svg>
  );
}
