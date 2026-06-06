export enum CaptionStyle {
  MRBEAST = 'mrbeast',
  HORMOZI = 'hormozi',
  TIKTOK_KARAOKE = 'tiktok-karaoke',
  EMOJI_AUTO = 'emoji-auto',
  CINEMATIC = 'cinematic',
  NEWS_TICKER = 'news-ticker',
  MINIMAL_WHITE = 'minimal-white',
}

export const CAPTION_STYLE_LABELS: Record<CaptionStyle, string> = {
  [CaptionStyle.MRBEAST]: 'MrBeast',
  [CaptionStyle.HORMOZI]: 'Hormozi',
  [CaptionStyle.TIKTOK_KARAOKE]: 'TikTok Karaoke',
  [CaptionStyle.EMOJI_AUTO]: 'Emoji Auto',
  [CaptionStyle.CINEMATIC]: 'Cinematic',
  [CaptionStyle.NEWS_TICKER]: 'News Ticker',
  [CaptionStyle.MINIMAL_WHITE]: 'Minimal White',
};

export const CAPTION_STYLE_CONFIG: Record<
  CaptionStyle,
  {
    fontFamily: string;
    fontSize: number;
    color: string;
    strokeColor: string;
    strokeWidth: number;
    backgroundColor: string;
    textTransform: 'uppercase' | 'none';
    position: 'bottom' | 'center' | 'top';
    wordHighlight: boolean;
    emojiAuto: boolean;
    tickerMode: boolean;
  }
> = {
  [CaptionStyle.MRBEAST]: {
    fontFamily: 'Impact',
    fontSize: 72,
    color: '#FFFF00',
    strokeColor: '#000000',
    strokeWidth: 6,
    backgroundColor: 'transparent',
    textTransform: 'uppercase',
    position: 'center',
    wordHighlight: true,
    emojiAuto: false,
    tickerMode: false,
  },
  [CaptionStyle.HORMOZI]: {
    fontFamily: 'Oswald',
    fontSize: 64,
    color: '#FFFFFF',
    strokeColor: '#000000',
    strokeWidth: 4,
    backgroundColor: 'rgba(0,0,0,0.6)',
    textTransform: 'uppercase',
    position: 'bottom',
    wordHighlight: false,
    emojiAuto: false,
    tickerMode: false,
  },
  [CaptionStyle.TIKTOK_KARAOKE]: {
    fontFamily: 'Montserrat',
    fontSize: 56,
    color: '#FFFFFF',
    strokeColor: '#000000',
    strokeWidth: 3,
    backgroundColor: 'transparent',
    textTransform: 'none',
    position: 'bottom',
    wordHighlight: true,
    emojiAuto: false,
    tickerMode: false,
  },
  [CaptionStyle.EMOJI_AUTO]: {
    fontFamily: 'Inter',
    fontSize: 52,
    color: '#FFFFFF',
    strokeColor: '#000000',
    strokeWidth: 3,
    backgroundColor: 'rgba(0,0,0,0.5)',
    textTransform: 'none',
    position: 'bottom',
    wordHighlight: false,
    emojiAuto: true,
    tickerMode: false,
  },
  [CaptionStyle.CINEMATIC]: {
    fontFamily: 'Playfair Display',
    fontSize: 48,
    color: '#FFFFFF',
    strokeColor: 'transparent',
    strokeWidth: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    textTransform: 'none',
    position: 'bottom',
    wordHighlight: false,
    emojiAuto: false,
    tickerMode: false,
  },
  [CaptionStyle.NEWS_TICKER]: {
    fontFamily: 'Roboto Condensed',
    fontSize: 40,
    color: '#FFFFFF',
    strokeColor: 'transparent',
    strokeWidth: 0,
    backgroundColor: '#CC0000',
    textTransform: 'uppercase',
    position: 'bottom',
    wordHighlight: false,
    emojiAuto: false,
    tickerMode: true,
  },
  [CaptionStyle.MINIMAL_WHITE]: {
    fontFamily: 'Inter',
    fontSize: 44,
    color: '#FFFFFF',
    strokeColor: 'transparent',
    strokeWidth: 0,
    backgroundColor: 'transparent',
    textTransform: 'none',
    position: 'bottom',
    wordHighlight: false,
    emojiAuto: false,
    tickerMode: false,
  },
};
