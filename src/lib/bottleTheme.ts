export interface BottleTheme {
  bg: string;
  text: string;
  isDark: boolean;
}

const BOTTLE_THEME_MAP: Record<string, { bg: string; text?: string }> = {
  'AFTER MEET': { bg: '#1E120E', text: '#F8F3EE' },     // Rich espresso-mahogany bottle
  'SOVARE': { bg: '#FBF0E4', text: '#1F140E' },         // Warm cognac amber bottle
  'AZURA': { bg: '#E3F5FC', text: '#0F2938' },          // Fresh ocean turquoise bottle
  'CANDY': { bg: '#E9EEFF', text: '#141B36' },          // Royal cobalt blue bottle
  'MEMORABLE': { bg: '#151417', text: '#F4FAFF' },      // Matte jet-black & gold bottle
  'CHERRY BLOW': { bg: '#FBEBF0', text: '#2D0F18' },    // Cherry rose luxe bottle
  'DARK THINKER': { bg: '#131D19', text: '#EEF7F3' },   // Deep forest noir bottle
  'DARK REVENGE': { bg: '#1F1216', text: '#FAF2F4' },   // Midnight burgundy-noir bottle
  'DREAM DROP LET': { bg: '#EAF3FB', text: '#132333' }, // Cool silver-sky bottle
  'MY STORA': { bg: '#F3F6EA', text: '#1C2412' },       // Crisp citrus-sage bottle
};

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(clean)) return null;
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function isDarkHex(hex: string): boolean {
  const rgb = hexToRgb(hex);
  if (!rgb) return false;
  // Relative luminance (WCAG)
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return luminance < 0.48;
}

export function resolveProductTheme(
  productName: string,
  customBg?: string | null,
  customText?: string | null
): BottleTheme {
  const key = String(productName || '').toUpperCase().trim();
  const preset = BOTTLE_THEME_MAP[key];

  const bg = (customBg && customBg.trim()) || preset?.bg || '#F2F9FF';
  const darkBg = isDarkHex(bg);

  let text: string;
  if (customText && customText.trim()) {
    text = customText.trim();
  } else if (!customBg && preset?.text) {
    text = preset.text;
  } else {
    text = darkBg ? '#F4FAFF' : '#1A1617';
  }

  return {
    bg,
    text,
    isDark: darkBg,
  };
}

export const ADMIN_BOTTLE_PRESETS = [
  { label: 'Light Sky (Default)', bg: '#F2F9FF', text: '#1A1617' },
  { label: 'Mahogany Noir', bg: '#1E120E', text: '#F8F3EE' },
  { label: 'Cognac Amber', bg: '#FBF0E4', text: '#1F140E' },
  { label: 'Ocean Azura', bg: '#E3F5FC', text: '#0F2938' },
  { label: 'Obsidian Gold', bg: '#151417', text: '#F4FAFF' },
  { label: 'Cherry Blush', bg: '#FBEBF0', text: '#2D0F18' },
  { label: 'Cobalt Ice', bg: '#E9EEFF', text: '#141B36' },
  { label: 'Forest Noir', bg: '#131D19', text: '#EEF7F3' },
];
