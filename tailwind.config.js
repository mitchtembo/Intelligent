import forms from '@tailwindcss/forms';
import containerQueries from '@tailwindcss/container-queries';

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
        "colors": {
            "outline": "#86948a",
            "on-secondary-container": "#91c4a8",
            "on-tertiary-container": "#711419",
            "on-secondary-fixed": "#002113",
            "on-tertiary-fixed": "#410005",
            "secondary-fixed-dim": "#9ed2b5",
            "on-error-container": "#ffdad6",
            "tertiary-fixed": "#ffdad7",
            "surface-container": "#191f2f",
            "surface-container-highest": "#2e3545",
            "surface-container-low": "#141b2b",
            "background": "#0c1322",
            "surface-tint": "#4edea3",
            "error": "#ffb4ab",
            "inverse-on-surface": "#293040",
            "surface-container-lowest": "#070e1d",
            "on-error": "#690005",
            "primary-fixed": "#6ffbbe",
            "primary-container": "#10b981",
            "on-tertiary": "#650911",
            "surface-variant": "#2e3545",
            "on-surface": "#dce2f7",
            "on-primary": "#003824",
            "surface": "#0c1322",
            "surface-dim": "#0c1322",
            "on-primary-fixed": "#002113",
            "secondary-fixed": "#baeed1",
            "surface-bright": "#323949",
            "surface-container-high": "#232a3a",
            "on-primary-container": "#00422b",
            "inverse-primary": "#006c49",
            "tertiary-fixed-dim": "#ffb3af",
            "secondary-container": "#21523c",
            "on-surface-variant": "#bbcabf",
            "on-background": "#dce2f7",
            "tertiary-container": "#fc7c78",
            "tertiary": "#ffb3af",
            "on-secondary": "#013824",
            "primary": "#4edea3",
            "secondary": "#9ed2b5",
            "outline-variant": "#3c4a42",
            "error-container": "#93000a",
            "on-secondary-fixed-variant": "#1e4f3a",
            "on-primary-fixed-variant": "#005236",
            "primary-fixed-dim": "#4edea3",
            "on-tertiary-fixed-variant": "#842225",
            "inverse-surface": "#dce2f7"
        },
        "borderRadius": {
            "DEFAULT": "0.125rem",
            "lg": "0.25rem",
            "xl": "0.5rem",
            "full": "0.75rem"
        },
        "fontFamily": {
            "headline": ["Inter", "sans-serif"],
            "body": ["Inter", "sans-serif"],
            "label": ["Inter", "sans-serif"]
        }
    },
  },
  plugins: [forms, containerQueries],
}
