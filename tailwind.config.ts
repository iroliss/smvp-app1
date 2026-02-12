import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bank: {
          blue: "#0066b3",
          "blue-dark": "#004d8c",
          "blue-light": "#e6f2fa",
          "blue-bg": "#f0f7fc",
        },
      },
    },
  },
  plugins: [],
};
export default config;
