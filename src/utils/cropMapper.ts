import type { CommodityApiName, MatchedCrop } from '../types/mandi';

export interface SupportedCropOption {
  id: string;
  apiCommodity: CommodityApiName;
  isRiceCategory: boolean;
  label: {
    en: string;
    te: string;
    hi: string;
  };
  aliases: string[];
}

export const SUPPORTED_CROPS: SupportedCropOption[] = [
  {
    id: 'tomato',
    apiCommodity: 'Tomato',
    isRiceCategory: false,
    label: {
      en: 'Tomato',
      te: 'టమాటా',
      hi: 'टमाटर',
    },
    aliases: [
      'tomato',
      'tomatoes',
      'tamatar',
      'tamaatar',
      'tamater',
      'tamata',
      'tamato',
      'tomoto',
      'tamatalu',
      'టమాటా',
      'టమాట',
      'టమాటో',
      'టమోటా',
      'టొమాటో',
      'టమాటాలు',
      'టమోటాలు',
      'टमाटर',
      'टमाटरों',
    ],
  },
  {
    id: 'green-chilli',
    apiCommodity: 'Green Chilli',
    isRiceCategory: false,
    label: {
      en: 'Green Chilli',
      te: 'పచ్చిమిర్చి',
      hi: 'हरी मिर्च',
    },
    aliases: [
      'green chilli',
      'green chili',
      'green chillies',
      'chilli',
      'chili',
      'chillies',
      'pachimirchi',
      'pachi mirchi',
      'mirchi',
      'mirapa',
      'mirapakaya',
      'hari mirch',
      'hari mirchi',
      'mirch',
      'పచ్చిమిర్చి',
      'పచ్చి మిర్చి',
      'పచ్చి మిరప',
      'మిర్చి',
      'మిరప',
      'మిరపకాయ',
      'మిరపకాయలు',
      'हरी मिर्च',
      'हरी मिर्ची',
      'मिर्च',
      'मिर्ची',
    ],
  },
  {
    id: 'paddy',
    apiCommodity: 'Paddy(Common)',
    isRiceCategory: false,
    label: {
      en: 'Paddy (Common)',
      te: 'వరి / వడ్లు',
      hi: 'धान',
    },
    aliases: [
      'paddy(common)',
      'common paddy',
      'paddy common',
      'paddy',
      'vari',
      'wari',
      'vadlu',
      'dhanyam',
      'dhanam',
      'dhaan',
      'dhan',
      'వరి',
      'వడ్లు',
      'వడ్ల',
      'ధాన్యం',
      'వరి ధాన్యం',
      'సాధారణ వరి',
      'धान',
      'सामान्य धान',
      'पैडी',
    ],
  },
  {
    id: 'rice',
    apiCommodity: 'Paddy(Common)',
    isRiceCategory: true,
    label: {
      en: 'Rice (Paddy Category)',
      te: 'బియ్యం (వరి విభాగం)',
      hi: 'चावल (धान श्रेणी)',
    },
    aliases: [
      'rice',
      'white rice',
      'raw rice',
      'boiled rice',
      'sona masoori',
      'sona masuri',
      'basmati',
      'biyyam',
      'biyam',
      'chawal',
      'chaawal',
      'chaval',
      'బియ్యం',
      'అన్నం',
      'సోనా మసూరి',
      'चावल',
      'चावलों',
    ],
  },
  {
    id: 'cotton',
    apiCommodity: 'Cotton',
    isRiceCategory: false,
    label: {
      en: 'Cotton',
      te: 'పత్తి',
      hi: 'कपास',
    },
    aliases: [
      'cotton',
      'patti',
      'patthi',
      'doodi',
      'kapas',
      'kapaas',
      'rui',
      'పత్తి',
      'పత్తికాయ',
      'దూది',
      'कपास',
      'रुई',
      'कॉटन',
    ],
  },
  {
    id: 'maize',
    apiCommodity: 'Maize',
    isRiceCategory: false,
    label: {
      en: 'Maize / Corn',
      te: 'మొక్కజొన్న',
      hi: 'मक्का',
    },
    aliases: [
      'maize',
      'sweet corn',
      'corn',
      'mokkajonna',
      'mokka jonna',
      'makka',
      'makai',
      'bhutta',
      'మొక్కజొన్న',
      'మొక్క జొన్న',
      'మొక్కజొన్నలు',
      'జొన్న',
      'मक्का',
      'मकई',
      'भुट्टा',
      'मके',
    ],
  },
];

function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[.,!?;:'"()[\]{}।]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function identifyCropFromSpeech(transcript: string): MatchedCrop | null {
  const normalized = normalizeText(transcript);
  if (!normalized) {
    return null;
  }

  // Build candidate alias list sorted longest-first so multi-word phrases
  // (e.g. "green chilli", "hari mirch", "pachi mirchi") match before shorter fragments.
  const candidates: Array<{ alias: string; crop: SupportedCropOption }> = [];
  for (const crop of SUPPORTED_CROPS) {
    for (const alias of crop.aliases) {
      candidates.push({ alias: normalizeText(alias), crop });
    }
  }
  candidates.sort((a, b) => b.alias.length - a.alias.length);

  const tokens = normalized.split(' ');

  // Pass 1: Exact whole-word or phrase boundary match
  for (const { alias, crop } of candidates) {
    if (alias.includes(' ')) {
      if (normalized.includes(alias)) {
        return {
          apiCommodity: crop.apiCommodity,
          isRiceCategory: crop.isRiceCategory,
          displayName: crop.label,
        };
      }
    } else if (tokens.includes(alias)) {
      return {
        apiCommodity: crop.apiCommodity,
        isRiceCategory: crop.isRiceCategory,
        displayName: crop.label,
      };
    }
  }

  // Pass 2: Substring fallback for inflected Telugu/Hindi speech suffixes
  for (const { alias, crop } of candidates) {
    if (alias.length >= 3 && normalized.includes(alias)) {
      return {
        apiCommodity: crop.apiCommodity,
        isRiceCategory: crop.isRiceCategory,
        displayName: crop.label,
      };
    }
  }

  return null;
}

export function getCropOptionById(id: string): MatchedCrop | null {
  const found = SUPPORTED_CROPS.find((item) => item.id === id);
  if (!found) {
    return null;
  }
  return {
    apiCommodity: found.apiCommodity,
    isRiceCategory: found.isRiceCategory,
    displayName: found.label,
  };
}
