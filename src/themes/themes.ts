export type ThemeId =
  | 'cosmos'
  | 'india'
  | 'buddhist'
  | 'greece'
  | 'rome'
  | 'egypt'
  | 'china'
  | 'japan'
  | 'islamic'
  | 'africa';

export type OrnamentType =
  | 'stars'
  | 'mandala'
  | 'lotus'
  | 'meander'
  | 'laurel'
  | 'hieroglyph'
  | 'lantern'
  | 'torii'
  | 'arabesque'
  | 'adinkra';

export type TransitionType =
  | 'warp'
  | 'lotus-bloom'
  | 'ink-wash'
  | 'marble-slide'
  | 'sand-wipe'
  | 'tessellate'
  | 'drum-ripple';

export interface ThemeConfig {
  id: ThemeId;
  label: string;
  isLight: boolean;
  palette: {
    bg: string;
    bg2: string;
    surface: string;
    ink: string;
    muted: string;
    accent: string;
    accent2: string;
    glow: string;
  };
  fonts: {
    display: string;
    body: string;
    native?: string;
  };
  ornament: OrnamentType;
  transition: TransitionType;
  revealStyle: string;
  cursor: {
    ring: string;
    label: string;
  };
}

export const THEMES: Record<ThemeId, ThemeConfig> = {
  cosmos: {
    id: 'cosmos',
    label: 'Observatory',
    isLight: false,
    palette: {
      bg: '#080A12',
      bg2: '#101320',
      surface: 'rgba(18, 22, 36, 0.72)',
      ink: '#F2EDE2',
      muted: '#B6B0A4',
      accent: '#D7AE5A',
      accent2: '#63A8AD',
      glow: 'rgba(215, 174, 90, 0.30)',
    },
    fonts: {
      display: '"Newsreader", Georgia, serif',
      body: '"Instrument Sans", system-ui, sans-serif',
    },
    ornament: 'stars',
    transition: 'warp',
    revealStyle: 'masked-line-rise',
    cursor: { ring: '#D7AE5A', label: 'ENTER' },
  },
  india: {
    id: 'india',
    label: 'India (Bharat)',
    isLight: false,
    palette: {
      bg: '#130D31',
      bg2: '#20164A',
      surface: 'rgba(32, 22, 74, 0.72)',
      ink: '#FAF5E8',
      muted: '#D5CBB8',
      accent: '#E89B42',
      accent2: '#E4C373',
      glow: 'rgba(232, 155, 66, 0.38)',
    },
    fonts: {
      display: '"Cinzel", "Newsreader", Georgia, serif',
      body: '"Instrument Sans", system-ui, sans-serif',
      native: '"Tiro Devanagari Sanskrit", "Noto Serif Devanagari", serif',
    },
    ornament: 'mandala',
    transition: 'lotus-bloom',
    revealStyle: 'slow-petal-wipe',
    cursor: { ring: '#E89B42', label: 'DARSHAN' },
  },
  buddhist: {
    id: 'buddhist',
    label: 'Buddhist World',
    isLight: false,
    palette: {
      bg: '#081236',
      bg2: '#101F58',
      surface: 'rgba(16, 31, 88, 0.72)',
      ink: '#F6F1E4',
      muted: '#C8C4BA',
      accent: '#EBAB49',
      accent2: '#F7CE76',
      glow: 'rgba(235, 171, 73, 0.34)',
    },
    fonts: {
      display: '"Newsreader", Georgia, serif',
      body: '"Instrument Sans", system-ui, sans-serif',
      native: '"Noto Serif Devanagari", serif',
    },
    ornament: 'lotus',
    transition: 'lotus-bloom',
    revealStyle: 'still-ripple-rise',
    cursor: { ring: '#EBAB49', label: 'ENTER' },
  },
  greece: {
    id: 'greece',
    label: 'Greece',
    isLight: true,
    palette: {
      bg: '#EBE5D8',
      bg2: '#E1D9C8',
      surface: 'rgba(248, 244, 236, 0.86)',
      ink: '#151820',
      muted: '#454954',
      accent: '#285E91',
      accent2: '#B85A36',
      glow: 'rgba(40, 94, 145, 0.24)',
    },
    fonts: {
      display: '"Cinzel", "Newsreader", Georgia, serif',
      body: '"Instrument Sans", system-ui, sans-serif',
      native: '"GFS Didot", serif',
    },
    ornament: 'meander',
    transition: 'marble-slide',
    revealStyle: 'marble-light-sweep',
    cursor: { ring: '#285E91', label: 'LOGOS' },
  },
  rome: {
    id: 'rome',
    label: 'Rome',
    isLight: false,
    palette: {
      bg: '#230C0F',
      bg2: '#351317',
      surface: 'rgba(53, 19, 23, 0.78)',
      ink: '#F8F2E6',
      muted: '#D7CCC2',
      accent: '#DDB14E',
      accent2: '#EAE0CE',
      glow: 'rgba(221, 177, 78, 0.36)',
    },
    fonts: {
      display: '"Cinzel", "Newsreader", Georgia, serif',
      body: '"Instrument Sans", system-ui, sans-serif',
      native: '"Cinzel", serif',
    },
    ornament: 'laurel',
    transition: 'marble-slide',
    revealStyle: 'chiseled-rise',
    cursor: { ring: '#DDB14E', label: 'ENTER' },
  },
  egypt: {
    id: 'egypt',
    label: 'Egypt',
    isLight: false,
    palette: {
      bg: '#15120B',
      bg2: '#221C11',
      surface: 'rgba(34, 28, 17, 0.78)',
      ink: '#F6EFE0',
      muted: '#CBC2B0',
      accent: '#D9AF52',
      accent2: '#4BBDB2',
      glow: 'rgba(217, 175, 82, 0.38)',
    },
    fonts: {
      display: '"Cinzel", "Newsreader", Georgia, serif',
      body: '"Instrument Sans", system-ui, sans-serif',
      native: '"Cinzel", serif',
    },
    ornament: 'hieroglyph',
    transition: 'sand-wipe',
    revealStyle: 'gold-dust-assemble',
    cursor: { ring: '#D9AF52', label: 'MAAT' },
  },
  china: {
    id: 'china',
    label: 'China',
    isLight: false,
    palette: {
      bg: '#1A1410',
      bg2: '#271D17',
      surface: 'rgba(39, 29, 23, 0.76)',
      ink: '#F5ECE0',
      muted: '#CFC2B4',
      accent: '#E5823D',
      accent2: '#55A482',
      glow: 'rgba(229, 130, 61, 0.36)',
    },
    fonts: {
      display: '"Newsreader", "Noto Serif SC", Georgia, serif',
      body: '"Instrument Sans", system-ui, sans-serif',
      native: '"Ma Shan Zheng", "Noto Serif SC", serif',
    },
    ornament: 'lantern',
    transition: 'ink-wash',
    revealStyle: 'ink-brush-wipe',
    cursor: { ring: '#E5823D', label: 'DAO' },
  },
  japan: {
    id: 'japan',
    label: 'Japan',
    isLight: false,
    palette: {
      bg: '#0E0B0B',
      bg2: '#1A1211',
      surface: 'rgba(26, 18, 17, 0.76)',
      ink: '#F4EDE2',
      muted: '#C8BFAF',
      accent: '#D95338',
      accent2: '#E36B44',
      glow: 'rgba(217, 83, 56, 0.35)',
    },
    fonts: {
      display: '"Shippori Mincho", "Newsreader", Georgia, serif',
      body: '"Instrument Sans", system-ui, sans-serif',
      native: '"Noto Serif JP", serif',
    },
    ornament: 'torii',
    transition: 'ink-wash',
    revealStyle: 'ink-brush-wipe',
    cursor: { ring: '#D95338', label: 'MA' },
  },
  islamic: {
    id: 'islamic',
    label: 'Islamic & Persian World',
    isLight: false,
    palette: {
      bg: '#0B132E',
      bg2: '#13214F',
      surface: 'rgba(19, 33, 79, 0.76)',
      ink: '#F6F0E4',
      muted: '#C8C5BD',
      accent: '#E2B858',
      accent2: '#46C2BE',
      glow: 'rgba(70, 194, 190, 0.34)',
    },
    fonts: {
      display: '"Newsreader", Georgia, serif',
      body: '"Instrument Sans", system-ui, sans-serif',
      native: '"Amiri", serif',
    },
    ornament: 'arabesque',
    transition: 'tessellate',
    revealStyle: 'tessellate-in',
    cursor: { ring: '#46C2BE', label: 'HIKMA' },
  },
  africa: {
    id: 'africa',
    label: 'Africa & Indigenous Worlds',
    isLight: false,
    palette: {
      bg: '#1D130D',
      bg2: '#2C1C12',
      surface: 'rgba(44, 28, 18, 0.78)',
      ink: '#F5EDE0',
      muted: '#D1C3B2',
      accent: '#E8AF4A',
      accent2: '#DE6B42',
      glow: 'rgba(232, 175, 74, 0.36)',
    },
    fonts: {
      display: '"Fraunces", "Newsreader", Georgia, serif',
      body: '"Instrument Sans", system-ui, sans-serif',
      native: '"Fraunces", serif',
    },
    ornament: 'adinkra',
    transition: 'drum-ripple',
    revealStyle: 'drum-pulse-rise',
    cursor: { ring: '#E8AF4A', label: 'UBUNTU' },
  },
};
