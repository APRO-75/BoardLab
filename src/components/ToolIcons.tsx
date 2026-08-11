import type { SVGProps } from "react";

export function EraserIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <polygon points="5,19 13,19 19,13 11,13" fill="#00000025" />
      <polygon points="4,16 11,18 19,10 12,8" fill="#e6e6e6" />
      <polygon points="4,16 11,18 11,14 4,12" fill="#cccccc" />
      <polygon points="4,12 11,14 19,6 12,4" fill="#ff7597" />
      <polygon points="4,12 11,14 11,18 4,16" fill="#e64d73" stroke="#b32445" strokeWidth="0.5" />
      <polygon points="11,14 19,6 19,10 11,18" fill="#d93b60" stroke="#b32445" strokeWidth="0.5" />
      <polygon points="4,12 12,4 19,6 11,14" fill="#ff99b2" stroke="#cc3355" strokeWidth="0.5" />
    </svg>
  );
}

export function BoxSelectIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="1.5" stroke="#2177ce" strokeWidth="1.5" strokeDasharray="3 3" />
      <rect x="14" y="14" width="7" height="7" fill="#2177ce" rx="1" />
    </svg>
  );
}

export function BucketIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Tilted Paint Bucket (XP MS Paint Style) */}
      <path d="M6 13L13 6L18 11L11 18L6 13Z" fill="#3a86ff" stroke="#1d4ed8" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M13 6L16 3L21 8L18 11L13 6Z" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="1.2" />
      <path d="M10 4C7 4 4 7 4 10" stroke="#333333" strokeWidth="1.5" strokeLinecap="round" />
      {/* Paint Drop */}
      <path d="M4 17C4 17 2 19 2 20.5C2 21.3 2.7 22 3.5 22C4.3 22 5 21.3 5 20.5C5 19 4 17 4 17Z" fill="#3a86ff" />
    </svg>
  );
}

export function PencilIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M16.5 3.5L20.5 7.5L7 21H3V17L16.5 3.5Z" fill="#ffcc00" stroke="#b38f00" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M14 6L18 10" stroke="#b38f00" strokeWidth="1.5" />
      <path d="M3 21L7 17L5 15L3 21Z" fill="#333333" />
      <path d="M16.5 3.5L18 2L20.5 4.5L19 6L16.5 3.5Z" fill="#ff8080" stroke="#cc3333" strokeWidth="1" />
    </svg>
  );
}

export function BrushIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M18 3L21 6L13 14L10 11L18 3Z" fill="#8c5a2b" stroke="#593717" strokeWidth="1.2" />
      <path d="M10 11L13 14L8 16L6 14L10 11Z" fill="#cccccc" stroke="#888888" strokeWidth="1" />
      <path d="M6 14L8 16L3 21C2.5 21.5 1.5 20.5 2 20L6 14Z" fill="#2177ce" stroke="#124f91" strokeWidth="1" />
    </svg>
  );
}

export function MarkerIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Retro Pixelated Fat Marker */}
      <rect x="6" y="9" width="12" height="11" rx="1" fill="#f77f00" stroke="#333" strokeWidth="1.2" />
      <rect x="8" y="4" width="8" height="5" fill="#d62828" stroke="#333" strokeWidth="1.2" />
      <polygon points="10,4 14,4 13,1 11,1" fill="#333" />
    </svg>
  );
}

export function HighlighterIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Retro Pixelated Chisel-Tip Neon Highlighter */}
      <rect x="7" y="10" width="10" height="10" fill="#ccff00" stroke="#333" strokeWidth="1.2" />
      <polygon points="8,10 16,10 15,5 9,5" fill="#e6ff66" stroke="#333" strokeWidth="1.2" />
      <polygon points="9,5 15,5 14,2 10,2" fill="#aacc00" stroke="#333" strokeWidth="1" />
    </svg>
  );
}

export function SelectIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M4 4L11 20L14 14L20 11L4 4Z" fill="#152f54" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

export function PanIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M12 2C12.5 2 13 2.5 13 3V11H14C14.5 11 15 11.5 15 12V6C15 5.5 15.5 5 16 5C16.5 5 17 5.5 17 6V13H18C18.5 13 19 13.5 19 14V8C19 7.5 19.5 7 20 7C20.5 7 21 7.5 21 8V16C21 19.3 18.3 22 15 22H11C8 22 5.5 19.8 5.1 16.8L4.2 11.4C4.1 10.8 4.5 10.2 5.1 10.1C5.6 10 6.1 10.3 6.3 10.8L8 14V3C8 2.5 8.5 2 9 2C9.5 2 10 2.5 10 3V10H11V3C11 2.5 11.5 2 12 2Z" fill="#2177ce" stroke="#0f3c6d" strokeWidth="1" />
    </svg>
  );
}

export function TextIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M5 5H19M12 5V19M9 19H15" stroke="#152f54" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function LineIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <line x1="4" y1="20" x2="20" y2="4" stroke="#152f54" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function ArrowIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M5 19L19 5M19 5H10M19 5V14" stroke="#152f54" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function RectangleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <rect x="4" y="6" width="16" height="12" rx="1" stroke="#152f54" strokeWidth="2" fill="none" />
    </svg>
  );
}

export function CircleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <circle cx="12" cy="12" r="8" stroke="#152f54" strokeWidth="2" fill="none" />
    </svg>
  );
}

export function TriangleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <polygon points="12,4 20,19 4,19" stroke="#152f54" strokeWidth="2" fill="none" strokeLinejoin="round" />
    </svg>
  );
}
