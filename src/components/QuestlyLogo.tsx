interface QuestlyLogoProps {
  size?: "sm" | "md" | "lg";
}

const sizes = {
  sm: { box: "w-7 h-7", text: "text-sm", boxText: "text-base" },
  md: { box: "w-9 h-9", text: "text-lg", boxText: "text-lg" },
  lg: { box: "w-10 h-10", text: "text-xl", boxText: "text-xl" },
};

export function QuestlyLogo({ size = "md" }: QuestlyLogoProps) {
  const s = sizes[size];
  return (
    <span className="flex items-center gap-2">
      <span
        className={`${s.box} rounded-lg flex items-center justify-center font-black ${s.boxText} flex-shrink-0 bg-yellow`}
        style={{ border: "3px solid var(--border)", boxShadow: "2px 2px 0px var(--border)" }}
        aria-hidden="true"
      >
        Q
      </span>
      <span className={`font-black ${s.text}`}>Questly</span>
    </span>
  );
}
