export type Language = 'te' | 'hi';

export interface MandiRecord {
  date?: string;
  state?: string;
  district?: string;
  market?: string;
  commodity?: string;
  variety?: string;
  grade?: string;
  min_price?: number | null;
  max_price?: number | null;
  modal_price?: number | null;
}

export interface MandiSourceMeta {
  name?: string;
  url?: string;
  licence?: string;
  version?: string;
  retrieved?: string;
  attribution?: string;
}

export interface MandiApiMeta {
  total?: number;
  source?: MandiSourceMeta;
  note?: string;
}

export interface MandiApiResponse {
  data: MandiRecord[];
  meta?: MandiApiMeta;
}

export type CommodityApiName =
  | 'Tomato'
  | 'Paddy(Common)'
  | 'Green Chilli'
  | 'Cotton'
  | 'Maize';

export interface MatchedCrop {
  apiCommodity: CommodityApiName;
  isRiceCategory: boolean;
  displayName: {
    en: string;
    te: string;
    hi: string;
  };
}

export type CallStage =
  | 'greeting'
  | 'listening'
  | 'processing'
  | 'results'
  | 'empty'
  | 'unrecognized'
  | 'error'
  | 'ended';

export type SpeechAvailability =
  | 'checking'
  | 'verified'
  | 'missing-key'
  | 'no-voice'
  | 'error'
  | 'unsupported';

export interface SpeakResult {
  availability: SpeechAvailability;
  errorMessage?: string;
  voiceName?: string;
}
