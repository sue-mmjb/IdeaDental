import { Inter, Manrope } from "next/font/google";

// Shared by both root layouts, (en) and (es), so the two languages load the same font files.
// The "latin" subset carries Spanish's accented letters, ñ, ¿ and ¡.
export const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
export const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], weight: ["500", "600", "700"] });
