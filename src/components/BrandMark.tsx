export function BrandMark({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="16" cy="16" r="13.5" stroke="#D4AF37" strokeWidth="1.25" strokeOpacity="0.85" />
      <path
        d="M16 4L18.4 13.6L28 16L18.4 18.4L16 28L13.6 18.4L4 16L13.6 13.6L16 4Z"
        fill="#D4AF37"
      />
      <circle cx="16" cy="16" r="2" fill="#0B1120" />
    </svg>
  );
}
