import { useEffect, useRef, useState } from 'react';
import type { Language, SpeechAvailability } from './types/mandi';
import { UI_COPY, speakMessage, stopSpeaking, unlockTeluguAudio } from './utils/speechContent';
import { WelcomeScreen } from './components/WelcomeScreen';
import { CallScreen } from './components/CallScreen';

export default function App() {
  // Start with no pre-selected language so the welcome screen always appears first
  const [language, setLanguage] = useState<Language | null>(null);
  const [stateName, setStateName] = useState<string>('Telangana');
  const [callActive, setCallActive] = useState<boolean>(false);
  const [greetingDoneCount, setGreetingDoneCount] = useState<number>(0);
  const [initialSpeechAvailability, setInitialSpeechAvailability] =
    useState<SpeechAvailability>('checking');
  const [initialSpeechError, setInitialSpeechError] = useState<string | null>(null);

  const callSessionRef = useRef<number>(0);

  // Pre-warm browser speech voices while user is on the WelcomeScreen
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    const loadVoices = () => {
      window.speechSynthesis.getVoices();
    };
    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
    };
  }, []);

  const startSimulatedCall = (targetLang: Language) => {
    callSessionRef.current += 1;
    const sessionToken = callSessionRef.current;

    setGreetingDoneCount(0);
    setInitialSpeechAvailability('checking');
    setInitialSpeechError(null);
    setCallActive(true);

    // Invoke speechSynthesis synchronously inside the user click handler
    // so mobile and desktop browsers allow audio playback cleanly.
    speakMessage(UI_COPY[targetLang].greetingSpeech, targetLang, false, {
      onPlaybackStart: () => {
        if (callSessionRef.current === sessionToken) {
          setInitialSpeechAvailability('verified');
          setInitialSpeechError(null);
        }
      },
      onDone: (doneResult) => {
        if (callSessionRef.current !== sessionToken) {
          return;
        }
        setInitialSpeechAvailability(doneResult.availability);
        setInitialSpeechError(doneResult.errorMessage || null);
        setGreetingDoneCount((prev) => prev + 1);
      },
    });
  };

  const handleSelectLanguage = (selected: Language) => {
    stopSpeaking();
    if (selected === 'te') {
      unlockTeluguAudio();
    }
    setLanguage(selected);
    startSimulatedCall(selected);
  };

  const handleRequestChangeLanguage = () => {
    callSessionRef.current += 1;
    stopSpeaking();
    setCallActive(false);
    setGreetingDoneCount(0);
    setInitialSpeechAvailability('checking');
    setInitialSpeechError(null);
    setLanguage(null);
  };

  const handleEndCall = () => {
    callSessionRef.current += 1;
    stopSpeaking();
    setCallActive(false);
    setGreetingDoneCount(0);
  };

  const handleRestartCall = () => {
    if (language) {
      if (language === 'te') {
        unlockTeluguAudio();
      }
      startSimulatedCall(language);
    }
  };

  if (language === null) {
    return <WelcomeScreen onSelectLanguage={handleSelectLanguage} />;
  }

  return (
    <CallScreen
      language={language}
      stateName={stateName}
      callActive={callActive}
      greetingDoneCount={greetingDoneCount}
      initialSpeechAvailability={initialSpeechAvailability}
      initialSpeechError={initialSpeechError}
      onRequestChangeLanguage={handleRequestChangeLanguage}
      onChangeState={setStateName}
      onEndCall={handleEndCall}
      onRestartCall={handleRestartCall}
    />
  );
}
