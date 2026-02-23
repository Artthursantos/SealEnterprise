import type { Config } from "tailwindcss";

const config: Config = {
	darkMode: ["class"],
	content: [
		"./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
		"./src/components/**/*.{js,ts,jsx,tsx,mdx}",
		"./src/app/**/*.{js,ts,jsx,tsx,mdx}",
	],
	theme: {
		extend: {
			colors: {
				// shadcn/ui CSS variable tokens
				background: "hsl(var(--background))",
				foreground: "hsl(var(--foreground))",
				card: {
					DEFAULT: "hsl(var(--card))",
					foreground: "hsl(var(--card-foreground))",
				},
				popover: {
					DEFAULT: "hsl(var(--popover))",
					foreground: "hsl(var(--popover-foreground))",
				},
				primary: {
					DEFAULT: "hsl(var(--primary))",
					foreground: "hsl(var(--primary-foreground))",
				},
				secondary: {
					DEFAULT: "hsl(var(--secondary))",
					foreground: "hsl(var(--secondary-foreground))",
				},
				muted: {
					DEFAULT: "hsl(var(--muted))",
					foreground: "hsl(var(--muted-foreground))",
				},
				accent: {
					DEFAULT: "hsl(var(--accent))",
					foreground: "hsl(var(--accent-foreground))",
				},
				destructive: {
					DEFAULT: "hsl(var(--destructive))",
					foreground: "hsl(var(--destructive-foreground))",
				},
				border: "hsl(var(--border))",
				input: "hsl(var(--input))",
				ring: "hsl(var(--ring))",
				chart: {
					"1": "hsl(var(--chart-1))",
					"2": "hsl(var(--chart-2))",
					"3": "hsl(var(--chart-3))",
					"4": "hsl(var(--chart-4))",
					"5": "hsl(var(--chart-5))",
				},
				// ─── Seal Enterprise Brand Colors ───────────────────
				brand: {
					primary: "#1B72C8",
					"primary-hover": "#1560AE",
					"bg-light": "#F4F7FC",
					"bg-dark": "#0A1929",
					surface: "#FFFFFF",
					"border-subtle": "rgba(27, 114, 200, 0.12)",
					"text-main": "#0D1B2E",
					"text-muted": "#64748B",
					whatsapp: "#25D366",
					"badge-gold": "#F5A623",
					"badge-red": "#EF4444",
				},
			},
			borderRadius: {
				lg: "var(--radius)",
				md: "calc(var(--radius) - 2px)",
				sm: "calc(var(--radius) - 4px)",
				// Seal Enterprise radii
				btn: "8px",
				card: "16px",
				sheet: "24px",
			},
			fontFamily: {
				sans: ["Inter", "system-ui", "sans-serif"],
				display: ["Inter", "system-ui", "sans-serif"],
			},
			fontWeight: {
				black: "900",
			},
			boxShadow: {
				card: "0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06)",
				"card-hover": "0 4px 16px rgba(27, 114, 200, 0.15)",
				premium: "0 4px 20px -2px rgba(0, 0, 0, 0.05)",
			},
			animation: {
				"pulse-dot": "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
				float: "float 3s ease-in-out infinite",
				shimmer: "shimmer 2s linear infinite",
				"count-up": "fadeInUp 0.6s ease-out forwards",
			},
			keyframes: {
				float: {
					"0%, 100%": { transform: "translateY(0px)" },
					"50%": { transform: "translateY(-8px)" },
				},
				shimmer: {
					"0%": { backgroundPosition: "-200% 0" },
					"100%": { backgroundPosition: "200% 0" },
				},
				fadeInUp: {
					"0%": { opacity: "0", transform: "translateY(20px)" },
					"100%": { opacity: "1", transform: "translateY(0)" },
				},
			},
		},
	},
	plugins: [require("tailwindcss-animate")],
};
export default config;
