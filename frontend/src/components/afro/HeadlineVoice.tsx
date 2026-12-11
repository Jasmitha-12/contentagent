import React from "react";

interface HeadlineVoiceProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  className?: string;
}

/**
 * Poster headline voice: alternates Light (200) and Bold (700) weights across
 * words/segments inside the same phrase, with slightly tight tracking (-0.02em).
 */
export function HeadlineVoice({
  text,
  as: Tag = "h2",
  className = "",
}: HeadlineVoiceProps) {
  const parts = text.split(/(\s+)/);
  let wordIndex = 0;

  return (
    <Tag className={`font-sans tracking-[-0.02em] text-cream ${className}`}>
      {parts.map((part, i) => {
        if (/^\s+$/.test(part)) {
          return <React.Fragment key={i}>{part}</React.Fragment>;
        }
        const isBold = wordIndex % 2 === 1;
        wordIndex += 1;
        return (
          <span key={i} className={isBold ? "font-bold" : "font-extralight"}>
            {part}
          </span>
        );
      })}
    </Tag>
  );
}
