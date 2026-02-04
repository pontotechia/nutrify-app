import type { Config } from "tailwindcss";

const config: Config = {
    darkMode: "class",
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                // Cores dinâmicas (White Label) mapeadas para CSS Variables
                primary: "var(--tenant-primary)",
                "primary-hover": "var(--tenant-primary-hover)",
                "primary-foreground": "var(--tenant-primary-foreground)",

                secondary: "var(--tenant-secondary)",
                "secondary-hover": "var(--tenant-secondary-hover)",
                "secondary-foreground": "var(--tenant-secondary-foreground)",

                "background-light": "#f3f4f6", // Gray 100
                "background-dark": "#0f172a",  // Slate 900
                "surface-light": "#ffffff",
                "surface-dark": "#1e293b",     // Slate 800
                "sidebar-bg": "#171717",       // O preto específico da sidebar
                "sidebar-surface": "#262626",
            },
            fontFamily: {
                sans: ["Inter", "sans-serif"],
                display: ["Inter", "sans-serif"],
            },
        },
    },
    plugins: [],
};
export default config;