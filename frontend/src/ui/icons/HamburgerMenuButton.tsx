
import type { ComponentProps } from "react";

export function HamburgerMenuButton(
  props: ComponentProps<"button">
) {
  return (
    <button
      type="button"
      aria-label="Open filters"
      {...props}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M4 5h16M4 12h16M4 19h16"
        />
      </svg>
    </button>
  );
}
