import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  Globe,
  Info,
  Loader2,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  RefreshCw,
  Search,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  CallStage,
  Language,
  MandiApiResponse,
  MatchedCrop,
  SpeechAvailability,
} from '../types/mandi';
import {
  SUPPORTED_CROPS,
  getCropOptionById,
  identifyCropFromSpeech,
} from '../utils/cropMapper';
import {
  INDIAN_STATES,
  OFFICIAL_DATASET_URL,
  REQUIRED_ATTRIBUTION,
  UI_COPY,
  buildResultsSummarySpeech,
  findBrowserVoice,
  getLocalizedStateName,
  getSpeechLangTag,
  speakMessage,
  stopSpeaking,
  unlockTeluguAudio,
} from '../utils/speechContent';
import { fetchMandiPrices, formatRetrievedTimestamp } from '../services/mandiApi';
import { BrandMark } from './BrandMark';
import { MandiCard } from './MandiCard';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

interface CallScreenProps {
  language: Language;
  stateName: string;
  callActive: boolean;
  greetingDoneCount: number;
  initialSpeechAvailability: SpeechAvailability;
  initialSpeechError: string | null;
  onRequestChangeLanguage: () => void;
  onChangeState: (state: string) => void;
  onEndCall: () => void;
  onRestartCall: () => void;
}

export function CallScreen({
  language,
  stateName,
  callActive,
  greetingDoneCount,
  initialSpeechAvailability,
  initialSpeechError,
  onRequestChangeLanguage,
  onChangeState,
  onEndCall,
  onRestartCall,
}: CallScreenProps) {
  const copy = UI_COPY[language];
  const speechSupported = Boolean(getSpeechRecognitionConstructor());

  const [stage, setStage] = useState<CallStage>('greeting');
  const [muted, setMuted] = useState(false);
  const [speechAvailability, setSpeechAvailability] = useState<SpeechAvailability>(
    initialSpeechAvailability
  );
  const [speechError, setSpeechError] = useState<string | null>(initialSpeechError);
  const [assistantMessage, setAssistantMessage] = useState<string>(copy.greetingSpeech);
  const [transcript, setTranscript] = useState('');
  const [textInput, setTextInput] = useState('');
  const [micError, setMicError] = useState<string | null>(null);
  const [matchedCrop, setMatchedCrop] = useState<MatchedCrop | null>(null);
  const [apiResponse, setApiResponse] = useState<MandiApiResponse | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const isCallActiveRef = useRef(callActive);
  isCallActiveRef.current = callActive;
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const lastTranscriptRef = useRef('');
  const hasAutoStartedRef = useRef(false);
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const cropRequestSeqRef = useRef(0);
  const spokenMessageRef = useRef<string>(copy.greetingSpeech);
  const activeFetchKeyRef = useRef<string | null>(null);
  const stageRef = useRef<CallStage>(stage);
  stageRef.current = stage;

  const stopRecognition = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
      } catch {
        // Ignore cleanup errors
      }
      recognitionRef.current = null;
    }
  }, []);

  useEffect(() => {
    setSpeechAvailability(initialSpeechAvailability);
  }, [initialSpeechAvailability]);

  useEffect(() => {
    setSpeechError(initialSpeechError);
  }, [initialSpeechError]);

  // Inspect browser voices on mount / voiceschanged:
  // - Hindi uses SpeechSynthesis only, so missing voice marks availability as 'no-voice'.
  // - Telugu prefers native SpeechSynthesis when available and falls back to Gemini TTS otherwise.
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      if (language === 'hi') {
        setSpeechAvailability('unsupported');
      }
      return;
    }
    const inspectVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length === 0) {
        return;
      }
      const matched = findBrowserVoice(language);
      if (language === 'hi') {
        if (!matched) {
          setSpeechAvailability('no-voice');
        } else {
          setSpeechAvailability((prev) => (prev === 'no-voice' ? 'checking' : prev));
          setSpeechError((prev) =>
            prev && prev.includes('No ') ? null : prev
          );
        }
      } else if (matched) {
        // Native Telugu voice became available; clear any prior Gemini setup/quota error state
        setSpeechAvailability((prev) =>
          prev === 'missing-key' || prev === 'error' || prev === 'no-voice'
            ? 'checking'
            : prev
        );
        setSpeechError(null);
      }
    };
    inspectVoices();
    window.speechSynthesis.addEventListener('voiceschanged', inspectVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', inspectVoices);
    };
  }, [language]);

  // Reset stage cleanly when restarting a call after ending one
  useEffect(() => {
    if (callActive) {
      cropRequestSeqRef.current += 1;
      activeFetchKeyRef.current = null;
      hasAutoStartedRef.current = false;
      setStage('greeting');
      setAssistantMessage(copy.greetingSpeech);
      spokenMessageRef.current = copy.greetingSpeech;
      setTranscript('');
      setMicError(null);
      setApiError(null);
      setMatchedCrop(null);
      setApiResponse(null);
    } else {
      cropRequestSeqRef.current += 1;
      activeFetchKeyRef.current = null;
      stopRecognition();
      stopSpeaking();
      setStage('ended');
    }
  }, [callActive, copy.greetingSpeech, stopRecognition]);

  useEffect(() => {
    return () => {
      isCallActiveRef.current = false;
      cropRequestSeqRef.current += 1;
      activeFetchKeyRef.current = null;
      stopRecognition();
      stopSpeaking();
    };
  }, [stopRecognition]);

  const speakAndTrack = useCallback(
    (text: string, forceUnmuted = false, onComplete?: () => void) => {
      setSpeechAvailability((prev) =>
        prev === 'unsupported' ? 'unsupported' : 'checking'
      );
      setSpeechError(null);
      speakMessage(text, language, forceUnmuted ? false : mutedRef.current, {
        onPlaybackStart: () => {
          if (!isCallActiveRef.current) {
            return;
          }
          setSpeechAvailability('verified');
          setSpeechError(null);
        },
        onDone: (res) => {
          if (!isCallActiveRef.current) {
            return;
          }
          setSpeechAvailability(res.availability);
          setSpeechError(res.errorMessage || null);
          onComplete?.();
        },
      });
    },
    [language]
  );

  const loadCropPrices = useCallback(
    async (
      crop: MatchedCrop,
      targetState: string,
      spokenQuery?: string,
      forceReload = false
    ) => {
      const fetchKey = `${targetState}::${crop.apiCommodity}::${crop.isRiceCategory ? 'rice' : 'std'}`;
      if (!forceReload) {
        if (stageRef.current === 'processing' && activeFetchKeyRef.current === fetchKey) {
          return;
        }
        if (stageRef.current === 'results' && activeFetchKeyRef.current === fetchKey && spokenMessageRef.current) {
          if (spokenQuery) {
            setTranscript(spokenQuery);
          }
          speakAndTrack(spokenMessageRef.current);
          return;
        }
      }

      const requestSeq = ++cropRequestSeqRef.current;
      activeFetchKeyRef.current = fetchKey;
      stopRecognition();
      stopSpeaking();
      setMatchedCrop(crop);
      setApiError(null);
      setMicError(null);
      if (spokenQuery) {
        setTranscript(spokenQuery);
      }
      setStage('processing');

      const cropLabel = crop.displayName[language];
      const localizedState = getLocalizedStateName(targetState, language);
      const processingMsg =
        language === 'te'
          ? `${localizedState}లో ${cropLabel} ధరల వివరాలు తీసుకువస్తున్నాము...`
          : `${localizedState} में ${cropLabel} के मंडी भाव लाए जा रहे हैं...`;
      setAssistantMessage(processingMsg);
      spokenMessageRef.current = '';

      try {
        const result = await fetchMandiPrices(crop.apiCommodity, targetState);
        if (!isCallActiveRef.current || cropRequestSeqRef.current !== requestSeq) {
          return;
        }

        setApiResponse(result);

        if (result.data.length === 0) {
          setStage('empty');
          setAssistantMessage(copy.noDataSpeech);
          spokenMessageRef.current = copy.noDataSpeech;
          speakAndTrack(copy.noDataSpeech);
          return;
        }

        setStage('results');
        const fullSummary = buildResultsSummarySpeech(language, crop, result.data, targetState);
        setAssistantMessage(fullSummary);
        spokenMessageRef.current = fullSummary;
        speakAndTrack(fullSummary);
      } catch (error: unknown) {
        if (!isCallActiveRef.current || cropRequestSeqRef.current !== requestSeq) {
          return;
        }
        activeFetchKeyRef.current = null;
        const message =
          error instanceof Error
            ? error.message
            : copy.errorTitle;
        setApiError(message);
        setApiResponse(null);
        setStage('error');
        setAssistantMessage(copy.errorSpeech);
        spokenMessageRef.current = copy.errorSpeech;
        speakAndTrack(copy.errorSpeech);
      }
    },
    [copy.errorSpeech, copy.errorTitle, copy.noDataSpeech, language, speakAndTrack, stopRecognition]
  );

  const handleRecognizedSpeech = useCallback(
    (rawText: string) => {
      const cleaned = rawText.trim();
      if (!cleaned) {
        return;
      }
      setTranscript(cleaned);
      const crop = identifyCropFromSpeech(cleaned);
      if (!crop) {
        cropRequestSeqRef.current += 1;
        activeFetchKeyRef.current = null;
        setStage('unrecognized');
        setMatchedCrop(null);
        setApiResponse(null);
        setAssistantMessage(copy.unrecognizedSpeech);
        spokenMessageRef.current = copy.unrecognizedSpeech;
        speakAndTrack(copy.unrecognizedSpeech);
        return;
      }
      void loadCropPrices(crop, stateName, cleaned);
    },
    [copy.unrecognizedSpeech, loadCropPrices, speakAndTrack, stateName]
  );

  const startListening = useCallback(() => {
    if (!isCallActiveRef.current) {
      return;
    }

    const RecognitionCtor = getSpeechRecognitionConstructor();
    if (!RecognitionCtor) {
      setMicError(copy.micUnavailableNotice);
      return;
    }

    stopSpeaking();
    stopRecognition();
    if (language === 'te') {
      unlockTeluguAudio();
    }
    setMicError(null);
    lastTranscriptRef.current = '';

    try {
      const recognition = new RecognitionCtor();
      recognition.lang = getSpeechLangTag(language);
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 3;

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        if (!isCallActiveRef.current) {
          return;
        }
        let combined = '';
        let hasFinal = false;
        for (let i = 0; i < event.results.length; i += 1) {
          const item = event.results[i];
          if (item && item[0]) {
            combined += `${item[0].transcript} `;
            if (item.isFinal) {
              hasFinal = true;
            }
          }
        }
        const trimmed = combined.trim();
        lastTranscriptRef.current = trimmed;
        setTranscript(trimmed);

        if (hasFinal && trimmed) {
          stopRecognition();
          handleRecognizedSpeech(trimmed);
        }
      };

      recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
        if (!isCallActiveRef.current) {
          return;
        }
        recognitionRef.current = null;
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setMicError(copy.micPermissionDenied);
        } else if (event.error === 'no-speech') {
          setMicError(copy.micNoSpeech);
        } else {
          setMicError(copy.micGenericError);
        }
        setStage((prev) => (prev === 'listening' ? 'greeting' : prev));
      };

      recognition.onend = () => {
        if (!isCallActiveRef.current) {
          return;
        }
        recognitionRef.current = null;
        const captured = lastTranscriptRef.current.trim();
        setStage((prev) => {
          if (prev !== 'listening') {
            return prev;
          }
          if (captured) {
            setTimeout(() => {
              if (isCallActiveRef.current) {
                handleRecognizedSpeech(captured);
              }
            }, 0);
            return 'processing';
          }
          return 'greeting';
        });
      };

      recognitionRef.current = recognition;
      setStage('listening');
      recognition.start();
    } catch {
      setMicError(copy.micUnavailableNotice);
      setStage('greeting');
    }
  }, [
    copy.micGenericError,
    copy.micNoSpeech,
    copy.micPermissionDenied,
    copy.micUnavailableNotice,
    handleRecognizedSpeech,
    language,
    stopRecognition,
  ]);

  // Automatically activate microphone once the initial greeting finishes speaking
  useEffect(() => {
    if (callActive && greetingDoneCount > 0 && !hasAutoStartedRef.current) {
      hasAutoStartedRef.current = true;
      if (speechSupported) {
        startListening();
      } else {
        setMicError(copy.micUnavailableNotice);
      }
    }
  }, [callActive, copy.micUnavailableNotice, greetingDoneCount, speechSupported, startListening]);

  const handleAskAnotherCrop = () => {
    cropRequestSeqRef.current += 1;
    activeFetchKeyRef.current = null;
    stopRecognition();
    if (language === 'te') {
      unlockTeluguAudio();
    }
    setTranscript('');
    setMicError(null);
    setApiError(null);
    setStage('greeting');
    setAssistantMessage(copy.askAnotherSpeech);
    spokenMessageRef.current = copy.askAnotherSpeech;
    speakAndTrack(copy.askAnotherSpeech, false, () => {
      if (isCallActiveRef.current && speechSupported) {
        startListening();
      }
    });
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = textInput.trim();
    if (!cleaned) {
      return;
    }
    stopRecognition();
    stopSpeaking();
    if (language === 'te') {
      unlockTeluguAudio();
    }
    setTextInput('');
    handleRecognizedSpeech(cleaned);
  };

  const handleQuickCropTap = (cropId: string) => {
    const crop = getCropOptionById(cropId);
    if (!crop) {
      return;
    }
    if (language === 'te') {
      unlockTeluguAudio();
    }
    void loadCropPrices(crop, stateName, crop.displayName[language]);
  };

  const handleRetry = () => {
    if (language === 'te') {
      unlockTeluguAudio();
    }
    if (matchedCrop) {
      void loadCropPrices(matchedCrop, stateName, transcript || undefined, true);
    } else {
      handleAskAnotherCrop();
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (nextMuted) {
      stopSpeaking();
    }
  };

  const handleReplay = () => {
    if (language === 'te') {
      unlockTeluguAudio();
    }
    if (muted) {
      setMuted(false);
    }
    speakAndTrack(spokenMessageRef.current || assistantMessage, true);
  };

  const handleStateSwitch = (nextState: string) => {
    onChangeState(nextState);
    if (matchedCrop && (stage === 'results' || stage === 'empty' || stage === 'error')) {
      if (language === 'te') {
        unlockTeluguAudio();
      }
      void loadCropPrices(matchedCrop, nextState, transcript || undefined, true);
    }
  };

  const retrievedDisplay = formatRetrievedTimestamp(apiResponse?.meta?.source?.retrieved);
  const localizedState = getLocalizedStateName(stateName, language);
  const isListening = stage === 'listening';
  const voiceVerified = speechAvailability === 'verified';
  const voiceUnavailable =
    speechAvailability === 'missing-key' ||
    speechAvailability === 'no-voice' ||
    speechAvailability === 'error' ||
    speechAvailability === 'unsupported';

  // If the user ended the call, show a clean Call Ended screen in the selected language
  if (!callActive) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F6F9F6]">
        <header className="bg-white border-b border-emerald-950/10">
          <div className="max-w-5xl mx-auto px-4 py-3 sm:px-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <BrandMark size="sm" />
              <div className="min-w-0">
                <p className="text-base font-extrabold text-[#112418] truncate">
                  {copy.appName}
                </p>
                <p className="text-xs text-[#3D5244] truncate">
                  {copy.selectedLanguageLabel}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onRequestChangeLanguage}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-emerald-950/15 bg-[#F6F9F6] hover:bg-emerald-50 text-[#112418] text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Globe className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
              <span>{copy.changeLanguage}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 py-8">
          <div className="w-full max-w-lg bg-white rounded-3xl border border-emerald-950/10 p-6 sm:p-8 text-center space-y-6">
            <div className="mx-auto w-fit">
              <BrandMark size="lg" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#112418]">
                {copy.callEndedTitle}
              </h1>
              <p className="text-base text-[#3D5244] leading-relaxed">
                {copy.callEndedBody}
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={onRestartCall}
                className="w-full min-h-[60px] px-6 py-4 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-lg flex items-center justify-center gap-3 cursor-pointer transition-colors"
              >
                <PhoneCall className="w-6 h-6 shrink-0" aria-hidden="true" />
                <span>{copy.callAgainButton}</span>
              </button>

              <button
                type="button"
                onClick={onRequestChangeLanguage}
                className="w-full min-h-[48px] px-5 py-2.5 rounded-xl border border-emerald-950/15 bg-[#F6F9F6] hover:bg-emerald-50 text-[#112418] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Globe className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                <span>{copy.changeLanguage}</span>
              </button>
            </div>
          </div>
        </main>

        <footer className="max-w-5xl w-full mx-auto px-4 py-4 text-center text-xs text-[#3D5244]">
          {copy.simulationFooterNote}
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F9F6]">
      {/* Compact Top Call Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-emerald-950/10">
        <div className="max-w-6xl mx-auto px-4 py-2.5 sm:px-6 flex flex-wrap items-center justify-between gap-3">
          {/* 1. Kisan Awaaz logo & application name + 3. Simulated call status */}
          <div className="flex items-center gap-3 min-w-0">
            <BrandMark size="sm" />
            <div className="min-w-0">
              <p className="text-base sm:text-lg font-extrabold text-[#112418] truncate">
                {copy.appName}
              </p>
              <p className="text-xs font-medium text-emerald-800 truncate">
                {copy.simulatedCallStatus}
              </p>
            </div>
          </div>

          {/* 2. Change Language + 4. Voice On indicator + 5. End Call */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                stopRecognition();
                stopSpeaking();
                onRequestChangeLanguage();
              }}
              className="min-h-[44px] px-3 rounded-xl border border-emerald-950/15 bg-[#F6F9F6] text-[#112418] hover:bg-emerald-50 flex items-center gap-1.5 text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              <Globe className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
              <span>{copy.changeLanguage}</span>
            </button>

            {voiceVerified ? (
              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={muted ? copy.voiceMuted : copy.voiceOn}
                className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-emerald-950/15 bg-[#F6F9F6] text-[#112418] hover:bg-emerald-50 flex items-center justify-center gap-1.5 text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
              >
                {muted ? (
                  <VolumeX className="w-4 h-4 text-red-600 shrink-0" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {muted ? copy.voiceMuted : copy.voiceOn}
                </span>
              </button>
            ) : voiceUnavailable ? (
              <span className="min-h-[44px] px-3 rounded-xl border border-amber-300 bg-amber-50 text-amber-950 flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap">
                <VolumeX className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">{copy.voiceUnavailableBadge}</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={copy.voiceChecking}
                className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-emerald-950/15 bg-[#F6F9F6] text-[#3D5244] hover:bg-emerald-50 flex items-center justify-center gap-1.5 text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
              >
                <Volume2 className="w-4 h-4 text-[#3D5244] shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">
                  {muted ? copy.voiceMuted : copy.voiceChecking}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                stopRecognition();
                stopSpeaking();
                onEndCall();
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <PhoneOff className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{copy.endCall}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-5 sm:px-6 lg:py-8 flex flex-col gap-5">
        {/* Selected Language & 6. State Selection Bar */}
        <section className="bg-white rounded-2xl border border-emerald-950/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm sm:text-base font-bold text-[#112418]">
            {copy.selectedLanguageLabel}
          </p>

          <div className="flex items-center gap-3">
            <label
              htmlFor="call-state-select"
              className="text-sm font-semibold text-[#3D5244] whitespace-nowrap"
            >
              {copy.stateLabel}:
            </label>
            <select
              id="call-state-select"
              value={stateName}
              onChange={(e) => handleStateSwitch(e.target.value)}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F6F9F6] border border-emerald-950/15 text-sm sm:text-base font-semibold text-[#112418] focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {getLocalizedStateName(st, language)}
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* Main 2-Column Workspace */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Assistant, Voice Control, Text Fallback, Crop Buttons */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-emerald-950/10 p-5 sm:p-6 flex flex-col gap-5">
            {/* 7. Kisan Awaaz Assistant Section + 8. Assistant Response & Repeat Audio */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-emerald-800">
                  {copy.assistantSectionTitle}
                </h2>
                <button
                  type="button"
                  onClick={handleReplay}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#EFF5F0] hover:bg-emerald-100 text-emerald-900 text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{copy.repeatAudio}</span>
                </button>
              </div>

              <div className="rounded-2xl bg-[#F6F9F6] border border-emerald-950/10 p-4">
                <p className="text-base sm:text-lg font-medium text-[#112418] leading-relaxed">
                  {assistantMessage}
                </p>
              </div>

              {voiceUnavailable && (
                <div
                  role="status"
                  className="rounded-xl bg-amber-50 border border-amber-300/70 px-3.5 py-2.5 text-xs sm:text-sm text-amber-950 space-y-1"
                >
                  <p>
                    {speechAvailability === 'missing-key'
                      ? copy.voiceMissingKeyBanner
                      : speechAvailability === 'error'
                        ? copy.voicePlaybackErrorBanner
                        : copy.voiceUnavailableBanner}
                  </p>
                  {speechError && speechAvailability !== 'missing-key' && (
                    <p className="text-xs text-amber-900 font-medium">
                      ({speechError})
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* 9. Large Tap to Speak Button + 10. Recognised Speech Text */}
            <div className="flex flex-col gap-3">
              {isListening ? (
                <button
                  type="button"
                  onClick={() => {
                    stopRecognition();
                    setStage('greeting');
                  }}
                  className="w-full min-h-[68px] px-6 py-4 rounded-2xl bg-emerald-800 text-white font-bold text-lg flex items-center justify-center gap-3 cursor-pointer ring-4 ring-emerald-500/30"
                >
                  <Mic className="w-6 h-6 shrink-0" aria-hidden="true" />
                  <span>{copy.listeningPrompt}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startListening}
                  disabled={!speechSupported || stage === 'processing'}
                  className="w-full min-h-[68px] px-6 py-4 rounded-2xl bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-950/15 disabled:text-[#3D5244] disabled:cursor-not-allowed text-white font-bold text-lg flex items-center justify-center gap-3 cursor-pointer transition-colors shadow-xs"
                >
                  {speechSupported ? (
                    <Mic className="w-6 h-6 shrink-0" aria-hidden="true" />
                  ) : (
                    <MicOff className="w-6 h-6 shrink-0" aria-hidden="true" />
                  )}
                  <span>{copy.tapToSpeak}</span>
                </button>
              )}

              {transcript && (
                <div className="rounded-xl bg-[#EFF5F0] border border-emerald-950/10 px-4 py-3 text-sm sm:text-base text-[#112418]">
                  <span className="font-semibold text-[#3D5244]">
                    {copy.recognisedSpeechLabel}{' '}
                  </span>
                  <span className="font-bold">{transcript}</span>
                </div>
              )}

              {micError && (
                <p
                  role="status"
                  className="rounded-xl bg-amber-50 border border-amber-300/70 px-4 py-2.5 text-sm text-amber-950"
                >
                  {micError}
                </p>
              )}
            </div>

            {/* 11. Text Input Fallback */}
            <div className="pt-4 border-t border-emerald-950/10 space-y-2.5">
              <label
                htmlFor="crop-text-fallback"
                className="block text-sm font-semibold text-[#3D5244]"
              >
                {copy.textFallbackLabel}
              </label>

              <form onSubmit={handleTextSubmit} className="flex gap-2">
                <input
                  id="crop-text-fallback"
                  type="text"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder={copy.textPlaceholder}
                  className="flex-1 min-w-0 min-h-[48px] px-3.5 py-2 rounded-xl bg-[#F6F9F6] border border-emerald-950/15 text-base text-[#112418] placeholder:text-[#3D5244]/60 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
                <button
                  type="submit"
                  className="min-h-[48px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{copy.checkPriceButton}</span>
                </button>
              </form>
            </div>

            {/* 12. Crop Selection Buttons */}
            <div className="pt-4 border-t border-emerald-950/10 space-y-3">
              <p className="text-sm font-semibold text-[#3D5244]">
                {copy.cropButtonsHeading}
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {SUPPORTED_CROPS.map((crop) => {
                  const isActive =
                    matchedCrop?.apiCommodity === crop.apiCommodity &&
                    matchedCrop?.isRiceCategory === crop.isRiceCategory;
                  return (
                    <button
                      key={crop.id}
                      type="button"
                      onClick={() => handleQuickCropTap(crop.id)}
                      className={`min-h-[52px] px-3.5 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-emerald-700 text-white border-emerald-700'
                          : 'bg-[#F6F9F6] hover:bg-emerald-50 text-[#112418] border-emerald-950/15'
                      }`}
                    >
                      <span className="block text-base font-bold leading-snug">
                        {crop.label[language]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: 13. Mandi Price Results & 14. Attribution */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {stage === 'greeting' && !apiResponse && !apiError && (
              <div className="bg-white rounded-3xl border border-emerald-950/10 p-6 sm:p-8 text-center space-y-3">
                <h2 className="text-xl font-bold text-[#112418]">{copy.readyHeading}</h2>
                <p className="text-base text-[#3D5244] max-w-md mx-auto leading-relaxed">
                  {copy.readyBody}
                </p>
              </div>
            )}

            {stage === 'listening' && (
              <div className="bg-white rounded-3xl border border-emerald-600/40 p-6 sm:p-8 text-center space-y-3">
                <Mic className="w-10 h-10 text-emerald-700 mx-auto" aria-hidden="true" />
                <h2 className="text-xl font-bold text-[#112418]">{copy.listeningPrompt}</h2>
              </div>
            )}

            {stage === 'processing' && (
              <div className="bg-white rounded-3xl border border-emerald-950/10 p-8 text-center space-y-3">
                <Loader2
                  className="w-10 h-10 text-emerald-700 mx-auto animate-spin"
                  aria-hidden="true"
                />
                <h2 className="text-xl font-bold text-[#112418]">{copy.fetchingPrices}</h2>
                <p className="text-sm font-medium text-[#3D5244]">{localizedState}</p>
              </div>
            )}

            {stage === 'unrecognized' && (
              <div className="bg-white rounded-3xl border border-amber-400/60 p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h2 className="text-lg font-bold text-[#112418]">
                      {copy.unrecognizedTitle}
                    </h2>
                    <p className="mt-1 text-base text-[#3D5244] leading-relaxed">
                      {copy.unrecognizedBody}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAskAnotherCrop}
                  className="min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm flex items-center gap-2 cursor-pointer"
                >
                  <Mic className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{copy.askAnotherCrop}</span>
                </button>
              </div>
            )}

            {stage === 'error' && (
              <div className="bg-white rounded-3xl border border-red-300 p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h2 className="text-lg font-bold text-[#112418]">{copy.errorTitle}</h2>
                    {apiError && (
                      <p className="mt-1.5 text-sm text-[#3D5244]">{apiError}</p>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleRetry}
                    className="min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm flex items-center gap-2 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{copy.retryButton}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleAskAnotherCrop}
                    className="min-h-[48px] px-5 py-2.5 rounded-xl border border-emerald-950/15 bg-[#F6F9F6] hover:bg-emerald-50 text-[#112418] font-bold text-sm cursor-pointer"
                  >
                    {copy.askAnotherCrop}
                  </button>
                </div>
              </div>
            )}

            {stage === 'empty' && matchedCrop && (
              <div className="bg-white rounded-3xl border border-emerald-950/10 p-6 sm:p-8 space-y-4">
                <div className="flex items-start gap-3">
                  <Info className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold text-[#3D5244]">
                      {matchedCrop.displayName[language]} <span aria-hidden="true">·</span>{' '}
                      {localizedState}
                    </p>
                    <h2 className="mt-1 text-xl font-bold text-[#112418]">
                      {copy.noDataTitle}
                    </h2>
                    <p className="mt-2 text-base text-[#3D5244] leading-relaxed">
                      {copy.noDataBody}
                    </p>
                  </div>
                </div>

                {matchedCrop.isRiceCategory && (
                  <div className="rounded-2xl bg-amber-50 border border-amber-300/70 p-4 text-sm text-amber-950">
                    <p className="font-semibold leading-relaxed">{copy.riceCategoryNotice}</p>
                  </div>
                )}

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleAskAnotherCrop}
                    className="min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm flex items-center gap-2 cursor-pointer"
                  >
                    <Mic className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{copy.askAnotherCrop}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopRecognition();
                      stopSpeaking();
                      onEndCall();
                    }}
                    className="min-h-[48px] px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm cursor-pointer"
                  >
                    {copy.endCall}
                  </button>
                </div>
              </div>
            )}

            {stage === 'results' && matchedCrop && apiResponse && (
              <div className="space-y-4">
                {/* Summary Header */}
                <div className="bg-white rounded-3xl border border-emerald-950/10 p-5 sm:p-6 space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-emerald-800">
                        {localizedState} <span aria-hidden="true">·</span>{' '}
                        {copy.marketsReportedLabel(apiResponse.data.length)}
                      </p>
                      <h2 className="text-2xl font-extrabold text-[#112418] mt-0.5">
                        {matchedCrop.displayName[language]}
                      </h2>
                    </div>
                    <p className="text-xs font-medium text-[#3D5244]">
                      {copy.sortedHighestFirst}
                    </p>
                  </div>

                  {matchedCrop.isRiceCategory && (
                    <div className="rounded-2xl bg-amber-50 border border-amber-300/70 p-4 text-sm text-amber-950">
                      <p className="font-semibold leading-relaxed">{copy.riceCategoryNotice}</p>
                    </div>
                  )}

                  <div className="rounded-2xl bg-[#EFF5F0] border border-emerald-950/10 p-4 text-sm text-[#112418]">
                    <p className="font-semibold leading-relaxed">{copy.comparisonNote}</p>
                  </div>
                </div>

                {/* ALL Available Market Records Sorted Highest Modal Price First */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {apiResponse.data.map((record, index) => (
                    <MandiCard
                      key={`${record.market || 'market'}-${record.variety || 'var'}-${record.grade || 'grade'}-${index}`}
                      record={record}
                      isTopModalPrice={index === 0}
                      language={language}
                    />
                  ))}
                </div>

                {/* Ask Another Crop & End Call Buttons */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleAskAnotherCrop}
                    className="min-h-[52px] px-6 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-base flex items-center gap-2 cursor-pointer"
                  >
                    <Mic className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>{copy.askAnotherCrop}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopRecognition();
                      stopSpeaking();
                      onEndCall();
                    }}
                    className="min-h-[52px] px-6 py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-base flex items-center gap-2 cursor-pointer"
                  >
                    <PhoneOff className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>{copy.endCall}</span>
                  </button>
                </div>

                {/* 14. Data Source Attribution & Retrieval Date */}
                <footer className="bg-white rounded-2xl border border-emerald-950/10 p-4 sm:p-5 text-xs text-[#3D5244] space-y-2">
                  {retrievedDisplay && (
                    <p>
                      <strong className="font-semibold text-[#112418]">
                        {copy.retrievedAtLabel}:
                      </strong>{' '}
                      <span className="tabular-nums">{retrievedDisplay}</span>
                    </p>
                  )}
                  <p>
                    <strong className="font-semibold text-[#112418]">
                      {copy.sourceAttributionLabel}:
                    </strong>{' '}
                    {apiResponse.meta?.source?.attribution || REQUIRED_ATTRIBUTION}
                  </p>
                  <p>
                    <a
                      href={apiResponse.meta?.source?.url || OFFICIAL_DATASET_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-800 underline font-semibold inline-flex items-center gap-1"
                    >
                      <span>{copy.officialDatasetLinkLabel}</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </p>
                  <p className="pt-2 border-t border-emerald-950/10 leading-relaxed">
                    {copy.thirdPartyWrapperNote}
                  </p>
                </footer>
              </div>
            )}

            {/* Show Attribution Footer even before a crop is searched or on empty state */}
            {stage !== 'results' && (
              <footer className="bg-white rounded-2xl border border-emerald-950/10 p-4 text-xs text-[#3D5244] space-y-1.5">
                <p>
                  <strong className="font-semibold text-[#112418]">
                    {copy.sourceAttributionLabel}:
                  </strong>{' '}
                  {REQUIRED_ATTRIBUTION}
                </p>
                <p>
                  <a
                    href={OFFICIAL_DATASET_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-800 underline font-semibold inline-flex items-center gap-1"
                  >
                    <span>{copy.officialDatasetLinkLabel}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </p>
                <p className="leading-relaxed">{copy.thirdPartyWrapperNote}</p>
              </footer>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
