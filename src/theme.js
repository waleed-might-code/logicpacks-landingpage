// Shared look (Waleed 2026-12-05 v2, the pixel/developer theme). The CSS variables in src/index.css (--px-*) are the
// source of truth for the site; this object mirrors them for other surfaces (converter pages, course media).
export const THEME = {
  colors: {
    bg: '#0b0d10', surface: '#12151a', raised: '#1a1e25', line: '#2a2f38',
    text: '#ece8df', muted: '#9a978f', faint: '#5e636c',
    accent: '#efb548', accentDeep: '#a8742a', mint: '#7ed9a8', sky: '#8ab8ff', rose: '#f08a7e',
  },
  fonts: {
    display: "'Pixelify Sans' (public/fonts/pixelify-sans.woff2, OFL)",
    mono: "'Geist Mono' (public/fonts/geist-mono.woff2, OFL)",
    sans: "'Geist' (public/fonts/geist.woff2, OFL)",
  },
  // Pixelify Sans' fi/fl/ff ligatures draw a wrong glyph ("first" -> "Arst"): always turn them off.
  ligatures: "font-variant-ligatures: none; font-feature-settings: 'liga' 0, 'clig' 0",
  pixel: 4, // one art pixel in CSS px; sprites and stepped corners sit on this grid
  radius: 'none: stepped pixel corners, 2 art pixels deep (--px-corners clip-path)',
  motifs: ['[ KICKER ] labels in mono, amber brackets', '2px dashed "stitch" inner border', '4px cross-stitch checker texture (--px-stitch)', 'dither bands between sections (.px-dither)', '$ prompt glyph and amber block caret', 'pixel sprites: bot, key, code, scroll, chip, server, gpu, box, block (src/components/Pixel.jsx)'],
};
