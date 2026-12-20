interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = "h-7 w-7" }: BrandLogoProps) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-lg bg-[var(--bg-invert)] text-[var(--text-invert)] ${className}`}
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        className="h-[72%] w-[72%]"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M11.5 6H20.5L26 11.5V20.5L20.5 26H11.5L6 20.5V11.5L11.5 6ZM13.2 10.5L10.5 13.2V18.8L13.2 21.5H18.8L21.5 18.8V13.2L18.8 10.5H13.2Z"
          fill="currentColor"
        />
        <path
          d="M16 18.2L18.2 16L26 23.8L23.8 26L16 18.2Z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
}
