import type { ReactNode } from "react";

export function EmojiText({
  emoji,
  children,
}: {
  emoji: string;
  children: ReactNode;
}) {
  return (
    <>
      <span aria-hidden="true" className="emoji">
        {emoji}
      </span>
      {children}
    </>
  );
}
