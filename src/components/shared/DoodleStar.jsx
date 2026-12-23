/** A hand-drawn style star, used to mark the active preset. */
export default function DoodleStar({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
      <path
        d="M12 2.6 L14.7 9.1 L21.6 9.5 L16.3 13.9 L18.1 20.7 L12 17 L5.9 20.7 L7.7 13.9 L2.4 9.5 L9.3 9.1 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path d="M12.4 6.2 L13.4 8.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
