interface SealEnterpriseLogoProps {
    height?: number;
    className?: string;
}

export default function SealEnterpriseLogo({
    height = 32,
    className = "",
}: SealEnterpriseLogoProps) {
    return (
        <span
            className={className}
            aria-label="SealEnterprise"
            style={{
                display: "inline-flex",
                alignItems: "baseline",
                fontSize: `${height}px`,
                fontFamily: "Inter, system-ui, sans-serif",
                fontWeight: 800,
                letterSpacing: "-0.03em",
                lineHeight: 1,
                userSelect: "none",
            }}
        >
            <span style={{ color: "#1E2D45" }}>Seal</span>
            <span
                style={{
                    background: "linear-gradient(90deg, #1B72C8 0%, #38BFF8 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                }}
            >
                Enterprise
            </span>
        </span>
    );
}
