import { ClockText } from "./ClockText";

/**
 * The phone's status bar (R2.4): the time where I am in the left ear, signal, Wi-Fi and battery in
 * the right (drawn here). Hidden on a real phone, whose own status bar stays (cherryos.css).
 */
export function StatusBar() {
  return (
    <div aria-hidden className="cherry-status">
      <ClockText format="time" className="cherry-status-time" />
      <span className="cherry-status-icons">
        <svg viewBox="0 0 18 12" className="h-3 w-[18px]">
          <rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor" />
          <rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor" />
          <rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 16 12" className="h-3 w-4" fill="currentColor">
          <path d="M0 3.6a11.3 11.3 0 0 1 16 0l-1.7 1.7a8.9 8.9 0 0 0-12.6 0Z" />
          <path d="M3.4 7.1a6.5 6.5 0 0 1 9.2 0l-1.7 1.7a4.1 4.1 0 0 0-5.8 0Z" />
          <path d="M8 12 5.6 9.6a3.4 3.4 0 0 1 4.8 0Z" />
        </svg>
        <svg viewBox="0 0 27 13" className="h-[13px] w-[27px]">
          <rect
            x="0.5"
            y="0.5"
            width="23"
            height="12"
            rx="3.5"
            fill="none"
            stroke="currentColor"
            opacity="0.4"
          />
          <rect x="2" y="2" width="17" height="9" rx="2" fill="currentColor" />
          <path d="M25 4.5v4a2 2 0 0 0 0-4Z" fill="currentColor" opacity="0.4" />
        </svg>
      </span>
    </div>
  );
}
