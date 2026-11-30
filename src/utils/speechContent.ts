import type {
  Language,
  MandiRecord,
  MatchedCrop,
  SpeakResult,
  SpeechAvailability,
} from '../types/mandi';

export const INDIAN_STATES = [
  'Telangana',
  'Andhra Pradesh',
  'Maharashtra',
  'Karnataka',
  'Madhya Pradesh',
  'Uttar Pradesh',
  'Tamil Nadu',
  'Gujarat',
  'Rajasthan',
  'Punjab',
  'Haryana',
] as const;

const STATE_NAMES: Record<string, Record<Language, string>> = {
  Telangana: { te: 'తెలంగాణ', hi: 'तेलंगाना' },
  'Andhra Pradesh': { te: 'ఆంధ్రప్రదేశ్', hi: 'आंध्र प्रदेश' },
  Maharashtra: { te: 'మహారాష్ట్ర', hi: 'महाराष्ट्र' },
  Karnataka: { te: 'కర్ణాటక', hi: 'कर्नाटक' },
  'Madhya Pradesh': { te: 'మధ్యప్రదేశ్', hi: 'मध्य प्रदेश' },
  'Uttar Pradesh': { te: 'ఉత్తరప్రదేశ్', hi: 'उत्तर प्रदेश' },
  'Tamil Nadu': { te: 'తమిళనాడు', hi: 'तमिलनाडु' },
  Gujarat: { te: 'గుజరాత్', hi: 'गुजरात' },
  Rajasthan: { te: 'రాజస్థాన్', hi: 'राजस्थान' },
  Punjab: { te: 'పంజాబ్', hi: 'पंजाब' },
  Haryana: { te: 'హర్యానా', hi: 'हरियाणा' },
};

export function getLocalizedStateName(stateName: string, lang: Language): string {
  return STATE_NAMES[stateName]?.[lang] || stateName;
}

export const OFFICIAL_DATASET_URL =
  'https://www.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070';

export const REQUIRED_ATTRIBUTION =
  'Mandi prices from Agmarknet, published on data.gov.in under the Government Open Data License - India.';

export interface LanguageMetadata {
  code: Language;
  nativeName: string;
  englishName: string;
  speechLangTag: string;
  welcomeSubtitle: string;
}

export const SUPPORTED_LANGUAGES: readonly LanguageMetadata[] = [
  {
    code: 'te',
    nativeName: 'తెలుగు',
    englishName: 'Telugu',
    speechLangTag: 'te-IN',
    welcomeSubtitle: 'తెలుగులో మాట్లాడి మండి ధరలు తెలుసుకోండి',
  },
  {
    code: 'hi',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
    speechLangTag: 'hi-IN',
    welcomeSubtitle: 'हिन्दी में बोलकर मंडी भाव जानें',
  },
];

export interface LocaleStrings {
  appName: string;
  selectedLanguageLabel: string;
  changeLanguage: string;
  simulatedCallStatus: string;
  voiceChecking: string;
  voiceOn: string;
  voiceMuted: string;
  voiceUnavailableBadge: string;
  voiceMissingKeyBanner: string;
  voiceUnavailableBanner: string;
  voicePlaybackErrorBanner: string;
  endCall: string;
  callEndedTitle: string;
  callEndedBody: string;
  callAgainButton: string;
  stateLabel: string;
  assistantSectionTitle: string;
  repeatAudio: string;
  tapToSpeak: string;
  listeningPrompt: string;
  stopListening: string;
  recognisedSpeechLabel: string;
  micUnavailableNotice: string;
  micPermissionDenied: string;
  micNoSpeech: string;
  micGenericError: string;
  textFallbackLabel: string;
  textPlaceholder: string;
  checkPriceButton: string;
  cropButtonsHeading: string;
  readyHeading: string;
  readyBody: string;
  fetchingPrices: string;
  marketsReportedLabel: (count: number) => string;
  sortedHighestFirst: string;
  highestModalLabel: string;
  modalPriceLabel: string;
  perQuintalUnit: string;
  minMaxLabel: string;
  varietyGradeLabel: string;
  reportDateLabel: string;
  notReportedText: string;
  riceCategoryNotice: string;
  comparisonNote: string;
  askAnotherCrop: string;
  noDataTitle: string;
  noDataBody: string;
  noDataSpeech: string;
  errorTitle: string;
  errorSpeech: string;
  retryButton: string;
  unrecognizedTitle: string;
  unrecognizedBody: string;
  unrecognizedSpeech: string;
  greetingSpeech: string;
  askAnotherSpeech: string;
  retrievedAtLabel: string;
  sourceAttributionLabel: string;
  officialDatasetLinkLabel: string;
  thirdPartyWrapperNote: string;
  simulationFooterNote: string;
}

export const UI_COPY: Record<Language, LocaleStrings> = {
  te: {
    appName: 'కిసాన్ ఆవాజ్',
    selectedLanguageLabel: 'ఎంచుకున్న భాష: తెలుగు',
    changeLanguage: 'భాష మార్చండి',
    simulatedCallStatus: 'అనుకరణ ఉచిత కాల్ · కనెక్ట్ అయింది',
    voiceChecking: 'వాయిస్ తనిఖీ చేస్తోంది',
    voiceOn: 'వాయిస్ ఆన్',
    voiceMuted: 'మ్యూట్',
    voiceUnavailableBadge: 'తెలుగు ఆడియో లేదు',
    voiceMissingKeyBanner:
      'తెలుగు వాయిస్ ఆడియో కోసం సర్వర్‌లో Gemini API కీ (GEMINI_API_KEY) అవసరం. అయినా మీరు కింద తెలుగులో మండి ధరలను చూడవచ్చు.',
    voiceUnavailableBanner:
      'ప్రస్తుతం తెలుగు వాయిస్ ఆడియో అందుబాటులో లేదు. దయచేసి కింద రాసిన సమాధానాన్ని చదవండి.',
    voicePlaybackErrorBanner:
      'తెలుగు వాయిస్ ఆడియో ప్లే చేయడంలో సమస్య వచ్చింది. దయచేసి కింద రాసిన సమాధానాన్ని చదవండి.',
    endCall: 'కాల్ ఆపండి',
    callEndedTitle: 'కాల్ ముగిసింది',
    callEndedBody:
      'మీరు ఎప్పుడైనా మళ్లీ కాల్ చేసి మీ పంట మండి ధరలను తెలుసుకోవచ్చు.',
    callAgainButton: 'మళ్లీ కాల్ చేయండి',
    stateLabel: 'రాష్ట్రం ఎంచుకోండి',
    assistantSectionTitle: 'కిసాన్ ఆవాజ్ సహాయకుడు',
    repeatAudio: 'మళ్ళీ వినండి',
    tapToSpeak: 'మాట్లాడటానికి నొక్కండి',
    listeningPrompt: 'వింటున్నాము... మీ పంట పేరు చెప్పండి',
    stopListening: 'వినిపించడం ఆపండి',
    recognisedSpeechLabel: 'మీరు చెప్పినది:',
    micUnavailableNotice:
      'ఈ బ్రౌజర్‌లో మైక్రోఫోన్ ద్వారా వాయిస్ గుర్తింపు అందుబాటులో లేదు. దయచేసి కింద పంట పేరు టైప్ చేయండి లేదా బటన్ నొక్కండి.',
    micPermissionDenied:
      'మైక్రోఫోన్ అనుమతి ఇవ్వబడలేదు. దయచేసి కింద పంట పేరు టైప్ చేయండి లేదా పంట బటన్ నొక్కండి.',
    micNoSpeech:
      'మీ మాట స్పష్టంగా వినిపించలేదు. దయచేసి మైక్ బటన్ మళ్లీ నొక్కండి లేదా కింద పంటను ఎంచుకోండి.',
    micGenericError:
      'వాయిస్ గుర్తింపులో ఇబ్బంది కలిగింది. దయచేసి మళ్లీ ప్రయత్నించండి లేదా కింద పంట పేరు టైప్ చేయండి.',
    textFallbackLabel: 'మైక్ అందుబాటులో లేకపోతే పంట పేరు ఇక్కడ రాయండి:',
    textPlaceholder: 'ఉదాహరణ: టమాటా, వరి, పచ్చిమిర్చి, పత్తి, మొక్కజొన్న',
    checkPriceButton: 'ధర చూడండి',
    cropButtonsHeading: 'లేదా నేరుగా పంటను ఎంచుకోండి:',
    readyHeading: 'మీ పంట మండి ధర తెలుసుకోవడానికి సిద్ధంగా ఉన్నాము',
    readyBody:
      'పైన ఉన్న మైక్ బటన్ నొక్కి మీ పంట పేరు తెలుగులో చెప్పండి, లేదా కింద ఉన్న పంటలలో ఒకదానిని ఎంచుకోండి.',
    fetchingPrices: 'మండి ధరల వివరాలు తీసుకువస్తున్నాము...',
    marketsReportedLabel: (count) => `${count} మార్కెట్ల నివేదికలు లభించాయి`,
    sortedHighestFirst: 'అత్యధిక మోడల్ ధర నుండి క్రమంలో చూపబడ్డాయి',
    highestModalLabel: 'అత్యధిక మోడల్ ధర',
    modalPriceLabel: 'మోడల్ ధర',
    perQuintalUnit: 'క్వింటాల్‌కు (100 కిలోలు)',
    minMaxLabel: 'కనిష్ట – గరిష్ట ధర',
    varietyGradeLabel: 'రకం మరియు గ్రేడ్',
    reportDateLabel: 'నివేదించిన తేదీ',
    notReportedText: 'నమోదు కాలేదు',
    riceCategoryNotice:
      'గమనిక: ఇక్కడ చూపించిన ధరలు సాధారణ వరి రకానికి (Paddy Common) చెందినవి. అన్ని బియ్యం రకాల ధరలు ఒకే విధంగా ఉండవు.',
    comparisonNote:
      'ముఖ్య గమనిక: అత్యధిక ధర ఉన్న మార్కెట్ ఎల్లప్పుడూ లాభదాయకం కాకపోవచ్చు. మార్కెట్‌కు వెళ్లే ముందు ప్రయాణ దూరం మరియు రవాణా ఖర్చులను కూడా పరిగణించండి.',
    askAnotherCrop: 'మరో పంట గురించి అడగండి',
    noDataTitle: 'ఈ రోజు ఈ పంటకు మండి ధరలు అందుబాటులో లేవు',
    noDataBody:
      'ఎంచుకున్న రాష్ట్రంలో ఈ రోజు ఈ పంటకు సంబంధించిన మార్కెట్ నివేదికలు నమోదు కాలేదు. మేము పాత ధరలను లేదా ఊహాజనిత ధరలను చూపించము. దయచేసి మరో పంట గురించి అడగండి.',
    noDataSpeech:
      'క్షమించండి, ఎంచుకున్న రాష్ట్రంలో ఈ రోజు ఈ పంటకు మండి ధరల నివేదికలు అందుబాటులో లేవు. దయచేసి మరో పంట పేరు చెప్పండి.',
    errorTitle: 'మండి ధరల సమాచారం పొందలేకపోయాము',
    errorSpeech:
      'క్షమించండి, ప్రస్తుతం మండి ధరల సమాచారాన్ని తీసుకురాలేకపోయాము. దయచేసి కాసేపటి తర్వాత మళ్లీ ప్రయత్నించండి.',
    retryButton: 'మళ్లీ ప్రయత్నించండి',
    unrecognizedTitle: 'పంట పేరు స్పష్టంగా అర్థం కాలేదు',
    unrecognizedBody:
      'దయచేసి టమాటా, వరి, బియ్యం, పచ్చిమిర్చి, పత్తి లేదా మొక్కజొన్నలో ఒకదానిని చెప్పండి లేదా కింద బటన్ నొక్కండి.',
    unrecognizedSpeech:
      'క్షమించండి, మీరు చెప్పిన పంట పేరు స్పష్టంగా అర్థం కాలేదు. దయచేసి టమాటా, వరి, పచ్చిమిర్చి, పత్తి లేదా మొక్కజొన్న అని చెప్పండి.',
    greetingSpeech:
      'నమస్కారం! కిసాన్ ఆవాజ్‌కు స్వాగతం. ఈ రోజు మీరు ఏ పంట మండి ధర తెలుసుకోవాలనుకుంటున్నారు? టమాటా, వరి, పచ్చిమిర్చి, పత్తి లేదా మొక్కజొన్న అని చెప్పండి.',
    askAnotherSpeech:
      'మీరు ఇంకా ఏ పంట మండి ధర తెలుసుకోవాలనుకుంటున్నారు? దయచేసి పంట పేరు చెప్పండి.',
    retrievedAtLabel: 'సమాచారం సేకరించిన సమయం',
    sourceAttributionLabel: 'సమాచార మూలం',
    officialDatasetLinkLabel: 'అధికారిక డేటాసెట్ (data.gov.in)',
    thirdPartyWrapperNote:
      'ఈ ధరలు ప్రభుత్వ-నివేదిత ఆగ్‌మార్క్‌నెట్ (Agmarknet) డేటాను అందించే మూడవ పక్ష (third-party) API ద్వారా సేకరించబడ్డాయి; ఇది నేరుగా ప్రభుత్వ నిర్వహణలోని API కాదు.',
    simulationFooterNote:
      'ఇది బ్రౌజర్ ఆధారిత ఉచిత కాల్ అనుకరణ మాత్రమే (నిజమైన ఫోన్ కాల్ లేదా వాట్సాప్ సేవ కాదు).',
  },
  hi: {
    appName: 'किसान आवाज़',
    selectedLanguageLabel: 'चुनी गई भाषा: हिन्दी',
    changeLanguage: 'भाषा बदलें',
    simulatedCallStatus: 'सिमुलेटेड टोल-फ्री कॉल · जुड़ा हुआ है',
    voiceChecking: 'आवाज़ जांची जा रही है',
    voiceOn: 'आवाज़ चालू',
    voiceMuted: 'आवाज़ बंद',
    voiceUnavailableBadge: 'हिन्दी आवाज़ नहीं है',
    voiceMissingKeyBanner:
      'इस ब्राउज़र या डिवाइस में हिन्दी (hi-IN) आवाज़ उपलब्ध नहीं है। कृपया नीचे लिखा हुआ उत्तर पढ़ें।',
    voiceUnavailableBanner:
      'इस ब्राउज़र या डिवाइस में हिन्दी (hi-IN) आवाज़ उपलब्ध नहीं है। कृपया नीचे लिखा हुआ उत्तर पढ़ें।',
    voicePlaybackErrorBanner:
      'इस डिवाइस में हिन्दी आवाज़ चलाने में त्रुटि हुई है। कृपया नीचे लिखा हुआ उत्तर पढ़ें।',
    endCall: 'कॉल समाप्त करें',
    callEndedTitle: 'कॉल समाप्त हो गई है',
    callEndedBody:
      'आप किसी भी समय दोबारा कॉल करके अपनी फसल के मंडी भाव जान सकते हैं।',
    callAgainButton: 'फिर से कॉल करें',
    stateLabel: 'राज्य चुनें',
    assistantSectionTitle: 'किसान आवाज़ सहायक',
    repeatAudio: 'फिर से सुनें',
    tapToSpeak: 'बोलने के लिए दबाएं',
    listeningPrompt: 'सुन रहे हैं... अपनी फसल का नाम बोलें',
    stopListening: 'सुनना रोकें',
    recognisedSpeechLabel: 'आपने कहा:',
    micUnavailableNotice:
      'इस ब्राउज़र में माइक से बोलने की सुविधा उपलब्ध नहीं है। कृपया नीचे फसल का नाम लिखें या बटन दबाएं।',
    micPermissionDenied:
      'माइक्रोफ़ोन की अनुमति नहीं मिली है। कृपया नीचे फसल का नाम लिखें या फसल बटन दबाएं।',
    micNoSpeech:
      'आवाज़ स्पष्ट सुनाई नहीं दी। कृपया माइक बटन फिर से दबाएं या नीचे से फसल चुनें।',
    micGenericError:
      'आवाज़ पहचानने में समस्या आई। कृपया फिर कोशिश करें या नीचे फसल का नाम लिखें।',
    textFallbackLabel: 'यदि माइक उपलब्ध नहीं है, तो यहाँ फसल का नाम लिखें:',
    textPlaceholder: 'उदाहरण: टमाटर, धान, हरी मिर्च, कपास, मक्का',
    checkPriceButton: 'भाव देखें',
    cropButtonsHeading: 'या सीधे फसल चुनें:',
    readyHeading: 'आपकी फसल का मंडी भाव बताने के लिए तैयार',
    readyBody:
      'ऊपर दिया गया माइक बटन दबाएं और अपनी फसल का नाम हिन्दी में बोलें, या नीचे से कोई फसल चुनें।',
    fetchingPrices: 'मंडी भाव की जानकारी लाई जा रही है...',
    marketsReportedLabel: (count) => `${count} मंडियों की रिपोर्ट उपलब्ध हैं`,
    sortedHighestFirst: 'सबसे अधिक मॉडल भाव से कम भाव के क्रम में',
    highestModalLabel: 'सबसे अधिक मॉडल भाव',
    modalPriceLabel: 'मॉडल भाव',
    perQuintalUnit: 'प्रति क्विंटल (100 किलो)',
    minMaxLabel: 'न्यूनतम – अधिकतम भाव',
    varietyGradeLabel: 'किस्म और ग्रेड',
    reportDateLabel: 'रिपोर्ट की तारीख',
    notReportedText: 'दर्ज नहीं',
    riceCategoryNotice:
      'ध्यान दें: यहाँ दिखाए गए भाव सामान्य धान (Paddy Common) के हैं। सभी चावल किस्मों के भाव एक जैसे नहीं होते।',
    comparisonNote:
      'जरूरी सलाह: सबसे अधिक भाव वाली मंडी हमेशा सबसे बेहतर नहीं होती। मंडी जाने से पहले आने-जाने की दूरी और परिवहन खर्च को भी ध्यान में रखें।',
    askAnotherCrop: 'दूसरी फसल के बारे में पूछें',
    noDataTitle: 'आज इस फसल के मंडी भाव उपलब्ध नहीं हैं',
    noDataBody:
      'चुने गए राज्य में आज इस फसल के लिए किसी मंडी की रिपोर्ट दर्ज नहीं हुई है। हम पुराने या काल्पनिक भाव नहीं दिखाते। कृपया किसी दूसरी फसल के बारे में पूछें।',
    noDataSpeech:
      'माफ़ कीजिए, चुने गए राज्य में आज इस फसल के लिए मंडी भाव उपलब्ध नहीं हैं। कृपया किसी दूसरी फसल का नाम बोलें।',
    errorTitle: 'मंडी भाव की जानकारी नहीं मिल सकी',
    errorSpeech:
      'माफ़ कीजिए, अभी मंडी भाव की जानकारी प्राप्त नहीं हो सकी। कृपया थोड़ी देर बाद फिर प्रयास करें।',
    retryButton: 'फिर कोशिश करें',
    unrecognizedTitle: 'फसल का नाम स्पष्ट समझ नहीं आया',
    unrecognizedBody:
      'कृपया टमाटर, धान, चावल, हरी मिर्च, कपास या मक्का में से कोई एक नाम बोलें या नीचे से चुनें।',
    unrecognizedSpeech:
      'माफ़ कीजिए, फसल का नाम स्पष्ट समझ नहीं आया। कृपया टमाटर, धान, हरी मिर्च, कपास या मक्का बोलें।',
    greetingSpeech:
      'नमस्ते! किसान आवाज़ में आपका स्वागत है। आज आप किस फसल का मंडी भाव जानना चाहते हैं? टमाटर, धान, हरी मिर्च, कपास या मक्का बोलें।',
    askAnotherSpeech:
      'आप किस दूसरी फसल का मंडी भाव जानना चाहते हैं? कृपया फसल का नाम बोलें।',
    retrievedAtLabel: 'डेटा प्राप्त होने का समय',
    sourceAttributionLabel: 'डेटा स्रोत',
    officialDatasetLinkLabel: 'आधिकारिक डेटासेट (data.gov.in)',
    thirdPartyWrapperNote:
      'यह जानकारी सरकारी रिपोर्ट पर आधारित एगमार्कनेट (Agmarknet) डेटा के एक थर्ड-पार्टी API के माध्यम से ली गई है; यह कोई सरकारी संचालित API नहीं है।',
    simulationFooterNote:
      'यह ब्राउज़र में चलने वाला टोल-फ्री कॉल सिमुलेशन है (असली फोन कॉल या व्हाट्सएप सेवा नहीं है)।',
  },
};

const TELUGU_MONTHS = [
  'జనవరి',
  'ఫిబ్రవరి',
  'మార్చి',
  'ఏప్రిల్',
  'మే',
  'జూన్',
  'జూలై',
  'ఆగస్టు',
  'సెప్టెంబర్',
  'అక్టోబర్',
  'నవంబర్',
  'డిసెంబర్',
];

const HINDI_MONTHS = [
  'जनवरी',
  'फ़रवरी',
  'मार्च',
  'अप्रैल',
  'मई',
  'जून',
  'जुलाई',
  'अगस्त',
  'सितंबर',
  'अक्टूबर',
  'नवंबर',
  'दिसंबर',
];

export function formatReportDateForLanguage(
  isoDate: string | undefined,
  lang: Language
): string | null {
  if (!isoDate) {
    return null;
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) {
    return isoDate.trim();
  }
  const monthIdx = Number.parseInt(match[2], 10) - 1;
  const day = Number.parseInt(match[3], 10);
  if (monthIdx < 0 || monthIdx > 11 || Number.isNaN(day)) {
    return isoDate.trim();
  }
  if (lang === 'te') {
    return `${TELUGU_MONTHS[monthIdx]} ${day}`;
  }
  return `${day} ${HINDI_MONTHS[monthIdx]}`;
}

function formatMarketWithDistrict(record: MandiRecord, lang: Language): string {
  const market = record.market?.trim() || (lang === 'te' ? 'మార్కెట్' : 'मंडी');
  const district = record.district?.trim();
  if (!district) {
    return market;
  }
  if (market.toLowerCase().includes(district.toLowerCase())) {
    return market;
  }
  return lang === 'te'
    ? `${district} జిల్లాలోని ${market}`
    : `${district} की ${market}`;
}

function formatPriceNumber(price: number): string {
  return price.toLocaleString('en-IN');
}

export interface PriceComparisonMetrics {
  totalMarkets: number;
  highest: MandiRecord;
  highestPrice: number;
  second?: MandiRecord;
  secondPrice?: number;
  third?: MandiRecord;
  thirdPrice?: number;
  lowest: MandiRecord;
  lowestPrice: number;
  diffHighestVsSecond: number;
  diffHighestVsThird: number;
  diffHighestVsLowest: number;
}

export function calculatePriceComparisonMetrics(
  records: MandiRecord[]
): PriceComparisonMetrics | null {
  // Always calculate strictly from numeric modal_price values sorted highest to lowest.
  const validRecords = records
    .filter(
      (r) => typeof r.modal_price === 'number' && Number.isFinite(r.modal_price)
    )
    .sort((a, b) => (b.modal_price as number) - (a.modal_price as number));

  if (validRecords.length === 0) {
    return null;
  }

  const highest = validRecords[0];
  const highestPrice = highest.modal_price as number;
  const second = validRecords[1];
  const secondPrice = second ? (second.modal_price as number) : undefined;
  const third = validRecords[2];
  const thirdPrice = third ? (third.modal_price as number) : undefined;
  const lowest = validRecords[validRecords.length - 1];
  const lowestPrice = lowest.modal_price as number;

  return {
    totalMarkets: records.length,
    highest,
    highestPrice,
    second,
    secondPrice,
    third,
    thirdPrice,
    lowest,
    lowestPrice,
    diffHighestVsSecond: secondPrice !== undefined ? highestPrice - secondPrice : 0,
    diffHighestVsThird: thirdPrice !== undefined ? highestPrice - thirdPrice : 0,
    diffHighestVsLowest: highestPrice - lowestPrice,
  };
}

export function buildResultsSummarySpeech(
  lang: Language,
  crop: MatchedCrop,
  records: MandiRecord[],
  stateName: string
): string {
  const localizedState = getLocalizedStateName(stateName, lang);
  const metrics = calculatePriceComparisonMetrics(records);

  if (!metrics) {
    return lang === 'te'
      ? `${localizedState}లో ${crop.displayName.te} కోసం ${records.length} మార్కెట్ల వివరాలు లభించాయి, కానీ మోడల్ ధర నమోదు కాలేదు.`
      : `${localizedState} में ${crop.displayName.hi} के लिए ${records.length} मंडियों की जानकारी मिली है, लेकिन मॉडल भाव दर्ज नहीं है।`;
  }

  const {
    totalMarkets,
    highest,
    highestPrice,
    second,
    secondPrice,
    third,
    thirdPrice,
    lowest,
    lowestPrice,
    diffHighestVsSecond,
    diffHighestVsThird,
    diffHighestVsLowest,
  } = metrics;

  const reportDateText = formatReportDateForLanguage(highest.date, lang);
  const highestName = formatMarketWithDistrict(highest, lang);
  const secondName = second ? formatMarketWithDistrict(second, lang) : '';
  const thirdName = third ? formatMarketWithDistrict(third, lang) : '';
  const lowestName = formatMarketWithDistrict(lowest, lang);

  if (lang === 'te') {
    const parts: string[] = [];

    if (crop.isRiceCategory) {
      parts.push(
        'గమనిక: ఇవి సాధారణ వరి ధరలు, అన్ని బియ్యం రకాల ధరలు ఒకేలా ఉండవు.'
      );
    }

    // 1. Number of markets reporting prices
    parts.push(
      `ఈ రోజు ${localizedState}లో ${crop.displayName.te} పంటకు సంబంధించి ${totalMarkets} ${
        totalMarkets === 1 ? 'మార్కెట్' : 'మార్కెట్ల'
      } ధరలు నమోదయ్యాయి.`
    );

    // 2. Highest-priced market and modal price
    parts.push(
      `${highestName}లో క్వింటాల్‌కు (100 కిలోలు) ${formatPriceNumber(
        highestPrice
      )} రూపాయల అత్యధిక మోడల్ ధర నమోదైంది.`
    );

    // 3 & 4. Second and third highest markets + comparison against highest
    if (second && secondPrice !== undefined && !third) {
      // Exactly 2 markets reported
      if (secondPrice === highestPrice) {
        parts.push(
          `${secondName}లో కూడా క్వింటాల్‌కు ${formatPriceNumber(
            secondPrice
          )} రూపాయలే ఉంది. రెండు మార్కెట్లలోనూ ఒకే మోడల్ ధర నమోదైంది.`
        );
      } else {
        parts.push(
          `మరో మార్కెట్ అయిన ${secondName}లో క్వింటాల్‌కు ${formatPriceNumber(
            secondPrice
          )} రూపాయలు నమోదైంది.`
        );
        parts.push(
          `అంటే అత్యధిక ధరతో పోలిస్తే ${secondName}లో క్వింటాల్‌కు ${formatPriceNumber(
            diffHighestVsSecond
          )} రూపాయలు తక్కువగా లభిస్తోంది.`
        );
      }
    } else if (
      second &&
      secondPrice !== undefined &&
      third &&
      thirdPrice !== undefined
    ) {
      // 3 or more markets reported
      // Step 3: Present second and third markets clearly, explaining shared prices accurately
      if (secondPrice === highestPrice && thirdPrice === highestPrice) {
        parts.push(
          `${secondName} మరియు ${thirdName}లో కూడా క్వింటాల్‌కు ${formatPriceNumber(
            highestPrice
          )} రూపాయలే నమోదయ్యాయి. ఈ మూడు మార్కెట్లు ఒకే అత్యధిక ధరను కలిగి ఉన్నాయి.`
        );
      } else if (secondPrice === highestPrice) {
        parts.push(
          `${secondName}లో కూడా అదే విధంగా ${formatPriceNumber(
            secondPrice
          )} రూపాయల ధర ఉంది, కాబట్టి ఈ రెండు మార్కెట్లలో అత్యధిక ధర సమానంగా ఉంది. ఆ తర్వాతి మార్కెట్ అయిన ${thirdName}లో ${formatPriceNumber(
            thirdPrice
          )} రూపాయలు నమోదైంది.`
        );
        // Step 4: Comparison
        parts.push(
          `అత్యధిక ధరతో పోలిస్తే ${thirdName}లో క్వింటాల్‌కు ${formatPriceNumber(
            diffHighestVsThird
          )} రూపాయలు తక్కువ.`
        );
      } else if (thirdPrice === secondPrice) {
        parts.push(
          `తర్వాతి మార్కెట్లైన ${secondName} మరియు ${thirdName} రెండింటిలోనూ క్వింటాల్‌కు ${formatPriceNumber(
            secondPrice
          )} రూపాయల చొప్పున ఒకే ధర నమోదైంది.`
        );
        // Step 4: Comparison
        parts.push(
          `అత్యధిక ధరతో పోలిస్తే ఈ రెండు మార్కెట్లలో క్వింటాల్‌కు ${formatPriceNumber(
            diffHighestVsSecond
          )} రూపాయలు తక్కువగా లభిస్తోంది.`
        );
      } else {
        parts.push(
          `రెండవ అత్యధిక ధర ${secondName}లో క్వింటాల్‌కు ${formatPriceNumber(
            secondPrice
          )} రూపాయలు కాగా, మూడవ అత్యధిక ధర ${thirdName}లో ${formatPriceNumber(
            thirdPrice
          )} రూపాయలుగా నమోదైంది.`
        );
        // Step 4: Comparison of highest against the other two
        parts.push(
          `అత్యధిక ధరతో పోలిస్తే ${secondName} ధర ${formatPriceNumber(
            diffHighestVsSecond
          )} రూపాయలు తక్కువ, అలాగే ${thirdName} ధర ${formatPriceNumber(
            diffHighestVsThird
          )} రూపాయలు తక్కువ. అంటే క్వింటాల్‌కు ఆ మేరకు తక్కువ ఆదాయం వస్తుంది.`
        );
      }
    }

    // 5 & 6. Lowest-priced market and overall difference between highest and lowest
    if (totalMarkets > 1) {
      if (diffHighestVsLowest === 0) {
        parts.push('నివేదించిన అన్ని మార్కెట్లలోనూ ఇదే మోడల్ ధర ఉంది.');
      } else {
        parts.push(
          `అన్నింటికంటే తక్కువ ధర ${lowestName}లో క్వింటాల్‌కు ${formatPriceNumber(
            lowestPrice
          )} రూపాయలు నమోదైంది.`
        );
        parts.push(
          `మొత్తం మీద అత్యధిక మరియు అత్యల్ప మార్కెట్ల మధ్య క్వింటాల్‌కు ${formatPriceNumber(
            diffHighestVsLowest
          )} రూపాయల వ్యత్యాసం ఉంది.`
        );
      }
    }

    // 7. Report date and travel expense reminder
    if (reportDateText) {
      parts.push(`ఇవి ${reportDateText}న నమోదైన ధరలు.`);
    }
    parts.push(
      'మార్కెట్‌కు వెళ్లే ముందు ప్రయాణ దూరం మరియు రవాణా ఖర్చులను కూడా పరిశీలించండి.'
    );

    return parts.join(' ');
  }

  // Hindi natural conversational summary following exact 7-step order
  const parts: string[] = [];

  if (crop.isRiceCategory) {
    parts.push(
      'ध्यान दें: ये सामान्य धान के भाव हैं, सभी चावल किस्मों के भाव एक जैसे नहीं होते।'
    );
  }

  // 1. Number of markets reporting prices
  parts.push(
    `आज ${localizedState} में ${crop.displayName.hi} के लिए ${totalMarkets} ${
      totalMarkets === 1 ? 'मंडी' : 'मंडियों'
    } के भाव दर्ज किए गए हैं।`
  );

  // 2. Highest-priced market and modal price
  parts.push(
    `${highestName} में सबसे अधिक मॉडल भाव ${formatPriceNumber(
      highestPrice
    )} रुपये प्रति क्विंटल (100 किलो) दर्ज किया गया।`
  );

  // 3 & 4. Second and third highest markets + comparison against highest
  if (second && secondPrice !== undefined && !third) {
    if (secondPrice === highestPrice) {
      parts.push(
        `${secondName} में भी ${formatPriceNumber(
          secondPrice
        )} रुपये प्रति क्विंटल का ही भाव है। दोनों मंडियों में एक बराबर भाव मिला है।`
      );
    } else {
      parts.push(
        `दूसरी मंडी ${secondName} में ${formatPriceNumber(
          secondPrice
        )} रुपये प्रति क्विंटल का भाव दर्ज हुआ।`
      );
      parts.push(
        `सबसे अधिक भाव से तुलना करें तो ${secondName} में प्रति क्विंटल ${formatPriceNumber(
          diffHighestVsSecond
        )} रुपये कम मिल रहे हैं।`
      );
    }
  } else if (
    second &&
    secondPrice !== undefined &&
    third &&
    thirdPrice !== undefined
  ) {
    if (secondPrice === highestPrice && thirdPrice === highestPrice) {
      parts.push(
        `${secondName} और ${thirdName} में भी ${formatPriceNumber(
          highestPrice
        )} रुपये का ही भाव दर्ज हुआ है। इन तीनों मंडियों में एक बराबर सबसे अधिक भाव है।`
      );
    } else if (secondPrice === highestPrice) {
      parts.push(
        `${secondName} में भी ${formatPriceNumber(
          secondPrice
        )} रुपये का ही भाव है, यानी इन दोनों मंडियों में एक बराबर सबसे अधिक भाव है। इसके बाद ${thirdName} में ${formatPriceNumber(
          thirdPrice
        )} रुपये प्रति क्विंटल का भाव है।`
      );
      parts.push(
        `सबसे अधिक भाव से तुलना करें तो ${thirdName} में प्रति क्विंटल ${formatPriceNumber(
          diffHighestVsThird
        )} रुपये कम भाव मिल रहा है।`
      );
    } else if (thirdPrice === secondPrice) {
      parts.push(
        `इसके बाद ${secondName} और ${thirdName} दोनों मंडियों में एक बराबर ${formatPriceNumber(
          secondPrice
        )} रुपये प्रति क्विंटल का भाव दर्ज किया गया।`
      );
      parts.push(
        `सबसे अधिक भाव से तुलना करें तो इन दोनों मंडियों में प्रति क्विंटल ${formatPriceNumber(
          diffHighestVsSecond
        )} रुपये कम भाव है।`
      );
    } else {
      parts.push(
        `दूसरे सबसे ऊंचे भाव वाली मंडी ${secondName} में ${formatPriceNumber(
          secondPrice
        )} रुपये और तीसरे स्थान पर ${thirdName} में ${formatPriceNumber(
          thirdPrice
        )} रुपये प्रति क्विंटल का भाव दर्ज हुआ।`
      );
      parts.push(
        `सबसे अधिक भाव के मुकाबले ${secondName} में प्रति क्विंटल ${formatPriceNumber(
          diffHighestVsSecond
        )} रुपये कम हैं और ${thirdName} में ${formatPriceNumber(
          diffHighestVsThird
        )} रुपये कम मिल रहे हैं।`
      );
    }
  }

  // 5 & 6. Lowest-priced market and overall difference between highest and lowest
  if (totalMarkets > 1) {
    if (diffHighestVsLowest === 0) {
      parts.push('रिपोर्ट की गई सभी मंडियों में यही एक समान मॉडल भाव दर्ज हुआ है।');
    } else {
      parts.push(
        `सबसे कम भाव ${lowestName} में ${formatPriceNumber(
          lowestPrice
        )} रुपये प्रति क्विंटल दर्ज किया गया।`
      );
      parts.push(
        `इस तरह सबसे अधिक और सबसे कम भाव वाली मंडी के बीच प्रति क्विंटल ${formatPriceNumber(
          diffHighestVsLowest
        )} रुपये का कुल अंतर है।`
      );
    }
  }

  // 7. Report date and travel expense reminder
  if (reportDateText) {
    parts.push(`ये ${reportDateText} को दर्ज किए गए भाव हैं।`);
  }
  parts.push('मंडी जाने से पहले दूरी और परिवहन खर्च को भी जरूर ध्यान में रखें।');

  return parts.join(' ');
}

export function getSpeechLangTag(lang: Language): string {
  const found = SUPPORTED_LANGUAGES.find((item) => item.code === lang);
  return found ? found.speechLangTag : 'hi-IN';
}

function normalizeVoiceLang(langStr: string | undefined): string {
  return (langStr || '').replace(/_/g, '-').trim().toLowerCase();
}

export function findBrowserVoice(lang: Language): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) {
    return null;
  }

  const targetTag = getSpeechLangTag(lang).toLowerCase(); // 'te-in' or 'hi-in'
  const iso3 = lang === 'te' ? 'tel' : 'hin';
  const excludedPrefix = lang === 'te' ? 'hi' : 'te';
  const keywords =
    lang === 'te'
      ? ['telugu', 'తెలుగు', 'te-in', 'te_in']
      : ['hindi', 'हिन्दी', 'हिंदी', 'hi-in', 'hi_in'];

  // Never select an English voice or the opposite regional language voice
  const eligibleVoices = voices.filter((v) => {
    const norm = normalizeVoiceLang(v.lang);
    if (norm.startsWith('en')) {
      return false;
    }
    if (norm === excludedPrefix || norm.startsWith(`${excludedPrefix}-`)) {
      return false;
    }
    return true;
  });

  return (
    eligibleVoices.find((v) => normalizeVoiceLang(v.lang) === targetTag) ||
    eligibleVoices.find((v) =>
      normalizeVoiceLang(v.lang).startsWith(`${lang}-`)
    ) ||
    eligibleVoices.find((v) => normalizeVoiceLang(v.lang) === lang) ||
    eligibleVoices.find((v) => {
      const norm = normalizeVoiceLang(v.lang);
      return norm === iso3 || norm.startsWith(`${iso3}-`);
    }) ||
    eligibleVoices.find((v) => {
      const nameAndUri = `${v.name || ''} ${v.voiceURI || ''}`.toLowerCase();
      return keywords.some((kw) => nameAndUri.includes(kw));
    }) ||
    null
  );
}

export function waitForVoices(timeoutMs = 1800): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return Promise.resolve([]);
  }
  const existing = window.speechSynthesis.getVoices();
  if (existing.length > 0) {
    return Promise.resolve(existing);
  }

  return new Promise((resolve) => {
    let resolved = false;
    const finish = () => {
      if (resolved) {
        return;
      }
      resolved = true;
      window.speechSynthesis.removeEventListener('voiceschanged', onVoicesChanged);
      resolve(window.speechSynthesis.getVoices());
    };

    const onVoicesChanged = () => {
      if (window.speechSynthesis.getVoices().length > 0) {
        finish();
      }
    };

    window.speechSynthesis.addEventListener('voiceschanged', onVoicesChanged);
    setTimeout(finish, timeoutMs);
  });
}

// Keep active utterance references alive until onend/onerror so Chrome never GCs callbacks
const activeUtterances = new Set<SpeechSynthesisUtterance>();
let currentSpeechSessionId = 0;
let pendingSpeakTimer: ReturnType<typeof setTimeout> | null = null;

// Active Telugu cloud-TTS state + bounded audio cache so Repeat Audio avoids extra API calls
const MAX_CACHED_TELUGU_CLIPS = 20;
const teluguAudioCache = new Map<string, { blobUrl: string; mimeType: string }>();
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRjQAAABXQVZFZm10IBIAAAABAAEAwF0AAIC7AAACABAAZGF0YRAAAAAAAAAAAAAAAAAA';
let sharedTeluguAudio: HTMLAudioElement | null = null;
let isTeluguAudioUnlocked = false;
let activeTeluguAbortController: AbortController | null = null;
let teluguRateLimitCooldown: {
  untilMs: number;
  quotaScope: 'minute' | 'day' | 'unknown';
  hasExplicitDelay: boolean;
} | null = null;

function formatRetryTimeLabel(untilMs: number): string {
  try {
    const target = new Date(untilMs);
    const now = new Date();
    const isDifferentDay =
      target.getFullYear() !== now.getFullYear() ||
      target.getMonth() !== now.getMonth() ||
      target.getDate() !== now.getDate();

    if (isDifferentDay || untilMs - Date.now() >= 3600 * 1000) {
      return target.toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    }

    return target.toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return '';
  }
}

function formatWaitDuration(seconds: number): string {
  if (seconds >= 3600) {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.round((seconds % 3600) / 60);
    if (mins > 0 && mins < 60) {
      return `${hours} ${hours === 1 ? 'hour' : 'hours'} ${mins} min`;
    }
    const roundedHours = Math.max(1, Math.round(seconds / 3600));
    return `about ${roundedHours} ${roundedHours === 1 ? 'hour' : 'hours'}`;
  }
  if (seconds >= 90) {
    const mins = Math.ceil(seconds / 60);
    return `about ${mins} ${mins === 1 ? 'minute' : 'minutes'}`;
  }
  return `${seconds} ${seconds === 1 ? 'second' : 'seconds'}`;
}

function formatTeluguRateLimitMessage(
  untilMs: number,
  quotaScope: 'minute' | 'day' | 'unknown',
  hasExplicitDelay: boolean
): string {
  const remainingSec = Math.max(1, Math.ceil((untilMs - Date.now()) / 1000));
  const waitPhrase = formatWaitDuration(remainingSec);
  const retryAtLabel = formatRetryTimeLabel(untilMs);
  const timeHint = retryAtLabel ? ` (around ${retryAtLabel})` : '';

  if (quotaScope === 'day' || remainingSec >= 3600) {
    if (hasExplicitDelay) {
      return `Gemini TTS daily free-tier limit reached (HTTP 429). Please try again in ${waitPhrase}${timeHint}. Written Telugu results remain available.`;
    }
    return `Gemini TTS daily free-tier limit reached (HTTP 429). Please try again later after quota resets${timeHint}. Written Telugu results remain available.`;
  }
  if (hasExplicitDelay) {
    return `Gemini TTS rate limit reached (HTTP 429). Please wait ${waitPhrase}${timeHint} and tap Repeat Audio (మళ్ళీ వినండి).`;
  }
  return `Gemini TTS rate limit reached (HTTP 429). Please wait about ${waitPhrase}${timeHint} and tap Repeat Audio (మళ్ళీ వినండి).`;
}

function getSharedTeluguAudio(): HTMLAudioElement {
  if (!sharedTeluguAudio) {
    sharedTeluguAudio = new Audio();
    sharedTeluguAudio.preload = 'auto';
  }
  return sharedTeluguAudio;
}

/**
 * Unlocks a reusable HTMLAudioElement synchronously inside a user click/tap handler
 * so subsequent async playback after /api/mandi-prices + /api/tts is allowed by
 * mobile browsers and strict iframe autoplay policies.
 */
export function unlockTeluguAudio(): void {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') {
    return;
  }
  try {
    const audio = getSharedTeluguAudio();
    if (isTeluguAudioUnlocked) {
      return;
    }
    if (!audio.paused && audio.src && audio.src !== SILENT_WAV_DATA_URI) {
      return;
    }
    audio.muted = false;
    audio.src = SILENT_WAV_DATA_URI;
    const p = audio.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        if (audio.src === SILENT_WAV_DATA_URI) {
          audio.pause();
          audio.currentTime = 0;
        }
        isTeluguAudioUnlocked = true;
      }).catch(() => {
        // Ignore unlock rejection; playTeluguBlobUrl will surface NotAllowedError if still blocked
      });
    }
  } catch {
    // Ignore audio unlock errors
  }
}

function base64ToBlobUrl(base64: string, mimeType: string): string {
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  if (len === 0) {
    throw new Error('Decoded audio payload is empty.');
  }
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType || 'audio/wav' });
  return URL.createObjectURL(blob);
}

export function stopSpeaking(): void {
  currentSpeechSessionId += 1;
  if (pendingSpeakTimer !== null) {
    clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
  if (activeTeluguAbortController) {
    try {
      activeTeluguAbortController.abort();
    } catch {
      // Ignore abort errors
    }
    activeTeluguAbortController = null;
  }
  if (sharedTeluguAudio && sharedTeluguAudio.src !== SILENT_WAV_DATA_URI) {
    try {
      sharedTeluguAudio.onplaying = null;
      sharedTeluguAudio.onended = null;
      sharedTeluguAudio.onerror = null;
      sharedTeluguAudio.pause();
      sharedTeluguAudio.currentTime = 0;
    } catch {
      // Ignore HTMLAudio cleanup errors
    }
  }
  activeUtterances.clear();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore browser speechSynthesis cancel errors
    }
  }
}

export interface SpeakCallbacks {
  onPlaybackStart?: (voiceName?: string) => void;
  onDone?: (result: SpeakResult) => void;
}

export function speakMessage(
  text: string,
  lang: Language,
  muted: boolean,
  callbacksOrOnDone?: SpeakCallbacks | ((result: SpeakResult) => void)
): void {
  const callbacks: SpeakCallbacks =
    typeof callbacksOrOnDone === 'function'
      ? { onDone: callbacksOrOnDone }
      : callbacksOrOnDone || {};

  // Always cancel any previous utterance or audio session before starting a new one
  stopSpeaking();
  const sessionId = currentSpeechSessionId;
  const cleanedText = text.replace(/\s+/g, ' ').trim();
  const targetLangTag = getSpeechLangTag(lang);

  const speakWithBrowserVoice = (
    voice: SpeechSynthesisVoice,
    onNativeUnavailableFallback?: () => void
  ) => {
    if (currentSpeechSessionId !== sessionId) {
      return;
    }

    if (muted) {
      setTimeout(() => {
        if (currentSpeechSessionId === sessionId) {
          callbacks.onDone?.({ availability: 'verified', voiceName: voice.name });
        }
      }, 150);
      return;
    }

    if (!cleanedText) {
      callbacks.onDone?.({ availability: 'verified', voiceName: voice.name });
      return;
    }

    const speakCompleteUtterance = () => {
      if (currentSpeechSessionId !== sessionId) {
        return;
      }

      try {
        const utterance = new SpeechSynthesisUtterance(cleanedText);
        utterance.voice = voice;
        // Explicitly set te-IN or hi-IN so speech engine never keeps prior language settings
        utterance.lang = targetLangTag;
        utterance.rate = 0.94;
        utterance.pitch = 1.0;

        activeUtterances.add(utterance);

        let playbackStarted = false;
        let settled = false;

        // Generous safety timeout so complete summaries finish without cutting off early
        const safetyMs = Math.min(Math.max(cleanedText.length * 130, 8000), 90000);
        const safetyTimer = setTimeout(() => {
          if (settled || currentSpeechSessionId !== sessionId) {
            return;
          }
          settled = true;
          activeUtterances.delete(utterance);
          if (playbackStarted) {
            callbacks.onDone?.({
              availability: 'verified',
              voiceName: voice.name,
            });
          } else if (onNativeUnavailableFallback) {
            onNativeUnavailableFallback();
          } else {
            callbacks.onDone?.({
              availability: 'error',
              errorMessage: 'Speech playback timed out before audio started.',
              voiceName: voice.name,
            });
          }
        }, safetyMs);

        const cleanup = () => {
          clearTimeout(safetyTimer);
          activeUtterances.delete(utterance);
        };

        utterance.onstart = () => {
          if (settled || currentSpeechSessionId !== sessionId) {
            return;
          }
          playbackStarted = true;
          callbacks.onPlaybackStart?.(voice.name);
        };

        utterance.onend = () => {
          if (settled) {
            return;
          }
          settled = true;
          cleanup();
          if (currentSpeechSessionId !== sessionId) {
            return;
          }
          if (!playbackStarted) {
            playbackStarted = true;
            callbacks.onPlaybackStart?.(voice.name);
          }
          callbacks.onDone?.({
            availability: 'verified',
            voiceName: voice.name,
          });
        };

        utterance.onerror = (event: SpeechSynthesisErrorEvent) => {
          if (settled) {
            return;
          }
          settled = true;
          cleanup();
          if (currentSpeechSessionId !== sessionId) {
            return;
          }
          if (event.error === 'canceled' || event.error === 'interrupted') {
            return;
          }
          if (
            !playbackStarted &&
            onNativeUnavailableFallback &&
            (event.error === 'voice-unavailable' ||
              event.error === 'language-unavailable' ||
              event.error === 'synthesis-unavailable')
          ) {
            onNativeUnavailableFallback();
            return;
          }
          callbacks.onDone?.({
            availability: 'error',
            errorMessage: event.error || 'unknown-speech-error',
            voiceName: voice.name,
          });
        };

        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        window.speechSynthesis.speak(utterance);
      } catch (err: unknown) {
        if (onNativeUnavailableFallback) {
          onNativeUnavailableFallback();
          return;
        }
        callbacks.onDone?.({
          availability: 'error',
          errorMessage: err instanceof Error ? err.message : 'speech-exception',
          voiceName: voice.name,
        });
      }
    };

    // Short settle delay only if synthesis engine was mid-speech so cancel() completes cleanly
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      pendingSpeakTimer = setTimeout(() => {
        pendingSpeakTimer = null;
        speakCompleteUtterance();
      }, 60);
    } else {
      speakCompleteUtterance();
    }
  };

  const speakTeluguViaGemini = () => {
    if (currentSpeechSessionId !== sessionId) {
      return;
    }

    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
      setTimeout(() => {
        if (currentSpeechSessionId === sessionId) {
          callbacks.onDone?.({
            availability: 'unsupported',
            errorMessage: 'Audio playback is not supported in this environment.',
          });
        }
      }, 50);
      return;
    }

    if (muted || !cleanedText) {
      setTimeout(() => {
        if (currentSpeechSessionId === sessionId) {
          callbacks.onDone?.({
            availability: 'verified',
            voiceName: 'Gemini Telugu',
          });
        }
      }, 150);
      return;
    }

    const playTeluguBlobUrl = (blobUrl: string) => {
      if (currentSpeechSessionId !== sessionId) {
        return;
      }

      try {
        const audio = getSharedTeluguAudio();
        audio.onplaying = null;
        audio.onended = null;
        audio.onerror = null;
        audio.pause();
        audio.muted = false;
        audio.src = blobUrl;
        audio.currentTime = 0;

        let settled = false;
        let playbackStarted = false;

        const safetyTimer = setTimeout(() => {
          if (settled || currentSpeechSessionId !== sessionId) {
            return;
          }
          settled = true;
          if (playbackStarted) {
            callbacks.onDone?.({
              availability: 'verified',
              voiceName: 'Gemini Telugu',
            });
          } else {
            callbacks.onDone?.({
              availability: 'error',
              errorMessage: 'Telugu audio playback timed out before starting.',
            });
          }
        }, 90000);

        const cleanupAudioHandlers = () => {
          clearTimeout(safetyTimer);
          if (audio.src === blobUrl) {
            audio.onplaying = null;
            audio.onended = null;
            audio.onerror = null;
          }
        };

        audio.onplaying = () => {
          if (settled || currentSpeechSessionId !== sessionId) {
            return;
          }
          isTeluguAudioUnlocked = true;
          playbackStarted = true;
          callbacks.onPlaybackStart?.('Gemini Telugu');
        };

        audio.onended = () => {
          if (settled) {
            return;
          }
          settled = true;
          cleanupAudioHandlers();
          if (currentSpeechSessionId !== sessionId) {
            return;
          }
          if (!playbackStarted) {
            playbackStarted = true;
            callbacks.onPlaybackStart?.('Gemini Telugu');
          }
          callbacks.onDone?.({
            availability: 'verified',
            voiceName: 'Gemini Telugu',
          });
        };

        audio.onerror = () => {
          if (settled) {
            return;
          }
          settled = true;
          cleanupAudioHandlers();
          if (currentSpeechSessionId !== sessionId) {
            return;
          }
          callbacks.onDone?.({
            availability: 'error',
            errorMessage: 'Failed to play generated Telugu audio in this browser.',
          });
        };

        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch((err: unknown) => {
            if (settled) {
              return;
            }
            settled = true;
            cleanupAudioHandlers();
            if (currentSpeechSessionId !== sessionId) {
              return;
            }
            const errName = err instanceof Error ? err.name : '';
            const message =
              errName === 'NotAllowedError'
                ? 'Browser blocked automatic audio playback. Tap Repeat Audio (మళ్ళీ వినండి) to listen.'
                : err instanceof Error && err.message
                  ? err.message
                  : 'Browser audio playback failed.';
            callbacks.onDone?.({
              availability: 'error',
              errorMessage: message,
            });
          });
        }
      } catch (err: unknown) {
        callbacks.onDone?.({
          availability: 'error',
          errorMessage:
            err instanceof Error ? err.message : 'Unable to start Telugu audio playback.',
        });
      }
    };

    // Reuse previously generated audio when Repeat Audio (or repeated prompt) is triggered
    const cached = teluguAudioCache.get(cleanedText);
    if (cached) {
      teluguAudioCache.delete(cleanedText);
      teluguAudioCache.set(cleanedText, cached);
      playTeluguBlobUrl(cached.blobUrl);
      return;
    }

    // Avoid sending guaranteed-429 requests during an active rate-limit cooldown window
    if (teluguRateLimitCooldown && Date.now() < teluguRateLimitCooldown.untilMs) {
      const cooldownMsg = formatTeluguRateLimitMessage(
        teluguRateLimitCooldown.untilMs,
        teluguRateLimitCooldown.quotaScope,
        teluguRateLimitCooldown.hasExplicitDelay
      );
      setTimeout(() => {
        if (currentSpeechSessionId === sessionId) {
          callbacks.onDone?.({
            availability: 'error',
            errorMessage: cooldownMsg,
          });
        }
      }, 40);
      return;
    }
    if (teluguRateLimitCooldown && Date.now() >= teluguRateLimitCooldown.untilMs) {
      teluguRateLimitCooldown = null;
    }

    const controller = new AbortController();
    activeTeluguAbortController = controller;

    void (async () => {
      try {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: cleanedText, language: 'te' }),
          signal: controller.signal,
        });

        if (currentSpeechSessionId !== sessionId) {
          return;
        }

        let payload: {
          audioBase64?: unknown;
          mimeType?: unknown;
          code?: unknown;
          error?: unknown;
          retryAfterSeconds?: unknown;
          retryAt?: unknown;
          quotaScope?: unknown;
        } | null = null;
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          try {
            payload = (await res.json()) as {
              audioBase64?: unknown;
              mimeType?: unknown;
              code?: unknown;
              error?: unknown;
              retryAfterSeconds?: unknown;
              retryAt?: unknown;
              quotaScope?: unknown;
            };
          } catch {
            payload = null;
          }
        }

        if (currentSpeechSessionId !== sessionId) {
          return;
        }

        if (!res.ok) {
          const code = typeof payload?.code === 'string' ? payload.code : '';
          let errText =
            typeof payload?.error === 'string' && payload.error.trim()
              ? payload.error.trim()
              : `Telugu TTS failed (HTTP ${res.status}).`;

          if (res.status === 429 || code === 'RATE_LIMITED') {
            const headerRetry = res.headers.get('retry-after');
            const parsedHeaderSec = headerRetry ? Number.parseInt(headerRetry, 10) : NaN;
            const payloadSec =
              typeof payload?.retryAfterSeconds === 'number' &&
              Number.isFinite(payload.retryAfterSeconds) &&
              payload.retryAfterSeconds > 0
                ? Math.ceil(payload.retryAfterSeconds)
                : Number.isFinite(parsedHeaderSec) && parsedHeaderSec > 0
                  ? parsedHeaderSec
                  : null;
            const payloadRetryAtMs =
              typeof payload?.retryAt === 'string' ? Date.parse(payload.retryAt) : NaN;
            const quotaScope: 'minute' | 'day' | 'unknown' =
              payload?.quotaScope === 'day'
                ? 'day'
                : payload?.quotaScope === 'minute'
                  ? 'minute'
                  : 'unknown';
            const hasExplicitDelay =
              (payloadSec !== null && payloadSec > 0) ||
              (!Number.isNaN(payloadRetryAtMs) && payloadRetryAtMs > Date.now());
            const untilMs =
              !Number.isNaN(payloadRetryAtMs) && payloadRetryAtMs > Date.now()
                ? payloadRetryAtMs
                : Date.now() + (payloadSec ?? 60) * 1000;

            teluguRateLimitCooldown = {
              untilMs,
              quotaScope,
              hasExplicitDelay,
            };
            errText = formatTeluguRateLimitMessage(untilMs, quotaScope, hasExplicitDelay);
          }

          callbacks.onDone?.({
            availability: code === 'MISSING_API_KEY' ? 'missing-key' : 'error',
            errorMessage: errText,
          });
          return;
        }

        teluguRateLimitCooldown = null;

        const audioBase64 =
          typeof payload?.audioBase64 === 'string' ? payload.audioBase64.trim() : '';
        const mimeType =
          typeof payload?.mimeType === 'string' && payload.mimeType.trim()
            ? payload.mimeType.trim()
            : 'audio/wav';

        if (!audioBase64) {
          callbacks.onDone?.({
            availability: 'error',
            errorMessage: 'Server returned an empty Telugu audio response.',
          });
          return;
        }

        const blobUrl = base64ToBlobUrl(audioBase64, mimeType);
        if (teluguAudioCache.size >= MAX_CACHED_TELUGU_CLIPS) {
          const oldestKey = teluguAudioCache.keys().next().value;
          if (oldestKey !== undefined) {
            const evicted = teluguAudioCache.get(oldestKey);
            if (evicted) {
              URL.revokeObjectURL(evicted.blobUrl);
            }
            teluguAudioCache.delete(oldestKey);
          }
        }
        teluguAudioCache.set(cleanedText, { blobUrl, mimeType });

        if (currentSpeechSessionId !== sessionId) {
          return;
        }
        playTeluguBlobUrl(blobUrl);
      } catch (err: unknown) {
        if (currentSpeechSessionId !== sessionId) {
          return;
        }
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
        callbacks.onDone?.({
          availability: 'error',
          errorMessage:
            err instanceof Error && err.message
              ? err.message
              : 'Network error while requesting Telugu audio.',
        });
      } finally {
        if (activeTeluguAbortController === controller) {
          activeTeluguAbortController = null;
        }
      }
    })();
  };

  // Telugu: prefer native SpeechSynthesis whenever a Telugu voice exists on the device,
  // and fall back to Gemini TTS (/api/tts) only when no native Telugu voice is available.
  if (lang === 'te') {
    if (muted || !cleanedText) {
      setTimeout(() => {
        if (currentSpeechSessionId === sessionId) {
          const nativeVoice = findBrowserVoice('te');
          callbacks.onDone?.({
            availability: 'verified',
            voiceName: nativeVoice ? nativeVoice.name : 'Gemini Telugu',
          });
        }
      }, 150);
      return;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const immediateTeluguVoice = findBrowserVoice('te');
      if (immediateTeluguVoice) {
        speakWithBrowserVoice(immediateTeluguVoice, speakTeluguViaGemini);
        return;
      }

      if (window.speechSynthesis.getVoices().length === 0) {
        void waitForVoices(1800).then(() => {
          if (currentSpeechSessionId !== sessionId) {
            return;
          }
          const loadedTeluguVoice = findBrowserVoice('te');
          if (loadedTeluguVoice) {
            speakWithBrowserVoice(loadedTeluguVoice, speakTeluguViaGemini);
          } else {
            speakTeluguViaGemini();
          }
        });
        return;
      }
    }

    speakTeluguViaGemini();
    return;
  }

  // Hindi preserves the existing browser SpeechSynthesis implementation
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    setTimeout(() => {
      if (currentSpeechSessionId === sessionId) {
        callbacks.onDone?.({
          availability: 'unsupported',
          errorMessage: 'SpeechSynthesis API is not supported by this browser.',
        });
      }
    }, 100);
    return;
  }

  // Synchronous check first so user-gesture stack is preserved when voices are already loaded
  const immediateVoice = findBrowserVoice(lang);
  if (immediateVoice) {
    speakWithBrowserVoice(immediateVoice);
    return;
  }

  // Wait for voiceschanged if browser voices haven't populated yet
  if (window.speechSynthesis.getVoices().length === 0) {
    void waitForVoices(1800).then(() => {
      if (currentSpeechSessionId !== sessionId) {
        return;
      }
      const loadedVoice = findBrowserVoice(lang);
      if (loadedVoice) {
        speakWithBrowserVoice(loadedVoice);
      } else {
        callbacks.onDone?.({
          availability: 'no-voice',
          errorMessage: `No ${targetLangTag} voice available in this browser/device.`,
        });
      }
    });
    return;
  }

  // Voices are loaded and none matched Hindi (never fall back to English or other language)
  setTimeout(() => {
    if (currentSpeechSessionId === sessionId) {
      callbacks.onDone?.({
        availability: 'no-voice',
        errorMessage: `No ${targetLangTag} voice available among loaded browser voices.`,
      });
    }
  }, 50);
}
