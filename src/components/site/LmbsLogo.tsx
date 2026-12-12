import { cn } from "@/lib/utils";

/**
 * LMBS emblem: rounded hexagon outline in deep navy (or cloud white on dark navy surfaces),
 * thin sky-blue swept wing line across its lower part, and bold "LMBS" display type inside.
 */
export function LmbsLogo({
  className,
  tone = "navy",
}: {
  className?: string;
  tone?: "navy" | "light";
}) {
  const stroke = tone === "light" ? "#F7FAFD" : "#0B1F3A";
  const textFill = tone === "light" ? "#F7FAFD" : "#0B1F3A";

  return (
    <svg
      viewBox="0 0 48 42"
      className={cn("h-9 w-10 shrink-0", className)}
      role="img"
      aria-label="LMBS logo"
    >
      {/* Rounded hexagon outline */}
      <path
        d="M14.5 2.5 H33.5 Q36.2 2.5 37.6 4.8 L45.1 18.6 Q46.3 21 45.1 23.4 L37.6 37.2 Q36.2 39.5 33.5 39.5 H14.5 Q11.8 39.5 10.4 37.2 L2.9 23.4 Q1.7 21 2.9 18.6 L10.4 4.8 Q11.8 2.5 14.5 2.5 Z"
        fill="none"
        stroke={stroke}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Bold condensed display letters LMBS */}
      <text
        x="24"
        y="24.2"
        textAnchor="middle"
        fill={textFill}
        fontFamily="var(--font-display)"
        fontSize="13.5"
        fontWeight="700"
        letterSpacing="0.06em"
      >
        LMBS
      </text>
      {/* Thin sky-blue swept wing line across lower part */}
      <path
        d="M8.5 30.2 L24 27.6 L39.5 30.2 L24 29.1 Z"
        fill="#3E9BE0"
        stroke="#3E9BE0"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}
