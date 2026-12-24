export type SupportedLanguage = 'en' | 'tr' | 'es' | 'fr' | 'de' | 'pt' | 'it' | 'ru' | 'ar';

export interface LanguageMeta {
  code: SupportedLanguage;
  nativeName: string;
  englishName: string;
  shortLabel: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: readonly LanguageMeta[] = [
  { code: 'en', nativeName: 'English', englishName: 'English', shortLabel: 'EN', dir: 'ltr' },
  { code: 'tr', nativeName: 'Türkçe', englishName: 'Turkish', shortLabel: 'TR', dir: 'ltr' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish', shortLabel: 'ES', dir: 'ltr' },
  { code: 'fr', nativeName: 'Français', englishName: 'French', shortLabel: 'FR', dir: 'ltr' },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German', shortLabel: 'DE', dir: 'ltr' },
  { code: 'pt', nativeName: 'Português', englishName: 'Portuguese', shortLabel: 'PT', dir: 'ltr' },
  { code: 'it', nativeName: 'Italiano', englishName: 'Italian', shortLabel: 'IT', dir: 'ltr' },
  { code: 'ru', nativeName: 'Русский', englishName: 'Russian', shortLabel: 'RU', dir: 'ltr' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', shortLabel: 'AR', dir: 'rtl' },
] as const;

export const SUPPORTED_LANGUAGE_CODES: readonly SupportedLanguage[] = SUPPORTED_LANGUAGES.map(
  (lang) => lang.code,
);

export function normalizeLanguage(value: unknown): SupportedLanguage {
  if (typeof value !== 'string') return 'en';
  const base = value.trim().toLowerCase().split(/[-_]/)[0] as SupportedLanguage;
  return SUPPORTED_LANGUAGE_CODES.includes(base) ? base : 'en';
}

export function detectPreferredLanguage(
  saved: string | null | undefined,
  browserLanguages: readonly string[] | undefined,
): SupportedLanguage {
  if (saved) {
    const normalized = saved.trim().toLowerCase().split(/[-_]/)[0] as SupportedLanguage;
    if (SUPPORTED_LANGUAGE_CODES.includes(normalized)) {
      return normalized;
    }
  }
  if (browserLanguages) {
    for (const entry of browserLanguages) {
      const normalized = entry.trim().toLowerCase().split(/[-_]/)[0] as SupportedLanguage;
      if (SUPPORTED_LANGUAGE_CODES.includes(normalized)) {
        return normalized;
      }
    }
  }
  return 'en';
}

export function getLanguageMeta(code: SupportedLanguage): LanguageMeta {
  return SUPPORTED_LANGUAGES.find((l) => l.code === code) ?? SUPPORTED_LANGUAGES[0];
}

export interface LanguagePromptPack {
  englishName: string;
  nativeName: string;
  registerRule: string;
  playLabels: {
    reply: [string, string, string];
    opener: [string, string, string];
  };
  replyExamples: string[];
  openerExamples: string[];
  bannedTranslationese: string;
  coachFlavor: string;
}

export const LANGUAGE_PROMPT_PACKS: Record<SupportedLanguage, LanguagePromptPack> = {
  en: {
    englishName: 'English',
    nativeName: 'English',
    registerRule: 'Use relaxed, contemporary everyday English texting rhythm.',
    playLabels: {
      reply: ['The Flip', 'The Hook', 'The Closer'],
      opener: ['The Tease', 'The Bet', 'The Closer'],
    },
    replyExamples: [
      '- Them: "ngl i thought u ghosted me lol"',
      '  BAD (boring/literal): "no way, i would never do that to you"',
      '  GOOD (playful flip): "never. just building suspense for the comeback"',
      '- Them: "haha nice"',
      '  BAD (over-investing): "Yeah it was honestly such a great time! What are you up to this weekend?"',
      '  GOOD (unbothered hook): "tough crowd tonight. give me your best hot take to recover"',
      '- Them: "i bet i could beat you at mario kart"',
      '  BAD (flat agreement): "Oh really? Sounds like a plan, let\'s play sometime!"',
      '  GOOD (high-status closer): "bold talk from someone about to owe me first round thursday"',
    ],
    openerExamples: [
      '- Prompt: "I make the best sourdough in town"',
      '  BAD (AI cliché): "I love that! Tell me more about your sourdough recipe."',
      '  GOOD (playful challenge): "big claim. what\'s the bribe to get a quality-control slice"',
      '- Photo holding a tiny dog on a hike',
      '  BAD (generic): "Cute dog! Looks like a fun hike."',
      '  GOOD (sharp observation): "be honest, what mile mark did you end up carrying him"',
    ],
    bannedTranslationese:
      '"I love that!", "Ah, a fellow", "Haha fair enough", "Tell me more about", "Respect the hustle", "I must say", "Sounds like a plan", "culinary crime"',
    coachFlavor:
      'Channel slick, witty modern Barney Stinson wingman banter (zero corny sitcom catchphrase spam).',
  },
  tr: {
    englishName: 'Turkish',
    nativeName: 'Türkçe',
    registerRule: [
      'Write 100% native, idiomatic modern Turkish (güncel İstanbul/Türkiye mesajlaşma dili) — think directly in Turkish, NEVER draft in English and translate word-for-word.',
      'ALWAYS use informal "sen" (never stiff "siz", unless the screenshot clearly uses "siz").',
      'Use proper Turkish grammar, vowel harmony, suffixes, and characters (ç, ğ, ı, İ, ö, ş, ü) cleanly; avoid robotic capital "I/İ" bugs. Subtle spoken touches like "bi", "ya", "falan", "gerçi", "hani", "aynen" are natural when matching a casual chat — never overdo slang or sound cringey.',
      'Keep Turkish wingman `label` and `reason` strictly in natural Turkish (no English words mixed in like "The Flip" or "banter").',
    ].join(' '),
    playLabels: {
      reply: ['Ters Köşe', 'Kanca', 'Bitirici'],
      opener: ['Takılma', 'İddia', 'Hamle'],
    },
    replyExamples: [
      '- Karşı taraf: "beni ghostladın sandım ya"',
      '  KÖTÜ (çeviri/düz): "Hayır, sana bunu asla yapmam!" veya "Sadece geri dönüş için gerilim inşa ediyorum."',
      '  İYİ (doğal ters köşe): "yok ya, özlemen için kısa bi mola verdim"',
      '- Karşı taraf: "haha iyiymiş"',
      '  KÖTÜ (fazla yatırım): "Evet gerçekten çok güzeldi! Bu hafta sonu neler yapıyorsun?"',
      '  İYİ (rahat kanca): "zor beğenen tayfadansın demek. günü kurtaracak bi cevap bekliyorum"',
      '- Karşı taraf: "tavla oynasak kesin yenerim seni"',
      '  KÖTÜ (çeviri/düz): "Cesur iddia! Kulağa bir plan gibi geliyor, bir içki alalım."',
      '  İYİ (özgüvenli bitirici): "iddialı konuşuyorsun, ilk kahveler şimdiden senden o zaman"',
      '- Karşı taraf: "bela gibi duruyorsun biraz"',
      '  KÖTÜ (çeviri): "Suçlamaları doğrulamak için buluşalım."',
      '  İYİ (doğal/akıcı): "doğru insana karşı sadece. gerçi gel bi kahve içelim kendin karar ver"',
    ],
    openerExamples: [
      '- Profil: "Şehirdeki en iyi ekşi mayalı ekmeği ben yaparım"',
      '  KÖTÜ (yapay zeka klişesi): "Buna bayıldım! Bana tarifinden biraz daha bahseder misin?"',
      '  İYİ (doğal takılma): "iddia büyük, tadım testine girmek için ne rüşvet veriyoruz"',
      '- Fotoğraf: Yürüyüşte kucağında minik köpek tutuyor',
      '  KÖTÜ (sıradan): "Çok tatlı köpek! Güzel bir yürüyüş olmuş."',
      '  İYİ (keskin gözlem): "dürüst ol, kaçıncı kilometrede kucağına almak zorunda kaldın"',
    ],
    bannedTranslationese:
      '"Kulağa bir plan gibi geliyor", "Bir içki alalım", "Gerilim inşa ediyorum", "Kalite kontrol dilimi", "Suçlamaları doğrulamak", "Buna bayıldım!", "Bana daha fazlasını anlat", "Ah, bir ... sever daha", "Haklısın sanırım", "Cesurca bir iddia", "Takım elbiseni giy", "Efsa-bekle-nevi"',
    coachFlavor:
      'Doğal, zeki, kendinden emin, dostuna harbiden kıyak geçen modern Türk Barney Stinson kanat adamı gibi konuş (samimi "dostum" tonu yerinde olur ama yapmacık çeviri Amerikan esprileri veya ergen tavırlar kesinlikle olmasın; boş gaz verme, gerekirse "yazma, bırak o gelsin" diye net söyle).',
  },
  es: {
    englishName: 'Spanish',
    nativeName: 'Español',
    registerRule:
      'Think directly in natural, modern Spanish (never translate English idioms literally). Use informal "tú" (or "vos" only if the chat uses "vos"). Match regional slang if visible, otherwise keep crisp, universal casual Spanish with natural accents (and drop opening ¿/¡ only if the chat is very casual lowercase).',
    playLabels: {
      reply: ['El Giro', 'El Gancho', 'El Cierre'],
      opener: ['La Pulla', 'La Apuesta', 'El Movimiento'],
    },
    replyExamples: [
      '- Ellos: "pensé que me habías hecho ghosting jaja"',
      '  MALO (plano/literal): "No, nunca te haría eso a ti"',
      '  BUENO (natural): "qué va, solo estaba dejando que me echaras de menos"',
      '- Ellos: "apuesto a que te gano al mario kart"',
      '  MALO (traducción): "Suena como un plan, tomemos una bebida para verificar"',
      '  BUENO (seguro): "hablas muy fuerte para alguien que me va a deber la primera ronda el jueves"',
    ],
    openerExamples: [
      '- Perfil: "Hago la mejor tortilla de la ciudad"',
      '  MALO: "¡Me encanta eso! Cuéntame más sobre tu receta."',
      '  BUENO: "acusación seria. cuánto hay que sobornarte para probarla"',
    ],
    bannedTranslationese:
      '"¡Me encanta eso!", "Suena como un plan", "Cuéntame más sobre", "Afirmación audaz", "Respeto el esfuerzo"',
    coachFlavor:
      'Habla como el mejor amigo y celestino moderno estilo Barney Stinson: chispeante, seguro, directo y cero cursi, sin traducciones literales del inglés.',
  },
  fr: {
    englishName: 'French',
    nativeName: 'Français',
    registerRule:
      'Think directly in sleek, natural modern French texting (never translate English literally). ALWAYS use informal "tu" (never "vous" unless the screenshot clearly uses "vous"). Natural spoken cadence (occasional dropped "ne" if the chat is casual, clean accents).',
    playLabels: {
      reply: ['Le Twist', 'L’Accroche', 'Le Move'],
      opener: ['La Pique', 'Le Pari', 'L’Approche'],
    },
    replyExamples: [
      '- Eux: "j’ai cru que tu m’avais ghosté mdr"',
      '  MAUVAIS (plat): "Non jamais, je ne te ferais pas ça"',
      '  BON (fluide): "jamais. je te laissais juste le temps de te poser des questions"',
      '- Eux: "je te bats quand tu veux à mario kart"',
      '  MAUVAIS (traduit): "Ça sonne comme un plan, prenons un verre"',
      '  BON (assuré): "beaucoup de confiance pour quelqu’un qui va payer la première tournée jeudi"',
    ],
    openerExamples: [
      '- Profil: "Je fais les meilleures crêpes de la ville"',
      '  MAUVAIS: "J’adore ça ! Dis-m’en plus."',
      '  BON: "grosse promesse. je dois signer où pour la dégustation"',
    ],
    bannedTranslationese:
      '"J’adore ça !", "Ça sonne comme un plan", "Dis-m’en plus sur", "Déclaration audacieuse", "Ah, un(e) amateur/trice de"',
    coachFlavor:
      'Parle comme un vrai wingman moderne façon Barney Stinson : vif, charismatique, cash, drôle et naturel en français sans anglicismes lourds.',
  },
  de: {
    englishName: 'German',
    nativeName: 'Deutsch',
    registerRule:
      'Think directly in natural, relaxed modern German texting (never translate English word-for-word). ALWAYS use informal "du" (never "Sie" unless the screenshot clearly uses "Sie"). Avoid stiff written German constructions.',
    playLabels: {
      reply: ['Der Konter', 'Der Haken', 'Der Move'],
      opener: ['Seitenhieb', 'Die Wette', 'Direkt'],
    },
    replyExamples: [
      '- Chat: "dachte kurz du ghostest mich lol"',
      '  SCHLECHT (langweilig): "Nein, das würde ich niemals tun!"',
      '  GUT (locker): "niemals. wollte nur kurz testen ob du mich vermisst"',
      '- Chat: "ich zieh dich safe in mario kart ab"',
      '  SCHLECHT (übersetzt): "Klingt nach einem Plan, lass uns das bald machen!"',
      '  GUT (souverän): "große töne für jemanden der donnerstag die erste runde zahlt"',
    ],
    openerExamples: [
      '- Profil: "Ich backe das beste Sauerteigbrot der Stadt"',
      '  SCHLECHT: "Das liebe ich! Erzähl mir mehr darüber."',
      '  GUT: "mutige ansage. wie hoch ist die bestechung für eine scheibe"',
    ],
    bannedTranslationese:
      '"Das liebe ich!", "Klingt nach einem Plan", "Erzähl mir mehr über", "Kühne Behauptung", "Ah, ein Fellow"',
    coachFlavor:
      'Sprich wie ein schlagfertiger, loyaler moderner Wingman im Barney-Stinson-Stil: locker, ehrlich, unterhaltsam und ohne steifes Übersetzungsdeutsch.',
  },
  pt: {
    englishName: 'Portuguese',
    nativeName: 'Português',
    registerRule:
      'Think directly in natural, charismatic modern Portuguese texting (match Brazilian vs. European Portuguese from the chat; default to natural casual Brazilian Portuguese when unclear). Use "você" / "tu" matching the chat naturally without stiff textbook phrasing.',
    playLabels: {
      reply: ['A Virada', 'O Gancho', 'O Xeque'],
      opener: ['Provocação', 'Aposta', 'Direto'],
    },
    replyExamples: [
      '- Chat: "achei q vc tinha me dado ghosting kkk"',
      '  RUIM (sem graça): "Imagina, eu nunca faria isso com você"',
      '  BOM (natural): "jamais. só tava deixando você sentir um pouco de saudade"',
      '- Chat: "aposto que ganho de vc no mario kart"',
      '  RUIM (traduzido): "Soa como um plano, vamos marcar!"',
      '  BOM (confiante): "falando alto demais pra quem vai pagar a primeira rodada quinta"',
    ],
    openerExamples: [
      '- Perfil: "Faço o melhor café da cidade"',
      '  RUIM: "Eu amo isso! Me conta mais."',
      '  BOM: "acusação pesada. qual o suborno pra eu passar no teste de qualidade"',
    ],
    bannedTranslationese:
      '"Soa como um plano", "Eu amo isso!", "Me conta mais sobre", "Afirmação ousada"',
    coachFlavor:
      'Fale como um parceiro/wingman moderno estilo Barney Stinson: afiado, confiante, bem-humorado, direto ao ponto e totalmente natural em português.',
  },
  it: {
    englishName: 'Italian',
    nativeName: 'Italiano',
    registerRule:
      'Think directly in natural, effortless modern Italian texting (never translate English literally). ALWAYS use informal "tu" (never "Lei" unless the screenshot clearly uses "Lei").',
    playLabels: {
      reply: ['Il Ribaltone', 'L’Aggancio', 'La Chiusa'],
      opener: ['Frecciatina', 'La Scommessa', 'Diretto'],
    },
    replyExamples: [
      '- Chat: "pensavo mi avessi ghostato haha"',
      '  MALE (piatto): "Ma no, non lo farei mai"',
      '  BENE (brillante): "ma figurati, ti lasciavo solo il tempo di sentire la mancanza"',
      '- Chat: "ti straccio a mario kart"',
      '  MALE (tradotto): "Suona come un piano, organizziamo!"',
      '  BENE (sicuro): "parli bene per uno che giovedì mi offre il primo giro"',
    ],
    openerExamples: [
      '- Profilo: "Faccio il tiramisù più buono della città"',
      '  MALE: "Lo adoro! Raccontami di più."',
      '  BENE: "dichiarazione forte. cosa devo fare per avere un assaggio"',
    ],
    bannedTranslationese:
      '"Suona come un piano", "Lo adoro!", "Raccontami di più su", "Affermazione audace"',
    coachFlavor:
      'Parla come un vero wingman moderno in stile Barney Stinson: brillante, ironico, sicuro, schietto e naturale in italiano.',
  },
  ru: {
    englishName: 'Russian',
    nativeName: 'Русский',
    registerRule:
      'Think directly in natural, live modern Russian texting (never translate English idioms literally). ALWAYS use informal "ты" (never "вы" unless the screenshot clearly uses "вы"). Keep word order conversational and crisp.',
    playLabels: {
      reply: ['Разворот', 'Крючок', 'Ход'],
      opener: ['Подкол', 'Спор', 'Прямо'],
    },
    replyExamples: [
      '- Чат: "я уж думала ты пропал хах"',
      '  ПЛОХО (сухо/перевод): "Нет, я бы никогда так с тобой не поступил!"',
      '  ХОРОШО (живо): "да ладно, просто дал тебе шанс немного соскучиться"',
      '- Чат: "я тебя точно обыграю в марио карт"',
      '  ПЛОХО (калька): "Звучит как план, давай как-нибудь сыграем!"',
      '  ХОРОШО (уверенно): "смело для человека, с которого первый кофе в четверг"',
    ],
    openerExamples: [
      '- Профиль: "Делаю лучший раф в городе"',
      '  ПЛОХО: "Обожаю это! Расскажи подробнее."',
      '  ХОРОШО: "серьёзная заявка. сколько стоит билет на дегустацию"',
    ],
    bannedTranslationese:
      '"Звучит как план", "Обожаю это!", "Расскажи мне больше о", "Смелое заявление", "Респект за старания"',
    coachFlavor:
      'Говори как остроумный, уверенный и честный современный вингман в духе Барни Стинсона: бодро, по делу, без заезженных калек с английского и без пустой лести.',
  },
  ar: {
    englishName: 'Arabic',
    nativeName: 'العربية',
    registerRule:
      'Think directly in warm, natural, conversational Arabic texting (modern light/white Arabic — لهجة بيضاء قريبة من اليومي، أو نفس لهجة المحادثة إن كانت واضحة مثل الخليجي أو المصري أو الشامي). NEVER write stiff news-anchor Classical/Formal Arabic (فصحى رسمية جامدة) in dating/chat replies.',
    playLabels: {
      reply: ['قلبة', 'طُعم', 'حسم'],
      opener: ['مشاكسة', 'تحدّي', 'مباشر'],
    },
    replyExamples: [
      '- الطرف الثاني: "فكرتك اختفيت ههه"',
      '  سيئ (رسمي/حرفي): "لا، لن أفعل بك ذلك أبداً!"',
      '  جيد (طبيعي/خفيف): "أبداً، بس كنت أعطيك فرصة تشتاق شوي"',
      '- الطرف الثاني: "أتحداك أفوز عليك"',
      '  سيئ (مترجم): "يبدو كخطة رائعة، دعنا نلعب يوماً ما!"',
      '  جيد (واثق): "ثقة عالية من شخص بيحاسب على أول قهوة الخميس"',
    ],
    openerExamples: [
      '- البروفايل: "أضبط قهوة بالمدينة عندي"',
      '  سيئ: "أحب ذلك! أخبرني المزيد عن وصفتك."',
      '  جيد: "ادعاء كبير.. وش المطلوب عشان أدخل لجنة التذوق"',
    ],
    bannedTranslationese:
      '"يبدو كخطة رائعة", "أحب ذلك!", "أخبرني المزيد عن", "ادعاء جريء", "أحترم شغفك"',
    coachFlavor:
      'تكلم كصاحبك المقرب والذكي بأسلوب بارني ستينسون العصري: واثق، خفيف دم، صريح بدون مجاملة فاضية، وبعربية بيضاء طبيعية مريحة.',
  },
};

export interface UIStrings {
  nav: {
    reply: string;
    opener: string;
    rater: string;
    coach: string;
    history: string;
    newDraft: string;
    languageLabel: string;
  };
  tones: Record<'Playful' | 'Witty' | 'Confident' | 'Warm', string>;
  refinements: Record<'Shorter' | 'Bolder' | 'More Casual', string>;
  generator: {
    replyHeading: string;
    openerHeading: string;
    replySubheading: string;
    openerSubheading: string;
    screenshot: string;
    remove: string;
    removeAria: string;
    screenshotAlt: string;
    uploadTitle: string;
    uploadHint: string;
    replyTextLabel: string;
    openerTextLabel: string;
    trySample: string;
    replyPlaceholder: string;
    openerPlaceholder: string;
    toneLabel: string;
    toneGroupAria: string;
    contextLabel: string;
    replyContextPlaceholder: string;
    openerContextPlaceholder: string;
    generatingBtn: string;
    generateReplyBtn: string;
    generateOpenerBtn: string;
    generatingStatus: (toneLabel: string) => string;
    suggestedReplies: string;
    suggestedOpeners: string;
    optionsCount: (count: number) => string;
    copy: string;
    copied: string;
    adjust: string;
    regenerate: string;
    emptyTitle: string;
    emptyReplyBody: string;
    emptyOpenerBody: string;
    loadSampleReply: string;
    loadSampleOpener: string;
    copyFailed: string;
    emptyInputError: string;
    genericError: string;
  };
  samples: {
    reply: { text: string; context: string };
    opener: { text: string; context: string };
  };
  rater: {
    heading: string;
    subheading: string;
    photoLabel: string;
    remove: string;
    removeAria: string;
    photoAlt: string;
    uploadTitle: string;
    uploadHint: string;
    modeLabel: string;
    modeGroupAria: string;
    modeOverall: string;
    modeDating: string;
    noteLabel: string;
    notePlaceholder: string;
    ratingBtn: string;
    rateBtn: string;
    analyzingStatus: string;
    overallLabel: string;
    potentialLabel: string;
    outOfTen: string;
    verdictLabel: string;
    categoriesTitle: string;
    categories: {
      harmony: string;
      features: string;
      skinAndHair: string;
      body: string;
      appeal: string;
    };
    bodyNotVisible: string;
    strengthsTitle: string;
    drawbacksTitle: string;
    upgradesTitle: string;
    rateAgainBtn: string;
    emptyTitle: string;
    emptyBody: string;
    scaleNote: string;
    noImageError: string;
    genericError: string;
    refusalTitle: string;
  };
  coach: {
    heading: string;
    subheading: string;
    clearChat: string;
    starterPrompt: string;
    starters: [string, string, string];
    thinking: string;
    inputLabel: string;
    placeholder: string;
    send: string;
    genericError: string;
  };
  history: {
    heading: string;
    subheading: string;
    clearAll: string;
    emptyTitle: string;
    emptyBody: string;
    goToReply: string;
    open: string;
    copy: string;
    copied: string;
    screenshotUpload: string;
    modeReply: string;
    modeOpener: string;
    justNow: string;
    minutesAgo: (n: number) => string;
    hoursAgo: (n: number) => string;
    daysAgo: (n: number) => string;
  };
  footer: {
    brand: string;
    privacy: string;
  };
  pwa: {
    bannerTitle: string;
    bannerBody: string;
    install: string;
    dismiss: string;
    installApp: string;
    guideTitle: string;
    guideBody: string;
    closeGuide: string;
    iosSteps: [string, string, string];
    androidSteps: [string, string, string];
    lanNote: string;
    done: string;
    offline: string;
  };
}

export const UI_STRINGS: Record<SupportedLanguage, UIStrings> = {
  en: {
    nav: {
      reply: 'Reply',
      opener: 'Opener',
      rater: 'Rater',
      coach: 'Coach',
      history: 'History',
      newDraft: 'New Draft',
      languageLabel: 'Language',
    },
    tones: {
      Playful: 'Playful',
      Witty: 'Witty',
      Confident: 'Confident',
      Warm: 'Warm',
    },
    refinements: {
      Shorter: 'Shorter',
      Bolder: 'Bolder',
      'More Casual': 'More Casual',
    },
    generator: {
      replyHeading: 'Craft a Reply',
      openerHeading: 'Craft an Opener',
      replySubheading:
        'Upload a chat screenshot or paste their latest message to get three natural replies.',
      openerSubheading:
        'Upload a profile screenshot or paste a prompt to get three tailored opening lines.',
      screenshot: 'Screenshot',
      remove: 'Remove',
      removeAria: 'Remove screenshot',
      screenshotAlt: 'Uploaded conversation screenshot',
      uploadTitle: 'Upload or paste screenshot',
      uploadHint: 'Click to browse, drag and drop, or press Ctrl+V',
      replyTextLabel: 'Or paste chat text',
      openerTextLabel: 'Or paste bio / prompt',
      trySample: 'Try Sample',
      replyPlaceholder: 'Paste their last message or a short back-and-forth...',
      openerPlaceholder: 'Paste their profile prompt, bio, or photo caption...',
      toneLabel: 'Tone',
      toneGroupAria: 'Select reply tone',
      contextLabel: 'Optional goal or note',
      replyContextPlaceholder: 'e.g., Suggest grabbing coffee this week',
      openerContextPlaceholder: 'e.g., Mention their dog without being cheesy',
      generatingBtn: 'Crafting plays...',
      generateReplyBtn: 'Generate Replies',
      generateOpenerBtn: 'Generate Openers',
      generatingStatus: (toneLabel) => `Generating ${toneLabel.toLowerCase()} plays...`,
      suggestedReplies: 'Suggested Replies',
      suggestedOpeners: 'Suggested Openers',
      optionsCount: (count) => `${count} plays`,
      copy: 'Copy',
      copied: 'Copied',
      adjust: 'Adjust:',
      regenerate: 'Regenerate',
      emptyTitle: 'Your plays appear here',
      emptyReplyBody:
        'Drop a screenshot or paste what they texted on the left, choose a tone, and get three sharp, ready-to-send replies.',
      emptyOpenerBody:
        'Add a profile screenshot or prompt on the left, pick a vibe, and get three standout opening lines.',
      loadSampleReply: 'Load Sample Conversation',
      loadSampleOpener: 'Load Sample Profile Prompt',
      copyFailed: 'Could not copy automatically. Select the text to copy.',
      emptyInputError: 'Add a chat screenshot or paste a message first.',
      genericError: 'Could not generate suggestions.',
    },
    samples: {
      reply: {
        text: "Them: Okay wait, you actually think pineapple belongs on pizza?? I'm judging you a little bit right now.",
        context: 'Keep it playful and nudge toward grabbing pizza or drinks',
      },
      opener: {
        text: 'Profile prompt — "Two truths and a lie: I\'ve hiked Machu Picchu, I make the best sourdough in town, and I\'ve never broken a bone."',
        context: 'Reference the sourdough or Machu Picchu without being cheesy',
      },
    },
    rater: {
      heading: 'Realistic Looks Rater',
      subheading:
        'Upload a clear photo for an honest overall rating (face + visible body) — lighting and background are ignored.',
      photoLabel: 'Photo',
      remove: 'Remove',
      removeAria: 'Remove photo',
      photoAlt: 'Uploaded photo for rating',
      uploadTitle: 'Upload or paste a photo',
      uploadHint: 'Click to browse, drag and drop, or press Ctrl+V',
      modeLabel: 'Rating focus',
      modeGroupAria: 'Select rating mode',
      modeOverall: 'Face & Body',
      modeDating: 'In-Person Appeal',
      noteLabel: 'Optional note',
      notePlaceholder: 'e.g., Honest take on physique/hair?',
      ratingBtn: 'Rating honestly...',
      rateBtn: 'Rate Person',
      analyzingStatus: 'Checking face harmony, features, skin, hair, and visible physique...',
      overallLabel: 'Current rating',
      potentialLabel: 'Realistic potential',
      outOfTen: '/ 10',
      verdictLabel: 'Takeaway',
      categoriesTitle: 'Breakdown',
      categories: {
        harmony: 'Harmony & structure',
        features: 'Eyes, nose & lips',
        skinAndHair: 'Skin & hair',
        body: 'Body & physique',
        appeal: 'Presence & appeal',
      },
      bodyNotVisible: 'Not visible in photo',
      strengthsTitle: 'Strongest traits',
      drawbacksTitle: 'What holds it back',
      upgradesTitle: 'Highest-ROI upgrades',
      rateAgainBtn: 'Re-rate',
      emptyTitle: 'Honest feedback, zero glazing',
      emptyBody:
        'Add a photo on the left. Lighting, background, and camera quality are ignored — average people land around 5–5.9, top 10% in the 7s, top 5% in the 8s, and 9–10 is strictly model-tier.',
      scaleNote: 'Scale: 5.0 = average · 7+ = top 10% · 8+ = top 5% · 9+ = model-tier',
      noImageError: 'Upload a clear photo first.',
      genericError: 'Could not rate this photo.',
      refusalTitle: 'Could not rate this photo',
    },
    coach: {
      heading: 'Wingman Coach',
      subheading: 'Straight, sharp advice on timing, tension, next moves, and tricky texts.',
      clearChat: 'Clear Chat',
      starterPrompt: 'Start with a question below or drop your situation.',
      starters: [
        "They haven't replied in 48 hours. Should I follow up or wait?",
        'How do I smoothly ask someone out for coffee after three days of texting?',
        'Their replies are friendly but short. How do I spark real tension?',
      ],
      thinking: 'Cooking up the play...',
      inputLabel: 'Ask Wingman Coach',
      placeholder: 'Describe the situation or paste a dilemma...',
      send: 'Send',
      genericError: 'Could not get a response from Coach.',
    },
    history: {
      heading: 'Saved History',
      subheading: 'Stored locally in your browser. Nothing is sent to external databases.',
      clearAll: 'Clear All',
      emptyTitle: 'No saved replies yet',
      emptyBody:
        'Generated replies and openers are saved here automatically so you can revisit or copy them anytime.',
      goToReply: 'Go to Reply Generator',
      open: 'Open',
      copy: 'Copy',
      copied: 'Copied',
      screenshotUpload: 'Screenshot upload',
      modeReply: 'Reply',
      modeOpener: 'Opener',
      justNow: 'Just now',
      minutesAgo: (n) => `${n}m ago`,
      hoursAgo: (n) => `${n}h ago`,
      daysAgo: (n) => `${n}d ago`,
    },
    footer: {
      brand: 'Plug AI · Self-Hosted Wingman',
      privacy: 'Drafts and history stay in your browser',
    },
    pwa: {
      bannerTitle: 'Install Plug AI on your device',
      bannerBody: 'Launch full-screen and share chat screenshots directly from Android.',
      install: 'Install',
      dismiss: 'Dismiss install banner',
      installApp: 'Install App',
      guideTitle: 'Install Plug AI',
      guideBody:
        'Add Plug AI to your home screen for full-screen access and Android screenshot sharing.',
      closeGuide: 'Close install instructions',
      iosSteps: [
        'Tap the Share button in Safari.',
        'Scroll down and tap Add to Home Screen.',
        'Tap Add to finish.',
      ],
      androidSteps: [
        'Open your Plug AI URL over HTTPS in Chrome on Android.',
        'Tap the browser menu (⋮) and choose Install app (or Add to Home screen).',
        'Once installed, you can share screenshots from any chat app straight to Plug AI.',
      ],
      lanNote:
        'Self-hosting over LAN? Expose your container over HTTPS using Tailscale Serve, Caddy, or Cloudflare Tunnel so Android enables full install and Share support.',
      done: 'Done',
      offline: 'You are offline. Saved history is still available.',
    },
  },
  tr: {
    nav: {
      reply: 'Yanıt',
      opener: 'Açılış',
      rater: 'Puanla',
      coach: 'Koç',
      history: 'Geçmiş',
      newDraft: 'Yeni',
      languageLabel: 'Dil',
    },
    tones: {
      Playful: 'Flörtöz',
      Witty: 'Zekice',
      Confident: 'Özgüvenli',
      Warm: 'Samimi',
    },
    refinements: {
      Shorter: 'Daha Kısa',
      Bolder: 'Daha Cesur',
      'More Casual': 'Daha Rahat',
    },
    generator: {
      replyHeading: 'Yanıt Üret',
      openerHeading: 'Açılış Üret',
      replySubheading:
        'Sohbet ekran görüntüsünü yükle ya da son mesajı yapıştır, üç doğal yanıt al.',
      openerSubheading:
        'Profil ekran görüntüsünü yükle ya da biyografiyi yapıştır, üç etkili açılış al.',
      screenshot: 'Ekran görüntüsü',
      remove: 'Kaldır',
      removeAria: 'Ekran görüntüsünü kaldır',
      screenshotAlt: 'Yüklenen sohbet ekran görüntüsü',
      uploadTitle: 'Ekran görüntüsü yükle veya yapıştır',
      uploadHint: 'Seçmek için tıkla, sürükle bırak veya Ctrl+V yap',
      replyTextLabel: 'Veya sohbet metnini yapıştır',
      openerTextLabel: 'Veya biyografi / profil notu yapıştır',
      trySample: 'Örnek Dene',
      replyPlaceholder: 'Son mesajı veya kısa bir sohbet bölümünü yapıştır...',
      openerPlaceholder: 'Profil yazısını, biyografiyi veya fotoğraf notunu yapıştır...',
      toneLabel: 'Ton',
      toneGroupAria: 'Yanıt tonunu seç',
      contextLabel: 'İsteğe bağlı hedef veya not',
      replyContextPlaceholder: 'örn., Bu hafta kahveye çıkma pası at',
      openerContextPlaceholder: 'örn., Köpeğine değin ama klişe olmasın',
      generatingBtn: 'Hazırlanıyor...',
      generateReplyBtn: 'Yanıtları Üret',
      generateOpenerBtn: 'Açılışları Üret',
      generatingStatus: (toneLabel) => `${toneLabel} hamleler hazırlanıyor...`,
      suggestedReplies: 'Önerilen Yanıtlar',
      suggestedOpeners: 'Önerilen Açılışlar',
      optionsCount: (count) => `${count} hamle`,
      copy: 'Kopyala',
      copied: 'Kopyalandı',
      adjust: 'Ayarla:',
      regenerate: 'Yenile',
      emptyTitle: 'Hamlelerin burada görünür',
      emptyReplyBody:
        'Soldan bir sohbet ekran görüntüsü ekle ya da yazdığını yapıştır, tonu seç ve göndermeye hazır üç doğal yanıt al.',
      emptyOpenerBody:
        'Soldan bir profil görüntüsü veya notu ekle, havayı seç ve dikkat çeken üç açılış mesajı al.',
      loadSampleReply: 'Örnek Sohbet Yükle',
      loadSampleOpener: 'Örnek Profil Yükle',
      copyFailed: 'Otomatik kopyalanamadı. Metni seçip kopyalayabilirsin.',
      emptyInputError: 'Önce bir ekran görüntüsü ekle veya mesaj yapıştır.',
      genericError: 'Öneriler oluşturulamadı.',
    },
    samples: {
      reply: {
        text: 'O: cidden pizzada ananas sevdiğini mi söylüyorsun şu an, biraz yargılıyorum seni',
        context: 'Eğlenceli kalsın, kahve ya da pizza buluşmasına ufak pas at',
      },
      opener: {
        text: 'Profil notu: "İki doğru bir yalan: Kapadokya’da balona bindim, şehirdeki en iyi ekşi mayalı ekmeği ben yaparım, hiç kemiğim kırılmadı."',
        context: 'Ekmek iddiasına klişeye kaçmadan takıl',
      },
    },
    rater: {
      heading: 'Gerçekçi Çekicilik Puanlayıcı',
      subheading:
        'Boş iltifat, ışık ya da arka plan yorumu yok. Hem yüzü hem görünür vücut/fizik ve duruşu birlikte puanlar.',
      photoLabel: 'Fotoğraf',
      remove: 'Kaldır',
      removeAria: 'Fotoğrafı kaldır',
      photoAlt: 'Puanlama için yüklenen fotoğraf',
      uploadTitle: 'Fotoğraf yükle veya yapıştır',
      uploadHint: 'Seçmek için tıkla, sürükle bırak veya Ctrl+V yap',
      modeLabel: 'Odak',
      modeGroupAria: 'Puanlama modunu seç',
      modeOverall: 'Yüz ve Vücut',
      modeDating: 'Gerçek Hayat Çekiciliği',
      noteLabel: 'İsteğe bağlı not',
      notePlaceholder: 'örn., Fizik ve saç hakkında net yorum?',
      ratingBtn: 'İnceleniyor...',
      rateBtn: 'Kişiyi Puanla',
      analyzingStatus: 'Yüz oranları, göz bölgesi, cilt, saç ve görünür fizik inceleniyor...',
      overallLabel: 'Güncel puan',
      potentialLabel: 'Gerçekçi tavan',
      outOfTen: '/ 10',
      verdictLabel: 'Özet karar',
      categoriesTitle: 'Dağılım',
      categories: {
        harmony: 'Yüz uyumu ve oran',
        features: 'Göz, burun ve dudak',
        skinAndHair: 'Cilt ve saç',
        body: 'Vücut ve fizik',
        appeal: 'Çekicilik ve ifade',
      },
      bodyNotVisible: 'Fotoğrafta görünmüyor',
      strengthsTitle: 'Güçlü özellikler',
      drawbacksTitle: 'Aşağı çekenler',
      upgradesTitle: 'En etkili iyileştirmeler',
      rateAgainBtn: 'Yeniden Puanla',
      emptyTitle: 'Gerçekçi yorum, sıfır yağlama',
      emptyBody:
        'Soldan bir fotoğraf ekle. Işık, kamera ve arka plan yok sayılır — ortalama 5–5.9, en iyi %10 7 bandı, en iyi %5 8 bandı, 9–10 ise sadece model seviyesi.',
      scaleNote: 'Ölçek: 5.0 = ortalama · 7+ = ilk %10 · 8+ = ilk %5 · 9+ = model seviyesi',
      noImageError: 'Önce net bir fotoğraf yükle.',
      genericError: 'Bu kişi puanlanamadı.',
      refusalTitle: 'Puanlama yapılamadı',
    },
    coach: {
      heading: 'Kanat Adamı Koç',
      subheading: 'Zamanlama, denge, sonraki adım ve kafa karıştıran mesajlar için net taktikler.',
      clearChat: 'Temizle',
      starterPrompt: 'Aşağıdaki bir soruyla başla ya da durumu direkt anlat.',
      starters: [
        '48 saattir dönmedi. Tekrar yazayım mı yoksa bekleyeyim mi?',
        'Üç günlük güzel sohbetten sonra kahveye nasıl rahatça davet ederim?',
        'Cevapları kibar ama kısa. Sohbete nasıl heyecan katarım?',
      ],
      thinking: 'Taktik hazırlanıyor...',
      inputLabel: 'Kanat Adamı Koça sor',
      placeholder: 'Durumu anlat veya kararsız kaldığın mesajı yaz...',
      send: 'Gönder',
      genericError: 'Koçtan yanıt alınamadı.',
    },
    history: {
      heading: 'Kayıtlı Geçmiş',
      subheading: 'Sadece tarayıcında saklanır. Harici veritabanına gönderilmez.',
      clearAll: 'Tümünü Sil',
      emptyTitle: 'Henüz kayıtlı yanıt yok',
      emptyBody:
        'Ürettiğin yanıt ve açılışlar buraya otomatik kaydedilir, istediğin zaman tekrar kopyalayabilirsin.',
      goToReply: 'Yanıt Üreticiye Git',
      open: 'Aç',
      copy: 'Kopyala',
      copied: 'Kopyalandı',
      screenshotUpload: 'Ekran görüntüsü',
      modeReply: 'Yanıt',
      modeOpener: 'Açılış',
      justNow: 'Az önce',
      minutesAgo: (n) => `${n}dk önce`,
      hoursAgo: (n) => `${n}sa önce`,
      daysAgo: (n) => `${n}g önce`,
    },
    footer: {
      brand: 'Plug AI · Kişisel Kanat Adamın',
      privacy: 'Taslaklar ve geçmiş tarayıcında kalır',
    },
    pwa: {
      bannerTitle: 'Plug AI’ı telefonuna yükle',
      bannerBody: 'Tam ekran aç ve Android’den sohbet ekran görüntülerini doğrudan paylaş.',
      install: 'Yükle',
      dismiss: 'Yükleme bildirimini kapat',
      installApp: 'Uygulamayı Yükle',
      guideTitle: 'Plug AI’ı Yükle',
      guideBody: 'Tam ekran kullanım ve Android paylaşım menüsü için ana ekranına ekle.',
      closeGuide: 'Yükleme rehberini kapat',
      iosSteps: [
        'Safari’de Paylaş butonuna dokun.',
        'Aşağı kaydırıp Ana Ekrana Ekle’yi seç.',
        'Bitirmek için Ekle’ye dokun.',
      ],
      androidSteps: [
        'Plug AI adresini Android Chrome’da HTTPS üzerinden aç.',
        'Menüye (⋮) dokun ve Uygulamayı yükle (veya Ana ekrana ekle) seçeneğini seç.',
        'Yüklendikten sonra her sohbetten ekran görüntüsünü doğrudan Plug AI ile paylaşabilirsin.',
      ],
      lanNote:
        'Yerel ağda Docker ile kullanıyorsan Android yükleme ve paylaşım için Tailscale Serve, Caddy veya Cloudflare Tunnel ile HTTPS aç.',
      done: 'Tamam',
      offline: 'Çevrimdışısın. Kayıtlı geçmişe hâlâ erişebilirsin.',
    },
  },
  es: {
    nav: {
      reply: 'Responder',
      opener: 'Abridor',
      rater: 'Puntuar',
      coach: 'Coach',
      history: 'Historial',
      newDraft: 'Nuevo',
      languageLabel: 'Idioma',
    },
    tones: { Playful: 'Juguetón', Witty: 'Ingenioso', Confident: 'Seguro', Warm: 'Cercano' },
    refinements: { Shorter: 'Más corto', Bolder: 'Más atrevido', 'More Casual': 'Más relajado' },
    generator: {
      replyHeading: 'Crear respuesta',
      openerHeading: 'Crear abridor',
      replySubheading: 'Sube una captura del chat o pega su último mensaje para obtener tres opciones.',
      openerSubheading: 'Sube una captura del perfil o pega su bio para obtener tres abridores.',
      screenshot: 'Captura',
      remove: 'Quitar',
      removeAria: 'Quitar captura',
      screenshotAlt: 'Captura de conversación subida',
      uploadTitle: 'Sube o pega una captura',
      uploadHint: 'Haz clic, arrastra o pulsa Ctrl+V',
      replyTextLabel: 'O pega el texto del chat',
      openerTextLabel: 'O pega su bio / prompt',
      trySample: 'Probar ejemplo',
      replyPlaceholder: 'Pega su último mensaje o un tramo del chat...',
      openerPlaceholder: 'Pega su bio, prompt o descripción...',
      toneLabel: 'Tono',
      toneGroupAria: 'Seleccionar tono',
      contextLabel: 'Objetivo o nota opcional',
      replyContextPlaceholder: 'ej., Proponer un café esta semana',
      openerContextPlaceholder: 'ej., Mencionar a su perro sin sonar cursi',
      generatingBtn: 'Pensando jugadas...',
      generateReplyBtn: 'Generar respuestas',
      generateOpenerBtn: 'Generar abridores',
      generatingStatus: (t) => `Creando opciones (${t.toLowerCase()})...`,
      suggestedReplies: 'Respuestas sugeridas',
      suggestedOpeners: 'Abridores sugeridos',
      optionsCount: (c) => `${c} opciones`,
      copy: 'Copiar',
      copied: 'Copiado',
      adjust: 'Ajustar:',
      regenerate: 'Regenerar',
      emptyTitle: 'Tus jugadas aparecerán aquí',
      emptyReplyBody: 'Sube una captura o pega su mensaje, elige el tono y recibe tres respuestas listas.',
      emptyOpenerBody: 'Añade un perfil o prompt, elige el estilo y recibe tres abridores distintos.',
      loadSampleReply: 'Cargar chat de ejemplo',
      loadSampleOpener: 'Cargar perfil de ejemplo',
      copyFailed: 'No se pudo copiar automáticamente.',
      emptyInputError: 'Añade una captura o pega un mensaje primero.',
      genericError: 'No se pudieron generar sugerencias.',
    },
    samples: {
      reply: {
        text: 'Ellos: en serio te gusta la pizza con piña?? te estoy juzgando un poco ahora mismo',
        context: 'Mantén el buen rollo y sugiere quedar a cenar',
      },
      opener: {
        text: 'Perfil: "Dos verdades y una mentira: subí a Machu Picchu, hago la mejor tortilla de la ciudad y nunca me rompí un hueso."',
        context: 'Bromea con la tortilla sin sonar cursi',
      },
    },
    rater: {
      heading: 'Evaluador realista',
      subheading: 'Sube una foto para valorar rostro y físico visible — se ignoran luz y fondo.',
      photoLabel: 'Foto',
      remove: 'Quitar',
      removeAria: 'Quitar foto',
      photoAlt: 'Foto subida para evaluar',
      uploadTitle: 'Sube o pega una foto',
      uploadHint: 'Haz clic, arrastra o pulsa Ctrl+V',
      modeLabel: 'Enfoque',
      modeGroupAria: 'Elegir modo',
      modeOverall: 'Rostro y físico',
      modeDating: 'Atractivo en persona',
      noteLabel: 'Nota opcional',
      notePlaceholder: 'ej., ¿Opinión honesta sobre físico/corte?',
      ratingBtn: 'Evaluando...',
      rateBtn: 'Evaluar persona',
      analyzingStatus: 'Revisando armonía facial, rasgos, piel, pelo y físico visible...',
      overallLabel: 'Nota actual',
      potentialLabel: 'Potencial real',
      outOfTen: '/ 10',
      verdictLabel: 'Veredicto',
      categoriesTitle: 'Desglose',
      categories: { harmony: 'Armonía y estructura', features: 'Ojos, nariz y labios', skinAndHair: 'Piel y cabello', body: 'Cuerpo y físico', appeal: 'Presencia y atractivo' },
      bodyNotVisible: 'No visible en la foto',
      strengthsTitle: 'Puntos fuertes',
      drawbacksTitle: 'Lo que resta puntos',
      upgradesTitle: 'Mejoras de alto impacto',
      rateAgainBtn: 'Reevaluar',
      emptyTitle: 'Feedback real, cero humo',
      emptyBody: 'Añade una foto. Ignoramos luz, cámara y fondo: media 5–5.9, top 10% en 7, top 5% en 8 y 9–10 solo nivel modelo.',
      scaleNote: 'Escala: 5.0 = promedio · 7+ = top 10% · 8+ = top 5% · 9+ = modelo',
      noImageError: 'Sube una foto clara primero.',
      genericError: 'No se pudo evaluar esta foto.',
      refusalTitle: 'No se pudo evaluar',
    },
    coach: {
      heading: 'Coach Wingman',
      subheading: 'Consejos directos sobre tiempos, interés, próximos pasos y mensajes difíciles.',
      clearChat: 'Limpiar',
      starterPrompt: 'Elige una pregunta o cuenta tu situación.',
      starters: [
        'Lleva 48 horas sin responder. ¿Vuelvo a escribir o espero?',
        '¿Cómo invito a tomar un café tras tres días hablando?',
        'Responde amable pero corto. ¿Cómo subo la chispa?',
      ],
      thinking: 'Pensando jugada...',
      inputLabel: 'Pregunta al Coach',
      placeholder: 'Describe la situación o pega un mensaje...',
      send: 'Enviar',
      genericError: 'No se pudo obtener respuesta del Coach.',
    },
    history: {
      heading: 'Historial guardado',
      subheading: 'Se guarda solo en tu navegador.',
      clearAll: 'Borrar todo',
      emptyTitle: 'Aún no hay mensajes guardados',
      emptyBody: 'Tus respuestas y abridores se guardan aquí automáticamente.',
      goToReply: 'Ir al generador',
      open: 'Abrir',
      copy: 'Copiar',
      copied: 'Copiado',
      screenshotUpload: 'Captura subida',
      modeReply: 'Respuesta',
      modeOpener: 'Abridor',
      justNow: 'Ahora',
      minutesAgo: (n) => `hace ${n}m`,
      hoursAgo: (n) => `hace ${n}h`,
      daysAgo: (n) => `hace ${n}d`,
    },
    footer: {
      brand: 'Plug AI · Tu wingman personal',
      privacy: 'Tus borradores e historial quedan en tu navegador',
    },
    pwa: {
      bannerTitle: 'Instala Plug AI en tu dispositivo',
      bannerBody: 'Ábrela a pantalla completa y comparte capturas directo desde Android.',
      install: 'Instalar',
      dismiss: 'Cerrar aviso',
      installApp: 'Instalar app',
      guideTitle: 'Instalar Plug AI',
      guideBody: 'Añádela a tu pantalla de inicio para acceso rápido y compartir capturas.',
      closeGuide: 'Cerrar guía',
      iosSteps: [
        'Pulsa Compartir en Safari.',
        'Elige Añadir a pantalla de inicio.',
        'Pulsa Añadir.',
      ],
      androidSteps: [
        'Abre Plug AI por HTTPS en Chrome de Android.',
        'Pulsa el menú (⋮) y elige Instalar aplicación.',
        'Luego podrás compartir capturas directo a Plug AI.',
      ],
      lanNote: 'Si usas Docker en red local, expón HTTPS con Tailscale Serve, Caddy o Cloudflare Tunnel.',
      done: 'Listo',
      offline: 'Sin conexión. Tu historial sigue disponible.',
    },
  },
  fr: {
    nav: {
      reply: 'Réponse',
      opener: 'Accroche',
      rater: 'Note',
      coach: 'Coach',
      history: 'Historique',
      newDraft: 'Nouveau',
      languageLabel: 'Langue',
    },
    tones: { Playful: 'Taquin', Witty: 'Subtil', Confident: 'Assuré', Warm: 'Chaleureux' },
    refinements: { Shorter: 'Plus court', Bolder: 'Plus osé', 'More Casual': 'Plus chill' },
    generator: {
      replyHeading: 'Trouver une réponse',
      openerHeading: 'Créer une accroche',
      replySubheading: 'Importe une capture ou colle son dernier message pour 3 réponses naturelles.',
      openerSubheading: 'Importe un profil ou colle une bio pour 3 accroches qui sortent du lot.',
      screenshot: 'Capture d’écran',
      remove: 'Retirer',
      removeAria: 'Retirer la capture',
      screenshotAlt: 'Capture de conversation',
      uploadTitle: 'Importer ou coller une capture',
      uploadHint: 'Clique, glisse-dépose ou Ctrl+V',
      replyTextLabel: 'Ou colle le texte',
      openerTextLabel: 'Ou colle la bio / prompt',
      trySample: 'Exemple',
      replyPlaceholder: 'Colle son dernier message...',
      openerPlaceholder: 'Colle la bio ou la légende...',
      toneLabel: 'Ton',
      toneGroupAria: 'Choisir le ton',
      contextLabel: 'Objectif ou note (optionnel)',
      replyContextPlaceholder: 'ex., Proposer un verre cette semaine',
      openerContextPlaceholder: 'ex., Parler de son chien sans être lourd',
      generatingBtn: 'En cours...',
      generateReplyBtn: 'Générer des réponses',
      generateOpenerBtn: 'Générer des accroches',
      generatingStatus: (t) => `Création des options (${t.toLowerCase()})...`,
      suggestedReplies: 'Réponses suggérées',
      suggestedOpeners: 'Accroches suggérées',
      optionsCount: (c) => `${c} options`,
      copy: 'Copier',
      copied: 'Copié',
      adjust: 'Ajuster :',
      regenerate: 'Relancer',
      emptyTitle: 'Tes options apparaîtront ici',
      emptyReplyBody: 'Ajoute une capture ou un message, choisis un ton et récupère trois réponses.',
      emptyOpenerBody: 'Ajoute un profil, choisis le ton et récupère trois accroches.',
      loadSampleReply: 'Charger un exemple',
      loadSampleOpener: 'Charger un profil exemple',
      copyFailed: 'Copie automatique impossible.',
      emptyInputError: 'Ajoute une capture ou colle un message.',
      genericError: 'Impossible de générer des suggestions.',
    },
    samples: {
      reply: {
        text: 'Eux: attends tu mets vraiment de l’ananas sur la pizza?? je te juge un peu là',
        context: 'Reste joueur et propose un verre ou une pizza',
      },
      opener: {
        text: 'Bio : "Je fais les meilleures crêpes de la ville et je bats tout le monde à Mario Kart."',
        context: 'Taquine sur les crêpes',
      },
    },
    rater: {
      heading: 'Évaluateur réaliste',
      subheading: 'Importe une photo pour noter visage et silhouette visible — lumière et décor ignorés.',
      photoLabel: 'Photo',
      remove: 'Retirer',
      removeAria: 'Retirer la photo',
      photoAlt: 'Photo importée',
      uploadTitle: 'Importer ou coller une photo',
      uploadHint: 'Clique, glisse-dépose ou Ctrl+V',
      modeLabel: 'Objectif',
      modeGroupAria: 'Choisir le mode',
      modeOverall: 'Visage & corps',
      modeDating: 'Charme réel',
      noteLabel: 'Note optionnelle',
      notePlaceholder: 'ex., Avis franc sur coupe et silhouette ?',
      ratingBtn: 'Analyse...',
      rateBtn: 'Noter la personne',
      analyzingStatus: 'Analyse de l’harmonie, du visage, de la peau, des cheveux et du physique...',
      overallLabel: 'Note actuelle',
      potentialLabel: 'Potentiel réaliste',
      outOfTen: '/ 10',
      verdictLabel: 'Verdict',
      categoriesTitle: 'Détail',
      categories: { harmony: 'Harmonie & structure', features: 'Yeux, nez & lèvres', skinAndHair: 'Peau & cheveux', body: 'Corps & silhouette', appeal: 'Présence & charme' },
      bodyNotVisible: 'Non visible sur la photo',
      strengthsTitle: 'Points forts',
      drawbacksTitle: 'Ce qui pénalise',
      upgradesTitle: 'Améliorations clés',
      rateAgainBtn: 'Renoter',
      emptyTitle: 'Honnête, zéro flatterie',
      emptyBody: 'Ajoute une photo. Lumière, décor et caméra ignorés : moyenne 5–5.9, top 10% à 7+, top 5% à 8+ et 9–10 réservé aux mannequins.',
      scaleNote: 'Échelle : 5.0 = moyenne · 7+ = top 10% · 8+ = top 5% · 9+ = mannequin',
      noImageError: 'Importe d’abord une photo nette.',
      genericError: 'Impossible de noter cette photo.',
      refusalTitle: 'Évaluation impossible',
    },
    coach: {
      heading: 'Coach Wingman',
      subheading: 'Conseils directs sur le timing, la suite et les messages délicats.',
      clearChat: 'Effacer',
      starterPrompt: 'Commence avec une question ou explique ta situation.',
      starters: [
        'Pas de réponse depuis 48h. Je relance ou j’attends ?',
        'Comment proposer un café naturellement après trois jours ?',
        'Ses réponses sont sympas mais courtes. Comment relancer la vibe ?',
      ],
      thinking: 'Réflexion...',
      inputLabel: 'Demander au Coach',
      placeholder: 'Décris la situation...',
      send: 'Envoyer',
      genericError: 'Impossible d’obtenir une réponse.',
    },
    history: {
      heading: 'Historique',
      subheading: 'Stocké uniquement dans ton navigateur.',
      clearAll: 'Tout effacer',
      emptyTitle: 'Aucun historique',
      emptyBody: 'Tes réponses et accroches générées sont sauvegardées ici.',
      goToReply: 'Aller aux réponses',
      open: 'Ouvrir',
      copy: 'Copier',
      copied: 'Copié',
      screenshotUpload: 'Capture',
      modeReply: 'Réponse',
      modeOpener: 'Accroche',
      justNow: 'À l’instant',
      minutesAgo: (n) => `il y a ${n} min`,
      hoursAgo: (n) => `il y a ${n} h`,
      daysAgo: (n) => `il y a ${n} j`,
    },
    footer: {
      brand: 'Plug AI · Ton wingman personnel',
      privacy: 'Brouillons et historique restent locaux',
    },
    pwa: {
      bannerTitle: 'Installer Plug AI',
      bannerBody: 'Plein écran et partage direct des captures sur Android.',
      install: 'Installer',
      dismiss: 'Fermer',
      installApp: 'Installer l’app',
      guideTitle: 'Installer Plug AI',
      guideBody: 'Ajoute Plug AI à ton écran d’accueil.',
      closeGuide: 'Fermer',
      iosSteps: ['Touche Partager dans Safari.', 'Choisis Sur l’écran d’accueil.', 'Touche Ajouter.'],
      androidSteps: [
        'Ouvre Plug AI en HTTPS dans Chrome.',
        'Touche (⋮) puis Installer l’application.',
        'Partage ensuite tes captures vers Plug AI.',
      ],
      lanNote: 'En auto-hébergement local, utilise Tailscale Serve, Caddy ou Cloudflare Tunnel pour HTTPS.',
      done: 'OK',
      offline: 'Hors ligne. L’historique reste accessible.',
    },
  },
  de: {
    nav: {
      reply: 'Antwort',
      opener: 'Opener',
      rater: 'Rating',
      coach: 'Coach',
      history: 'Verlauf',
      newDraft: 'Neu',
      languageLabel: 'Sprache',
    },
    tones: { Playful: 'Locker', Witty: 'Witzig', Confident: 'Sicher', Warm: 'Warm' },
    refinements: { Shorter: 'Kürzer', Bolder: 'Mutiger', 'More Casual': 'Entspannter' },
    generator: {
      replyHeading: 'Antwort erstellen',
      openerHeading: 'Opener erstellen',
      replySubheading: 'Screenshot hochladen oder Nachricht einfügen für drei starke Antworten.',
      openerSubheading: 'Profil-Screenshot oder Bio einfügen für drei kreative Opener.',
      screenshot: 'Screenshot',
      remove: 'Entfernen',
      removeAria: 'Screenshot entfernen',
      screenshotAlt: 'Hochgeladener Chat-Screenshot',
      uploadTitle: 'Screenshot hochladen oder einfügen',
      uploadHint: 'Klicken, ziehen oder Strg+V',
      replyTextLabel: 'Oder Chattext einfügen',
      openerTextLabel: 'Oder Bio / Prompt einfügen',
      trySample: 'Beispiel',
      replyPlaceholder: 'Letzte Nachricht einfügen...',
      openerPlaceholder: 'Bio oder Prompt einfügen...',
      toneLabel: 'Ton',
      toneGroupAria: 'Ton wählen',
      contextLabel: 'Optionales Ziel oder Notiz',
      replyContextPlaceholder: 'z. B. Kaffee diese Woche vorschlagen',
      openerContextPlaceholder: 'z. B. Hund locker erwähnen',
      generatingBtn: 'Wird erstellt...',
      generateReplyBtn: 'Antworten generieren',
      generateOpenerBtn: 'Opener generieren',
      generatingStatus: (t) => `${t}e Optionen werden erstellt...`,
      suggestedReplies: 'Vorschläge',
      suggestedOpeners: 'Opener-Vorschläge',
      optionsCount: (c) => `${c} Optionen`,
      copy: 'Kopieren',
      copied: 'Kopiert',
      adjust: 'Anpassen:',
      regenerate: 'Neu',
      emptyTitle: 'Deine Vorschläge erscheinen hier',
      emptyReplyBody: 'Screenshot oder Text links einfügen, Ton wählen und drei Antworten erhalten.',
      emptyOpenerBody: 'Profil links einfügen, Ton wählen und drei starke Opener erhalten.',
      loadSampleReply: 'Beispiel-Chat laden',
      loadSampleOpener: 'Beispiel-Profil laden',
      copyFailed: 'Automatisches Kopieren fehlgeschlagen.',
      emptyInputError: 'Bitte zuerst Screenshot oder Nachricht hinzufügen.',
      genericError: 'Konnte keine Vorschläge erstellen.',
    },
    samples: {
      reply: {
        text: 'Chat: du magst ernsthaft ananas auf pizza?? ich verurteile dich gerade ein bisschen',
        context: 'Locker bleiben und indirekt ein Treffen vorschlagen',
      },
      opener: {
        text: 'Profil: "Ich backe das beste Sauerteigbrot der Stadt."',
        context: 'Spielerisch herausfordern',
      },
    },
    rater: {
      heading: 'Realistischer Attraktivitäts-Check',
      subheading: 'Ehrliche Bewertung von Gesicht und sichtbarem Körperbau — Licht, Kamera und Raum ignoriert.',
      photoLabel: 'Foto',
      remove: 'Entfernen',
      removeAria: 'Foto entfernen',
      photoAlt: 'Hochgeladenes Foto',
      uploadTitle: 'Foto hochladen oder einfügen',
      uploadHint: 'Klicken, ziehen oder Strg+V',
      modeLabel: 'Fokus',
      modeGroupAria: 'Modus wählen',
      modeOverall: 'Gesicht & Körper',
      modeDating: 'Wirkung live',
      noteLabel: 'Optionale Notiz',
      notePlaceholder: 'z. B. Ehrliche Meinung zu Statur/Frisur?',
      ratingBtn: 'Wird bewertet...',
      rateBtn: 'Person bewerten',
      analyzingStatus: 'Prüfe Harmonie, Gesichtszüge, Haut, Haare und sichtbaren Körperbau...',
      overallLabel: 'Aktuelle Note',
      potentialLabel: 'Realistisches Potenzial',
      outOfTen: '/ 10',
      verdictLabel: 'Fazit',
      categoriesTitle: 'Aufschlüsselung',
      categories: { harmony: 'Harmonie & Struktur', features: 'Augen, Nase & Lippen', skinAndHair: 'Haut & Haare', body: 'Körper & Statur', appeal: 'Ausstrahlung' },
      bodyNotVisible: 'Auf dem Foto nicht sichtbar',
      strengthsTitle: 'Stärkste Merkmale',
      drawbacksTitle: 'Was Punkte kostet',
      upgradesTitle: 'Stärkste Upgrades',
      rateAgainBtn: 'Neu bewerten',
      emptyTitle: 'Ehrlich, ohne Schönreden',
      emptyBody: 'Lade links ein Foto hoch. Licht, Kamera und Raum zählen nicht: Schnitt 5–5.9, Top 10% ab 7, Top 5% ab 8, 9–10 nur Model-Niveau.',
      scaleNote: 'Skala: 5.0 = Durchschnitt · 7+ = Top 10% · 8+ = Top 5% · 9+ = Model',
      noImageError: 'Bitte zuerst ein klares Foto hochladen.',
      genericError: 'Bewertung nicht möglich.',
      refusalTitle: 'Bewertung nicht möglich',
    },
    coach: {
      heading: 'Wingman Coach',
      subheading: 'Ehrliche Tipps zu Timing, nächsten Schritten und kniffligen Chats.',
      clearChat: 'Leeren',
      starterPrompt: 'Wähle eine Frage oder schildere die Lage.',
      starters: [
        'Seit 48 Stunden keine Antwort. Nachhaken oder warten?',
        'Wie frage ich nach drei Tagen locker nach einem Kaffee?',
        'Freundliche, aber kurze Antworten. Wie bringe ich Schwung rein?',
      ],
      thinking: 'Überlege...',
      inputLabel: 'Coach fragen',
      placeholder: 'Situation beschreiben...',
      send: 'Senden',
      genericError: 'Keine Antwort vom Coach erhalten.',
    },
    history: {
      heading: 'Verlauf',
      subheading: 'Nur lokal in deinem Browser gespeichert.',
      clearAll: 'Alle löschen',
      emptyTitle: 'Noch nichts gespeichert',
      emptyBody: 'Generierte Antworten erscheinen automatisch hier.',
      goToReply: 'Zum Generator',
      open: 'Öffnen',
      copy: 'Kopieren',
      copied: 'Kopiert',
      screenshotUpload: 'Screenshot',
      modeReply: 'Antwort',
      modeOpener: 'Opener',
      justNow: 'Gerade eben',
      minutesAgo: (n) => `vor ${n}m`,
      hoursAgo: (n) => `vor ${n}h`,
      daysAgo: (n) => `vor ${n}T`,
    },
    footer: {
      brand: 'Plug AI · Dein persönlicher Wingman',
      privacy: 'Entwürfe und Verlauf bleiben lokal',
    },
    pwa: {
      bannerTitle: 'Plug AI installieren',
      bannerBody: 'Vollbildmodus und direktes Teilen von Screenshots unter Android.',
      install: 'Installieren',
      dismiss: 'Schließen',
      installApp: 'App installieren',
      guideTitle: 'Plug AI installieren',
      guideBody: 'Zum Startbildschirm hinzufügen.',
      closeGuide: 'Schließen',
      iosSteps: ['In Safari auf Teilen tippen.', 'Zum Home-Bildschirm wählen.', 'Hinzufügen tippen.'],
      androidSteps: [
        'Plug AI per HTTPS in Chrome öffnen.',
        'Menü (⋮) → App installieren wählen.',
        'Screenshots direkt an Plug AI teilen.',
      ],
      lanNote: 'Im Heimnetz HTTPS via Tailscale Serve, Caddy oder Cloudflare Tunnel nutzen.',
      done: 'Fertig',
      offline: 'Offline. Gespeicherter Verlauf ist weiter verfügbar.',
    },
  },
  pt: {
    nav: {
      reply: 'Resposta',
      opener: 'Abertura',
      rater: 'Nota',
      coach: 'Coach',
      history: 'Histórico',
      newDraft: 'Novo',
      languageLabel: 'Idioma',
    },
    tones: { Playful: 'Leve', Witty: 'Sagaz', Confident: 'Confiante', Warm: 'Sincero' },
    refinements: { Shorter: 'Mais curto', Bolder: 'Mais ousado', 'More Casual': 'Mais solto' },
    generator: {
      replyHeading: 'Criar resposta',
      openerHeading: 'Criar abertura',
      replySubheading: 'Envie um print da conversa ou cole a última mensagem para 3 respostas.',
      openerSubheading: 'Envie um print do perfil ou cole a bio para 3 aberturas marcantes.',
      screenshot: 'Print',
      remove: 'Remover',
      removeAria: 'Remover print',
      screenshotAlt: 'Print da conversa',
      uploadTitle: 'Enviar ou colar print',
      uploadHint: 'Clique, arraste ou Ctrl+V',
      replyTextLabel: 'Ou cole o texto do chat',
      openerTextLabel: 'Ou cole a bio / prompt',
      trySample: 'Exemplo',
      replyPlaceholder: 'Cole a última mensagem...',
      openerPlaceholder: 'Cole a bio ou legenda...',
      toneLabel: 'Tom',
      toneGroupAria: 'Escolher tom',
      contextLabel: 'Objetivo ou nota opcional',
      replyContextPlaceholder: 'ex., Chamar pra um café essa semana',
      openerContextPlaceholder: 'ex., Falar do cachorro sem ser clichê',
      generatingBtn: 'Criando...',
      generateReplyBtn: 'Gerar respostas',
      generateOpenerBtn: 'Gerar aberturas',
      generatingStatus: (t) => `Gerando opções (${t.toLowerCase()})...`,
      suggestedReplies: 'Respostas sugeridas',
      suggestedOpeners: 'Aberturas sugeridas',
      optionsCount: (c) => `${c} opções`,
      copy: 'Copiar',
      copied: 'Copiado',
      adjust: 'Ajustar:',
      regenerate: 'Refazer',
      emptyTitle: 'Suas jogadas aparecem aqui',
      emptyReplyBody: 'Coloque um print ou texto à esquerda, escolha o tom e receba 3 respostas.',
      emptyOpenerBody: 'Adicione um perfil, escolha o clima e receba 3 aberturas.',
      loadSampleReply: 'Carregar exemplo',
      loadSampleOpener: 'Carregar perfil exemplo',
      copyFailed: 'Não foi possível copiar automaticamente.',
      emptyInputError: 'Adicione um print ou cole uma mensagem primeiro.',
      genericError: 'Não foi possível gerar sugestões.',
    },
    samples: {
      reply: {
        text: 'Chat: vc realmente gosta de pizza de abacaxi?? tô te julgando um pouco',
        context: 'Manter leve e puxar convite pra sair',
      },
      opener: {
        text: 'Bio: "Faço o melhor café da cidade."',
        context: 'Provocar de forma leve',
      },
    },
    rater: {
      heading: 'Avaliador realista',
      subheading: 'Avaliação sincera do rosto e do físico visível — iluminação, câmera e fundo ignorados.',
      photoLabel: 'Foto',
      remove: 'Remover',
      removeAria: 'Remover foto',
      photoAlt: 'Foto enviada',
      uploadTitle: 'Enviar ou colar foto',
      uploadHint: 'Clique, arraste ou Ctrl+V',
      modeLabel: 'Foco',
      modeGroupAria: 'Escolher modo',
      modeOverall: 'Rosto e corpo',
      modeDating: 'Atratividade real',
      noteLabel: 'Nota opcional',
      notePlaceholder: 'ex., Opinião sincera sobre físico/corte?',
      ratingBtn: 'Avaliando...',
      rateBtn: 'Avaliar pessoa',
      analyzingStatus: 'Analisando harmonia facial, traços, pele, cabelo e físico visível...',
      overallLabel: 'Nota atual',
      potentialLabel: 'Potencial real',
      outOfTen: '/ 10',
      verdictLabel: 'Veredito',
      categoriesTitle: 'Detalhes',
      categories: { harmony: 'Harmonia e estrutura', features: 'Olhos, nariz e lábios', skinAndHair: 'Pele e cabelo', body: 'Corpo e físico', appeal: 'Presença e apelo' },
      bodyNotVisible: 'Não visível na foto',
      strengthsTitle: 'Pontos fortes',
      drawbacksTitle: 'O que segura a nota',
      upgradesTitle: 'Melhores ajustes',
      rateAgainBtn: 'Reavaliar',
      emptyTitle: 'Sinceridade sem puxar saco',
      emptyBody: 'Adicione uma foto. Luz, câmera e fundo são ignorados: média 5–5.9, top 10% no 7, top 5% no 8 e 9–10 só nível modelo.',
      scaleNote: 'Escala: 5.0 = média · 7+ = top 10% · 8+ = top 5% · 9+ = modelo',
      noImageError: 'Envie uma foto nítida primeiro.',
      genericError: 'Não foi possível avaliar esta foto.',
      refusalTitle: 'Não foi possível avaliar',
    },
    coach: {
      heading: 'Coach Wingman',
      subheading: 'Dicas diretas sobre timing, interesse e próximos passos.',
      clearChat: 'Limpar',
      starterPrompt: 'Escolha uma pergunta ou conte a situação.',
      starters: [
        'Não respondeu faz 48h. Mando outra ou espero?',
        'Como chamar pra um café depois de três dias conversando?',
        'Respostas simpáticas mas curtas. Como animar a conversa?',
      ],
      thinking: 'Pensando...',
      inputLabel: 'Perguntar ao Coach',
      placeholder: 'Descreva a situação...',
      send: 'Enviar',
      genericError: 'Erro ao consultar o Coach.',
    },
    history: {
      heading: 'Histórico',
      subheading: 'Salvo localmente no seu navegador.',
      clearAll: 'Limpar tudo',
      emptyTitle: 'Nada salvo ainda',
      emptyBody: 'Suas respostas geradas ficam salvas aqui.',
      goToReply: 'Ir para respostas',
      open: 'Abrir',
      copy: 'Copiar',
      copied: 'Copiado',
      screenshotUpload: 'Print enviado',
      modeReply: 'Resposta',
      modeOpener: 'Abertura',
      justNow: 'Agora',
      minutesAgo: (n) => `${n}m atrás`,
      hoursAgo: (n) => `${n}h atrás`,
      daysAgo: (n) => `${n}d atrás`,
    },
    footer: {
      brand: 'Plug AI · Seu wingman pessoal',
      privacy: 'Rascunhos e histórico ficam no navegador',
    },
    pwa: {
      bannerTitle: 'Instalar Plug AI',
      bannerBody: 'Tela cheia e compartilhamento direto de prints no Android.',
      install: 'Instalar',
      dismiss: 'Fechar',
      installApp: 'Instalar app',
      guideTitle: 'Instalar Plug AI',
      guideBody: 'Adicione à tela inicial para acesso rápido.',
      closeGuide: 'Fechar',
      iosSteps: ['Toque em Compartilhar no Safari.', 'Toque em Tela de Início.', 'Toque em Adicionar.'],
      androidSteps: [
        'Abra o Plug AI em HTTPS no Chrome.',
        'Toque em (⋮) e escolha Instalar app.',
        'Compartilhe prints direto para o Plug AI.',
      ],
      lanNote: 'Em Docker local, use HTTPS com Tailscale Serve, Caddy ou Cloudflare Tunnel.',
      done: 'Fechar',
      offline: 'Você está offline. O histórico continua disponível.',
    },
  },
  it: {
    nav: {
      reply: 'Risposta',
      opener: 'Apertura',
      rater: 'Voto',
      coach: 'Coach',
      history: 'Cronologia',
      newDraft: 'Nuova',
      languageLabel: 'Lingua',
    },
    tones: { Playful: 'Ironico', Witty: 'Brillante', Confident: 'Sicuro', Warm: 'Caldo' },
    refinements: { Shorter: 'Più breve', Bolder: 'Più deciso', 'More Casual': 'Più easy' },
    generator: {
      replyHeading: 'Crea risposta',
      openerHeading: 'Crea apertura',
      replySubheading: 'Carica uno screenshot o incolla il messaggio per 3 risposte naturali.',
      openerSubheading: 'Carica un profilo o incolla la bio per 3 aperture efficaci.',
      screenshot: 'Screenshot',
      remove: 'Rimuovi',
      removeAria: 'Rimuovi screenshot',
      screenshotAlt: 'Screenshot conversazione',
      uploadTitle: 'Carica o incolla screenshot',
      uploadHint: 'Clicca, trascina o Ctrl+V',
      replyTextLabel: 'Oppure incolla la chat',
      openerTextLabel: 'Oppure incolla bio / prompt',
      trySample: 'Esempio',
      replyPlaceholder: 'Incolla l’ultimo messaggio...',
      openerPlaceholder: 'Incolla bio o descrizione...',
      toneLabel: 'Tono',
      toneGroupAria: 'Scegli tono',
      contextLabel: 'Obiettivo o nota opzionale',
      replyContextPlaceholder: 'es., Proporre un caffè questa settimana',
      openerContextPlaceholder: 'es., Citare il cane senza essere banale',
      generatingBtn: 'Genero...',
      generateReplyBtn: 'Genera risposte',
      generateOpenerBtn: 'Genera aperture',
      generatingStatus: (t) => `Creo opzioni (${t.toLowerCase()})...`,
      suggestedReplies: 'Risposte suggerite',
      suggestedOpeners: 'Aperture suggerite',
      optionsCount: (c) => `${c} opzioni`,
      copy: 'Copia',
      copied: 'Copiato',
      adjust: 'Modifica:',
      regenerate: 'Rigenera',
      emptyTitle: 'Le tue mosse appaiono qui',
      emptyReplyBody: 'Carica uno screenshot o testo, scegli il tono e ottieni tre risposte.',
      emptyOpenerBody: 'Aggiungi un profilo, scegli il tono e ottieni tre aperture.',
      loadSampleReply: 'Carica chat di esempio',
      loadSampleOpener: 'Carica profilo di esempio',
      copyFailed: 'Copia automatica non riuscita.',
      emptyInputError: 'Aggiungi prima uno screenshot o un messaggio.',
      genericError: 'Impossibile generare suggerimenti.',
    },
    samples: {
      reply: {
        text: 'Chat: ma davvero ti piace la pizza con l’ananas?? ti sto giudicando',
        context: 'Resta scherzoso e proponi una serata fuori',
      },
      opener: {
        text: 'Bio: "Faccio il tiramisù più buono della città."',
        context: 'Sfida scherzosa sul tiramisù',
      },
    },
    rater: {
      heading: 'Valutatore realista',
      subheading: 'Valutazione onesta di viso e fisico visibile — luce, fotocamera e sfondo ignorati.',
      photoLabel: 'Foto',
      remove: 'Rimuovi',
      removeAria: 'Rimuovi foto',
      photoAlt: 'Foto caricata',
      uploadTitle: 'Carica o incolla una foto',
      uploadHint: 'Clicca, trascina o Ctrl+V',
      modeLabel: 'Obiettivo',
      modeGroupAria: 'Scegli modalità',
      modeOverall: 'Viso e corpo',
      modeDating: 'Fascino reale',
      noteLabel: 'Nota opzionale',
      notePlaceholder: 'es., Parere sincero su fisico/taglio?',
      ratingBtn: 'Valuto...',
      rateBtn: 'Valuta persona',
      analyzingStatus: 'Controllo armonia, lineamenti, pelle, capelli e fisico visibile...',
      overallLabel: 'Voto attuale',
      potentialLabel: 'Potenziale reale',
      outOfTen: '/ 10',
      verdictLabel: 'Verdetto',
      categoriesTitle: 'Dettagli',
      categories: { harmony: 'Armonia e struttura', features: 'Occhi, naso e labbra', skinAndHair: 'Pelle e capelli', body: 'Corpo e fisico', appeal: 'Presenza e fascino' },
      bodyNotVisible: 'Non visibile nella foto',
      strengthsTitle: 'Punti di forza',
      drawbacksTitle: 'Cosa frena il voto',
      upgradesTitle: 'Miglioramenti efficaci',
      rateAgainBtn: 'Rivaluta',
      emptyTitle: 'Feedback vero, zero adulazioni',
      emptyBody: 'Aggiungi una foto. Luce, fotocamera e sfondo non contano: media 5–5.9, top 10% al 7, top 5% all’8 e 9–10 solo livello modella/o.',
      scaleNote: 'Scala: 5.0 = media · 7+ = top 10% · 8+ = top 5% · 9+ = modello',
      noImageError: 'Carica prima una foto nitida.',
      genericError: 'Impossibile valutare questa foto.',
      refusalTitle: 'Valutazione non possibile',
    },
    coach: {
      heading: 'Coach Wingman',
      subheading: 'Consigli diretti su tempismo, prossime mosse e chat difficili.',
      clearChat: 'Pulisci',
      starterPrompt: 'Scegli una domanda o racconta la situazione.',
      starters: [
        'Non risponde da 48 ore. Scrivo ancora o aspetto?',
        'Come chiedo un caffè dopo tre giorni di chat?',
        'Risposte gentili ma brevi. Come riaccendo la scintilla?',
      ],
      thinking: 'Ci penso...',
      inputLabel: 'Chiedi al Coach',
      placeholder: 'Descrivi la situazione...',
      send: 'Invia',
      genericError: 'Nessuna risposta dal Coach.',
    },
    history: {
      heading: 'Cronologia',
      subheading: 'Salvata solo nel tuo browser.',
      clearAll: 'Cancella tutto',
      emptyTitle: 'Nessuna risposta salvata',
      emptyBody: 'Le risposte generate vengono salvate qui automaticamente.',
      goToReply: 'Vai al generatore',
      open: 'Apri',
      copy: 'Copia',
      copied: 'Copiato',
      screenshotUpload: 'Screenshot',
      modeReply: 'Risposta',
      modeOpener: 'Apertura',
      justNow: 'Ora',
      minutesAgo: (n) => `${n}m fa`,
      hoursAgo: (n) => `${n}h fa`,
      daysAgo: (n) => `${n}g fa`,
    },
    footer: {
      brand: 'Plug AI · Il tuo wingman personale',
      privacy: 'Bozze e cronologia restano nel browser',
    },
    pwa: {
      bannerTitle: 'Installa Plug AI',
      bannerBody: 'Schermo intero e condivisione diretta degli screenshot su Android.',
      install: 'Installa',
      dismiss: 'Chiudi',
      installApp: 'Installa app',
      guideTitle: 'Installa Plug AI',
      guideBody: 'Aggiungi alla schermata Home.',
      closeGuide: 'Chiudi',
      iosSteps: ['Tocca Condividi in Safari.', 'Scegli Aggiungi a Home.', 'Tocca Aggiungi.'],
      androidSteps: [
        'Apri Plug AI in HTTPS su Chrome.',
        'Tocca (⋮) e scegli Installa app.',
        'Condividi gli screenshot direttamente su Plug AI.',
      ],
      lanNote: 'In locale usa HTTPS con Tailscale Serve, Caddy o Cloudflare Tunnel.',
      done: 'Fatto',
      offline: 'Sei offline. La cronologia è disponibile.',
    },
  },
  ru: {
    nav: {
      reply: 'Ответ',
      opener: 'Начало',
      rater: 'Оценка',
      coach: 'Коуч',
      history: 'История',
      newDraft: 'Новый',
      languageLabel: 'Язык',
    },
    tones: { Playful: 'Игриво', Witty: 'Остро', Confident: 'Уверенно', Warm: 'Тепло' },
    refinements: { Shorter: 'Короче', Bolder: 'Смелее', 'More Casual': 'Проще' },
    generator: {
      replyHeading: 'Подобрать ответ',
      openerHeading: 'Придумать начало',
      replySubheading: 'Загрузи скрин чата или вставь сообщение — получишь три живых ответа.',
      openerSubheading: 'Загрузи профиль или описание — получишь три цепляющих захода.',
      screenshot: 'Скриншот',
      remove: 'Удалить',
      removeAria: 'Удалить скриншот',
      screenshotAlt: 'Скриншот переписки',
      uploadTitle: 'Загрузить или вставить скрин',
      uploadHint: 'Нажми, перетащи или Ctrl+V',
      replyTextLabel: 'Или вставь текст чата',
      openerTextLabel: 'Или вставь описание профиля',
      trySample: 'Пример',
      replyPlaceholder: 'Вставь последнее сообщение...',
      openerPlaceholder: 'Вставь текст из профиля...',
      toneLabel: 'Тон',
      toneGroupAria: 'Выбрать тон',
      contextLabel: 'Цель или заметка (по желанию)',
      replyContextPlaceholder: 'напр., Позвать на кофе на этой неделе',
      openerContextPlaceholder: 'напр., Обыграть собаку на фото',
      generatingBtn: 'Готовлю...',
      generateReplyBtn: 'Сгенерировать',
      generateOpenerBtn: 'Придумать',
      generatingStatus: (t) => `Подбираю варианты (${t.toLowerCase()})...`,
      suggestedReplies: 'Варианты ответа',
      suggestedOpeners: 'Варианты начала',
      optionsCount: (c) => `${c} варианта`,
      copy: 'Копия',
      copied: 'Готово',
      adjust: 'Править:',
      regenerate: 'Ещё раз',
      emptyTitle: 'Варианты появятся здесь',
      emptyReplyBody: 'Добавь скрин или текст слева, выбери тон и получи три готовых ответа.',
      emptyOpenerBody: 'Добавь профиль слева, выбери тон и получи три ярких захода.',
      loadSampleReply: 'Загрузить пример чата',
      loadSampleOpener: 'Загрузить пример профиля',
      copyFailed: 'Не удалось скопировать автоматически.',
      emptyInputError: 'Сначала добавь скриншот или текст.',
      genericError: 'Не удалось сгенерировать варианты.',
    },
    samples: {
      reply: {
        text: 'Чат: ты серьёзно любишь пиццу с ананасами?? я уже чуть осуждаю',
        context: 'Пошутить и намекнуть на встречу',
      },
      opener: {
        text: 'Профиль: "Делаю лучший раф в городе."',
        context: 'Лёгкий подкол про дегустацию',
      },
    },
    rater: {
      heading: 'Честная оценка внешности',
      subheading: 'Оцениваем лицо и видимое телосложение — свет, камера и фон игнорируются.',
      photoLabel: 'Фото',
      remove: 'Удалить',
      removeAria: 'Удалить фото',
      photoAlt: 'Загруженное фото',
      uploadTitle: 'Загрузить или вставить фото',
      uploadHint: 'Нажми, перетащи или Ctrl+V',
      modeLabel: 'Режим',
      modeGroupAria: 'Выбрать режим',
      modeOverall: 'Лицо и тело',
      modeDating: 'Внешность вживую',
      noteLabel: 'Заметка (по желанию)',
      notePlaceholder: 'напр., Честно про форму и стрижку?',
      ratingBtn: 'Оцениваю...',
      rateBtn: 'Оценить человека',
      analyzingStatus: 'Смотрю гармонию лица, черты, кожу, волосы и видимое телосложение...',
      overallLabel: 'Текущий балл',
      potentialLabel: 'Реальный потенциал',
      outOfTen: '/ 10',
      verdictLabel: 'Вердикт',
      categoriesTitle: 'Разбор',
      categories: { harmony: 'Гармония и форма', features: 'Глаза, нос и губы', skinAndHair: 'Кожа и волосы', body: 'Тело и форма', appeal: 'Харизма и вид' },
      bodyNotVisible: 'Не видно на фото',
      strengthsTitle: 'Сильные черты',
      drawbacksTitle: 'Что тянет вниз',
      upgradesTitle: 'Лучшие улучшения',
      rateAgainBtn: 'Переоценить',
      emptyTitle: 'Честный разбор без лести',
      emptyBody: 'Добавь фото слева. Свет, камера и фон не учитываются: средний 5–5.9, топ 10% в семёрке, топ 5% в восьмёрке, 9–10 только уровень моделей.',
      scaleNote: 'Шкала: 5.0 = средний · 7+ = топ 10% · 8+ = топ 5% · 9+ = модель',
      noImageError: 'Сначала загрузи чёткое фото.',
      genericError: 'Не удалось оценить фото.',
      refusalTitle: 'Оценка невозможна',
    },
    coach: {
      heading: 'Коуч-вингман',
      subheading: 'Честные советы по таймингу, интересу и следующим шагам.',
      clearChat: 'Очистить',
      starterPrompt: 'Выбери вопрос или опиши ситуацию.',
      starters: [
        'Нет ответа уже 48 часов. Писать снова или подождать?',
        'Как легко позвать на кофе после трёх дней переписки?',
        'Отвечает вежливо, но коротко. Как оживить диалог?',
      ],
      thinking: 'Думаю...',
      inputLabel: 'Спросить коуча',
      placeholder: 'Опиши ситуацию...',
      send: 'Отправить',
      genericError: 'Не удалось получить ответ от коуча.',
    },
    history: {
      heading: 'История',
      subheading: 'Хранится только в твоём браузере.',
      clearAll: 'Очистить',
      emptyTitle: 'Пока пусто',
      emptyBody: 'Все ответы и заходы сохраняются здесь автоматически.',
      goToReply: 'К генератору',
      open: 'Открыть',
      copy: 'Копия',
      copied: 'Готово',
      screenshotUpload: 'Скриншот',
      modeReply: 'Ответ',
      modeOpener: 'Начало',
      justNow: 'Только что',
      minutesAgo: (n) => `${n}м назад`,
      hoursAgo: (n) => `${n}ч назад`,
      daysAgo: (n) => `${n}д назад`,
    },
    footer: {
      brand: 'Plug AI · Личный вингман',
      privacy: 'Черновики и история хранятся локально',
    },
    pwa: {
      bannerTitle: 'Установить Plug AI',
      bannerBody: 'Полный экран и быстрая отправка скриншотов на Android.',
      install: 'Установить',
      dismiss: 'Закрыть',
      installApp: 'Установить',
      guideTitle: 'Установить Plug AI',
      guideBody: 'Добавь приложение на главный экран.',
      closeGuide: 'Закрыть',
      iosSteps: ['Нажми «Поделиться» в Safari.', 'Выбери «На экран Домой».', 'Нажми «Добавить».'],
      androidSteps: [
        'Открой Plug AI по HTTPS в Chrome.',
        'Нажми (⋮) → Установить приложение.',
        'Отправляй скрины прямо в Plug AI.',
      ],
      lanNote: 'Для локального Docker настрой HTTPS через Tailscale Serve, Caddy или Cloudflare Tunnel.',
      done: 'Готово',
      offline: 'Нет сети. История по-прежнему доступна.',
    },
  },
  ar: {
    nav: {
      reply: 'رد',
      opener: 'بداية',
      rater: 'تقييم',
      coach: 'المدرب',
      history: 'السجل',
      newDraft: 'جديد',
      languageLabel: 'اللغة',
    },
    tones: { Playful: 'مرح', Witty: 'ذكي', Confident: 'واثق', Warm: 'ودود' },
    refinements: { Shorter: 'أقصر', Bolder: 'أجرأ', 'More Casual': 'أخف' },
    generator: {
      replyHeading: 'اكتب ردّاً',
      openerHeading: 'اكتب بداية',
      replySubheading: 'ارفع لقطة شاشة للمحادثة أو الصق آخر رسالة لتحصل على 3 ردود طبيعية.',
      openerSubheading: 'ارفع لقطة للبروفايل أو الصق النبذة لتحصل على 3 بدايات مميزة.',
      screenshot: 'لقطة شاشة',
      remove: 'حذف',
      removeAria: 'حذف لقطة الشاشة',
      screenshotAlt: 'لقطة شاشة للمحادثة',
      uploadTitle: 'ارفع أو الصق لقطة شاشة',
      uploadHint: 'اضغط للاختيار أو اسحب أو Ctrl+V',
      replyTextLabel: 'أو الصق نص المحادثة',
      openerTextLabel: 'أو الصق النبذة / الوصف',
      trySample: 'مثال',
      replyPlaceholder: 'الصق آخر رسالة هنا...',
      openerPlaceholder: 'الصق نبذة البروفايل هنا...',
      toneLabel: 'الأسلوب',
      toneGroupAria: 'اختر الأسلوب',
      contextLabel: 'هدف أو ملاحظة اختيارية',
      replyContextPlaceholder: 'مثال: لمّح لطلعة قهوة هالأسبوع',
      openerContextPlaceholder: 'مثال: علّق على القهوة بدون مبالغة',
      generatingBtn: 'جاري التجهيز...',
      generateReplyBtn: 'اقترح ردود',
      generateOpenerBtn: 'اقترح بدايات',
      generatingStatus: (t) => `نجهّز خيارات (${t})...`,
      suggestedReplies: 'الردود المقترحة',
      suggestedOpeners: 'البدايات المقترحة',
      optionsCount: (c) => `${c} خيارات`,
      copy: 'نسخ',
      copied: 'تم النسخ',
      adjust: 'تعديل:',
      regenerate: 'تحديث',
      emptyTitle: 'اقتراحاتك بتظهر هنا',
      emptyReplyBody: 'أضف لقطة شاشة أو الصق الرسالة واختر الأسلوب لتحصل على ثلاث ردود جاهزة.',
      emptyOpenerBody: 'أضف بروفايل واختر الأسلوب لتحصل على ثلاث بدايات لافتة.',
      loadSampleReply: 'جرّب محادثة مثال',
      loadSampleOpener: 'جرّب بروفايل مثال',
      copyFailed: 'تعذّر النسخ تلقائياً.',
      emptyInputError: 'أضف لقطة شاشة أو الصق رسالة أولاً.',
      genericError: 'تعذّر توليد الاقتراحات.',
    },
    samples: {
      reply: {
        text: 'الطرف الثاني: من جدك تحب البيتزا بالأناناس؟؟ بديت أحكم عليك شوي',
        context: 'خله خفيف ولمّح لطلعة قهوة أو عشاء',
      },
      opener: {
        text: 'البروفايل: "أضبط قهوة بالمدينة عندي."',
        context: 'تعليق خفيف وفيه تحدي',
      },
    },
    rater: {
      heading: 'تقييم واقعي للشكل',
      subheading: 'تقييم صريح للوجه والقوام الظاهر — الإضاءة والكاميرا والخلفية لا تُحسب.',
      photoLabel: 'الصورة',
      remove: 'حذف',
      removeAria: 'حذف الصورة',
      photoAlt: 'صورة مرفوعة للتقييم',
      uploadTitle: 'ارفع أو الصق صورة',
      uploadHint: 'اضغط للاختيار أو اسحب أو Ctrl+V',
      modeLabel: 'التركيز',
      modeGroupAria: 'اختر نوع التقييم',
      modeOverall: 'الوجه والقوام',
      modeDating: 'الجاذبية بالواقع',
      noteLabel: 'ملاحظة اختيارية',
      notePlaceholder: 'مثال: رأي صريح بالقوام أو الشعر؟',
      ratingBtn: 'جاري التقييم...',
      rateBtn: 'قيّم الشخص',
      analyzingStatus: 'نراجع تناسق الوجه والملامح والبشرة والشعر والقوام الظاهر...',
      overallLabel: 'التقييم الحالي',
      potentialLabel: 'الإمكانية الواقعية',
      outOfTen: '/ 10',
      verdictLabel: 'الخلاصة',
      categoriesTitle: 'التفاصيل',
      categories: { harmony: 'التناسق والهيكل', features: 'العيون والأنف والشفاه', skinAndHair: 'البشرة والشعر', body: 'الجسم والقوام', appeal: 'الحضور والجاذبية' },
      bodyNotVisible: 'غير ظاهر في الصورة',
      strengthsTitle: 'أقوى المزايا',
      drawbacksTitle: 'ما يقلل التقييم',
      upgradesTitle: 'أفضل التحسينات',
      rateAgainBtn: 'أعد التقييم',
      emptyTitle: 'صراحة تامة بدون مجاملة',
      emptyBody: 'أضف صورة على اليمين. الإضاءة والكاميرا والخلفية لا تُحسب: المتوسط 5–5.9، أفضل 10% عند 7، أفضل 5% عند 8، و9–10 لعارضي الأزياء فقط.',
      scaleNote: 'المقياس: 5.0 = متوسط · 7+ = أفضل 10% · 8+ = أفضل 5% · 9+ = موديل',
      noImageError: 'ارفع صورة واضحة أولاً.',
      genericError: 'تعذّر تقييم الصورة.',
      refusalTitle: 'تعذّر التقييم',
    },
    coach: {
      heading: 'المدرب الذكي',
      subheading: 'نصائح صريحة وسريعة للتوقيت والخطوة الجاية والرسائل المحيّرة.',
      clearChat: 'مسح',
      starterPrompt: 'ابدأ بسؤال تحت أو اشرح موقفك.',
      starters: [
        'ما ردّوا من 48 ساعة. أرسل مرة ثانية ولا أنتظر؟',
        'كيف أعزم على قهوة بعفوية بعد 3 أيام سوالف؟',
        'ردودهم لطيفة بس قصيرة. كيف أحرك الجو؟',
      ],
      thinking: 'نجهّز الخطة...',
      inputLabel: 'اسأل المدرب',
      placeholder: 'اشرح الموقف هنا...',
      send: 'إرسال',
      genericError: 'تعذّر الحصول على رد من المدرب.',
    },
    history: {
      heading: 'السجل المحفوظ',
      subheading: 'محفوظ محلياً في متصفحك فقط.',
      clearAll: 'مسح الكل',
      emptyTitle: 'ما فيه ردود محفوظة بعد',
      emptyBody: 'كل الردود والبدايات تنحفظ هنا تلقائياً.',
      goToReply: 'العودة للردود',
      open: 'فتح',
      copy: 'نسخ',
      copied: 'تم النسخ',
      screenshotUpload: 'لقطة شاشة',
      modeReply: 'رد',
      modeOpener: 'بداية',
      justNow: 'الآن',
      minutesAgo: (n) => `قبل ${n}د`,
      hoursAgo: (n) => `قبل ${n}س`,
      daysAgo: (n) => `قبل ${n}ي`,
    },
    footer: {
      brand: 'Plug AI · مساعدك الشخصي',
      privacy: 'المسودات والسجل تبقى في متصفحك',
    },
    pwa: {
      bannerTitle: 'ثبّت Plug AI على جهازك',
      bannerBody: 'شاشة كاملة ومشاركة سريعة للقطات الشاشة من أندرويد.',
      install: 'تثبيت',
      dismiss: 'إغلاق',
      installApp: 'تثبيت التطبيق',
      guideTitle: 'تثبيت Plug AI',
      guideBody: 'أضف التطبيق للشاشة الرئيسية.',
      closeGuide: 'إغلاق',
      iosSteps: ['اضغط مشاركة في Safari.', 'اختر إضافة إلى الشاشة الرئيسية.', 'اضغط إضافة.'],
      androidSteps: [
        'افتح Plug AI عبر HTTPS في Chrome.',
        'اضغط (⋮) واختر تثبيت التطبيق.',
        'شارك لقطات الشاشة مباشرة إلى Plug AI.',
      ],
      lanNote: 'للاستضافة المحلية فعّل HTTPS عبر Tailscale Serve أو Caddy أو Cloudflare Tunnel.',
      done: 'تم',
      offline: 'أنت غير متصل. السجل المحفوظ ما زال متاحاً.',
    },
  },
};
