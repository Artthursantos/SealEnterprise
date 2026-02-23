interface SealClubLogoProps {
    height?: number;
    className?: string;
}

export default function SealClubLogo({ height = 32, className = "" }: SealClubLogoProps) {
    // Measure-less SVG: "Seal" dark navy + "Club" left→right blue gradient
    // Font metrics approximated for Inter Black at the given ratio
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            height={height}
            viewBox="0 0 220 48"
            fill="none"
            aria-label="SealClub"
            className={className}
            style={{ display: "block" }}
        >
            <defs>
                <linearGradient id="clubGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#1B72C8" />
                    <stop offset="100%" stopColor="#38BFF8" />
                </linearGradient>
            </defs>
            {/* "Seal" — dark charcoal navy */}
            <text
                x="0"
                y="38"
                fontFamily="Inter, system-ui, sans-serif"
                fontWeight="800"
                fontSize="42"
                fill="#1E2D45"
                letterSpacing="-1"
            >
                Seal
            </text>
            {/* "Club" — blue gradient */}
            <text
                x="108"
                y="38"
                fontFamily="Inter, system-ui, sans-serif"
                fontWeight="800"
                fontSize="42"
                fill="url(#clubGrad)"
                letterSpacing="-1"
            >
                Club
            </text>
        </svg>
    );
}
