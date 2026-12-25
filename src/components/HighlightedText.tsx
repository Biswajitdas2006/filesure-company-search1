import { getHighlightSegments } from '../utils/normalizeSearch';

interface HighlightedTextProps {
  text: string;
  query: string;
  highlightClassName?: string;
}

/**
 * Safely renders matched query portions using React elements and <mark> tags.
 * Never uses dangerouslySetInnerHTML.
 */
export function HighlightedText({
  text,
  query,
  highlightClassName = 'rounded-xs bg-sage-mark px-0.5 text-navy-950 font-semibold',
}: HighlightedTextProps) {
  const segments = getHighlightSegments(text, query);

  if (segments.length === 1 && !segments[0].highlighted) {
    return <>{text}</>;
  }

  return (
    <>
      {segments.map((segment, index) =>
        segment.highlighted ? (
          <mark key={index} className={highlightClassName}>
            {segment.text}
          </mark>
        ) : (
          <span key={index}>{segment.text}</span>
        ),
      )}
    </>
  );
}
