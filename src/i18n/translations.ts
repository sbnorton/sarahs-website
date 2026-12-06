/**
 * Every piece of interface text on the public site, in English, Norwegian (bokmål) and Japanese.
 * `en` defines the shape; the others must match it, so a missing translation is a type error.
 */

const en = {
  titles: {
    home: 'Homepage | Sarah Norton',
    about: 'About | Sarah Norton',
    contact: 'Contact | Sarah Norton',
    design: 'Design & UX | Sarah Norton',
    photography: 'Photography | Sarah Norton',
    programming: 'Programming | Sarah Norton',
    shop: 'Prices | Sarah Norton',
    notFound: 'Page not found | Sarah Norton',
  },

  nav: {
    home: 'HOMEPAGE',
    programming: 'PROGRAMMING',
    photography: 'PHOTOGRAPHY',
    design: 'DESIGN',
    about: 'ABOUT',
    contact: 'CONTACT',
    mainNavigation: 'Main navigation',
    openMenu: 'Open navigation menu',
    closeMenu: 'Close navigation menu',
    toggleDarkMode: 'Toggle dark mode',
    chooseLanguage: 'Choose language',
  },

  footer: {
    tagline: 'Some Sarah-production.',
    rights: '© All rights reserved. 2026',
  },

  homepage: {
    pageSections: 'Page sections',
    goTo: (section: string) => `Go to ${section}`,
    sections: {
      welcome: 'Welcome',
      programming: 'Programming',
      photography: 'Photography',
      design: 'Design & UX',
    },
    heroTitle: 'WELCOME TO MY PORTFOLIO',
    heroImageAlt: 'Aerial view of kayaks',
    programmingEyebrow: '01 - Programming',
    programmingCopy:
      'As a computer science student at NTNU, I have worked on a lot of interesting projects. Here are some of them:',
    moreProgramming: 'More programming projects',
    photographyEyebrow: '02 - Photography',
    photographyCopy:
      'Even though I am usually placed in front of the computer, I also enjoy taking photos. It can be everything from landscape, weddings, portraits or travel photography! Contact me if you are ever in need of a photographer with dad jokes. Take a look at some of my work here:',
    visitGallery: 'Visit the gallery',
    designEyebrow: '03 - Design & UX',
    designCopy: 'TODO!!',
    designPreviews: 'Design project previews',
    moreDesign: 'Click-here-to-see-more-random-design-projects-button:))',
    returnToTop: 'Return to the top',
  },

  about: {
    eyebrow: 'About me',
    subtitle: 'Developer and photographer, based in Norway.',
    hello: 'Hi!',
    name: "I'm Sarah! ",
    intro: 'Here is a little more about me, the person behind this website:).',
    bio1: "I'm currently in my final year of a Master's Degree in Computer Science at NTNU. In high school, I majored in Media and Communication, and I like being creative, through everything from programming to photography.",
    bio2: 'My projects range from mobile development and visual computing to brand, interface, and photographic work.',
    bio3: 'Feel free to reach out if you have any questions!',
    notRelated: 'And no: I am not related to Graham Norton.',
    findMe: 'Find me on',
  },

  contactPage: {
    eyebrow: 'Contact',
    title: "Let's make something memorable.",
    lead: 'Have a project or question? Send me a message.',
  },

  designPage: {
    eyebrow: 'Visual Work',
    title: 'Design & UX',
    lead: 'coming soon ... placeholders in the meantime!',
    footnote: 'More work available on request.',
  },

  photographyPage: {
    eyebrow: 'Selected work',
    title: 'Photography',
    subtitle: 'Landscapes, people, and the small moments that make a place unforgettable.',
  },

  programmingPage: {
    eyebrow: 'Programming',
    title: 'Projects',
    lead: 'School projects, side projects, and current work in progress. Mostly built during school hours, some late nights and weekends.',
    skills: 'Skills & Stacks',
    skillGroups: {
      frontend: 'Frontend',
      backend: 'Backend & Databases',
      devops: 'DevOps & Cloud',
      design: 'Design & UI',
    },
  },

  shopPage: {
    eyebrow: 'For clients',
    title: 'Prices & services',
    lead: 'Photo shoots, prints and other creative work. All prices are in Norwegian kroner (NOK).',
  },

  notFound: {
    title: 'Whoops, nothing to see here.',
    home: 'Return home',
  },

  projects: {
    filterLabel: 'Filter projects by technology',
    all: 'All',
    labels: {
      university: 'University',
      archived: 'Archived',
      active: 'Active',
      inDevelopment: 'In development',
      personal: 'Personal',
      si: 'Summer Internship',
    },
    close: 'Close project details',
    screenshot: (title: string, number: number) => `${title} screenshot ${number}`,
    media: (title: string) => `${title} media`,
    demoVideo: (title: string) => `${title} demo video`,
    previous: 'Previous media',
    next: 'Next media',
    noMedia: 'No media available',
    description: 'Description',
    details: 'Details',
    technologies: 'Technologies',
    repository: 'Repository',
    viewOnGitHub: 'View on GitHub ↗',
  },

  gallery: {
    subject: 'Subject',
    tags: {
      All: 'All',
      Landscape: 'Landscape',
      City: 'City',
      Animals: 'Animals',
      Events: 'Events',
      Portraits: 'Portraits',
    },
    loading: 'Loading photos…',
    noColorMatches: 'Too bad, there are no photos with these colors.',
    noCategoryMatches: 'Too bad, there are no photos in this category yet.',
    tryCategory: 'Try another category.',
    tryGradient: 'Try moving the start or end color, or swap them around.',
    tryAll: (tag: string) => `Try removing a color, or choose "All" instead of ${tag}.`,
    tryColor: 'Try removing a color or picking a different one.',
    view: (alt: string) => `View ${alt}`,
    closeViewer: 'Close image viewer',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
  },

  color: {
    modes: {
      natural: { label: 'Any color', description: 'Keep the gallery in its original order.' },
      spectrum: { label: 'Spectrum', description: 'Every photograph as one color story.' },
      match: { label: 'Match colors', description: 'Photographs with the colors you choose.' },
      gradient: { label: 'Gradient', description: 'From one color to another.' },
    },
    label: 'Color',
    beta: 'Beta',
    betaTitle: 'Color sorting is still being worked on, so results may not be perfect yet.',
    betaNote: 'Color sorting is still being worked on, so some results may surprise you.',
    options: 'Color options',
    spectrumHint:
      'The whole collection moves from warm tones through cool tones, ending with greys and night skies.',
    yourColors: 'Your colors',
    count: (count: number, max: number) => `${count} of ${max}`,
    remove: (name: string) => `Remove ${name}`,
    add: (name: string) => `Add ${name}`,
    pickAny: 'Pick any color',
    addColor: 'Add a color',
    matchHintEmpty: 'Click + to pick any color, or choose one of the colors from the photographs.',
    matchHint: 'Photographs with all of your colors come first.',
    clearAll: 'Clear all',
    fromPhotos: 'From the photographs',
    start: 'Start',
    end: 'End',
    startColor: (name: string) => `Gradient start color: ${name}`,
    endColor: (name: string) => `Gradient end color: ${name}`,
    gradientHint: (from: string, to: string) =>
      `${from} to ${to.toLowerCase()}. The photos follow as you change the colors.`,
    swap: 'Swap',
  },

  contactForm: {
    trigger: 'Get in touch',
    title: 'Get in touch',
    close: 'Close contact form',
    intro: 'Tell me a little about your project or question.',
    name: 'Name',
    email: 'Email',
    message: 'Message',
    send: 'Send message',
    sending: 'Sending…',
    required: 'Please complete all required fields.',
    invalidEmail: 'Please enter a valid email address.',
    tooLong: (max: number) => `Your message must be ${max} characters or fewer.`,
    notConfigured: 'The contact form is not configured yet.',
    spamLoadFailed: 'Spam protection could not load. Please try again later.',
    spamCheck: 'Please complete the spam protection check.',
    failed: 'Your message could not be sent.',
    failedRetry: 'Your message could not be sent. Please try again.',
    sent: 'Thanks! Your message has been sent.',
  },

  shop: {
    loading: 'Loading…',
    loadFailed: 'The shop could not be loaded right now.',
    tooManyAttempts: 'Too many attempts. Please wait a minute and try again.',
    wrongPassword: 'That password is not right.',
    somethingWentWrong: 'Something went wrong. Please try again.',
    gateIntro: 'This page is for clients. If I have given you a password, enter it below.',
    password: 'Password',
    checking: 'Checking…',
    open: 'Open',
    noPassword: 'No password? Ask me for one.',
    empty: 'The price list is being updated. Get in touch and I will send you a quote.',
    interested: 'Interested?',
    noCheckout:
      'There is no checkout on this site. Send me a message about what you would like, and I will get back to you with details and payment.',
    lock: 'Lock this page on this device',
    priceOnRequest: 'Price on request',
    weddings: 'Weddings',
    sections: {
      shoots: { title: 'Shoots & packages', intro: 'Portraits, events and other photo sessions.' },
      prints: {
        title: 'Prints',
        intro: 'Prints of photos from my gallery. Tell me which photo you would like.',
      },
      other: {
        title: 'Anything else you need?',
        intro: 'Graphic work, drone shots and other projects. Tell me what you have in mind.',
      },
    },
  },
};

export type Dictionary = typeof en;

const nb: Dictionary = {
  titles: {
    home: 'Hjem | Sarah Norton',
    about: 'Om meg | Sarah Norton',
    contact: 'Kontakt | Sarah Norton',
    design: 'Design og UX | Sarah Norton',
    photography: 'Fotografi | Sarah Norton',
    programming: 'Programmering | Sarah Norton',
    shop: 'Priser | Sarah Norton',
    notFound: 'Fant ikke siden | Sarah Norton',
  },

  nav: {
    home: 'HJEM',
    programming: 'PROGRAMMERING',
    photography: 'FOTOGRAFI',
    design: 'DESIGN',
    about: 'OM MEG',
    contact: 'KONTAKT',
    mainNavigation: 'Hovedmeny',
    openMenu: 'Åpne menyen',
    closeMenu: 'Lukk menyen',
    toggleDarkMode: 'Slå mørk modus av eller på',
    chooseLanguage: 'Velg språk',
  },

  footer: {
    tagline: 'En Sarah-produksjon.',
    rights: '© Alle rettigheter forbeholdt. 2026',
  },

  homepage: {
    pageSections: 'Seksjoner på siden',
    goTo: (section) => `Gå til ${section}`,
    sections: {
      welcome: 'Velkommen',
      programming: 'Programmering',
      photography: 'Fotografi',
      design: 'Design og UX',
    },
    heroTitle: 'VELKOMMEN TIL MIN PORTFOLIO',
    heroImageAlt: 'Kajakker sett ovenfra',
    programmingEyebrow: '01 - Programmering',
    programmingCopy:
      'Som datatek student ved NTNU har jeg jobbet med mange spennende prosjekter. Her er noen av dem:',
    moreProgramming: 'Flere programmeringsprosjekter',
    photographyEyebrow: '02 - Fotografi',
    photographyCopy:
      'Selv om jeg som regel sitter foran datamaskinen, liker jeg også å ta bilder. Det kan være alt fra landskap, bryllup og portretter til reisefoto! Ta kontakt hvis du noen gang trenger en fotograf med pappavitser. Du kan se noen av bildene jeg har tatt her:',
    visitGallery: 'Se galleriet',
    designEyebrow: '03 - Design og UX',
    designCopy: 'TODO!!',
    designPreviews: 'Forhåndsvisning av designprosjekter',
    moreDesign: 'Klikk-her-for-å-se-flere-tilfeldige-designprosjekter-knapp:))',
    returnToTop: 'Tilbake til toppen',
  },

  about: {
    eyebrow: 'Om meg',
    subtitle: 'Utvikler og fotograf, bosatt i Norge.',
    hello: 'Hei!',
    name: 'Jeg er Sarah! ',
    intro: 'Her er litt mer om meg, personen bak denne nettsiden:).',
    bio1: 'Jeg går siste året på masterstudiet i datateknologi ved NTNU. På videregående gikk jeg medier og kommunikasjon, og jeg liker å være kreativ gjennom alt fra programmering til fotografering.',
    bio2: 'Prosjektene mine spenner fra mobilutvikling og visuell databehandling til merkevare-, grensesnitt- og fotoarbeid.',
    bio3: 'Ta gjerne kontakt hvis du har spørsmål!',
    notRelated: 'Og nei: Jeg er ikke i slekt med Graham Norton.',
    findMe: 'Finn meg på',
  },

  contactPage: {
    eyebrow: 'Kontakt',
    title: 'La oss lage noe minneverdig.',
    lead: 'Har du et prosjekt eller et spørsmål? Send meg en melding.',
  },

  designPage: {
    eyebrow: 'Visuelt arbeid',
    title: 'Design og UX',
    lead: 'kommer snart ... plassholdere i mellomtiden!',
    footnote: 'Mer arbeid er tilgjengelig ved forespørsel.',
  },

  photographyPage: {
    eyebrow: 'Utvalgte arbeider',
    title: 'Fotografi',
    subtitle: 'Landskap, mennesker og de små øyeblikkene som gjør et sted uforglemmelig.',
  },

  programmingPage: {
    eyebrow: 'Programmering',
    title: 'Prosjekter',
    lead: 'Skoleprosjekter, sideprosjekter og ting jeg jobber med nå. Stort sett laget i skoletiden, men også noen sene kvelder og helger.',
    skills: 'Ferdigheter og teknologier',
    skillGroups: {
      frontend: 'Frontend',
      backend: 'Backend og databaser',
      devops: 'DevOps og sky',
      design: 'Design og UI',
    },
  },

  shopPage: {
    eyebrow: 'For kunder',
    title: 'Priser og tjenester',
    lead: 'Fotografering, trykk og annet kreativt arbeid. Alle priser er i norske kroner (NOK).',
  },

  notFound: {
    title: 'Oisann, her er det ingenting å se.',
    home: 'Tilbake til forsiden',
  },

  projects: {
    filterLabel: 'Filtrer prosjekter etter teknologi',
    all: 'Alle',
    labels: {
      university: 'Universitet',
      archived: 'Arkivert',
      active: 'Aktiv',
      inDevelopment: 'Under utvikling',
      personal: 'Personlig',
      si: 'Sommerjobb',
    },
    close: 'Lukk prosjektdetaljer',
    screenshot: (title, number) => `${title}, skjermbilde ${number}`,
    media: (title) => `Media fra ${title}`,
    demoVideo: (title) => `Demovideo av ${title}`,
    previous: 'Forrige',
    next: 'Neste',
    noMedia: 'Ingen media tilgjengelig',
    description: 'Beskrivelse',
    details: 'Detaljer',
    technologies: 'Teknologier',
    repository: 'Kode',
    viewOnGitHub: 'Se på GitHub ↗',
  },

  gallery: {
    subject: 'Motiv',
    tags: {
      All: 'Alle',
      Landscape: 'Landskap',
      City: 'By',
      Animals: 'Dyr',
      Events: 'Arrangementer',
      Portraits: 'Portretter',
    },
    loading: 'Laster bilder …',
    noColorMatches: 'Synd, det finnes ingen bilder med disse fargene.',
    noCategoryMatches: 'Synd, det finnes ingen bilder i denne kategorien ennå.',
    tryCategory: 'Prøv en annen kategori.',
    tryGradient: 'Prøv å flytte start- eller sluttfargen, eller bytt dem om.',
    tryAll: (tag) => `Prøv å fjerne en farge, eller velg «Alle» i stedet for ${tag}.`,
    tryColor: 'Prøv å fjerne en farge eller velge en annen.',
    view: (alt) => `Vis ${alt}`,
    closeViewer: 'Lukk bildevisningen',
    zoomIn: 'Zoom inn',
    zoomOut: 'Zoom ut',
  },

  color: {
    modes: {
      natural: { label: 'Alle farger', description: 'Behold galleriet i opprinnelig rekkefølge.' },
      spectrum: { label: 'Spekter', description: 'Alle bildene som én fargefortelling.' },
      match: { label: 'Velg farger', description: 'Bilder med fargene du velger.' },
      gradient: { label: 'Fargeovergang', description: 'Fra én farge til en annen.' },
    },
    label: 'Farge',
    beta: 'Beta',
    betaTitle:
      'Fargesorteringen er fortsatt under arbeid, så resultatene er kanskje ikke perfekte ennå.',
    betaNote: 'Fargesorteringen er fortsatt under arbeid, så noen resultater kan overraske deg.',
    options: 'Fargevalg',
    spectrumHint:
      'Hele samlingen går fra varme toner via kalde toner, og ender med gråtoner og nattehimmel.',
    yourColors: 'Dine farger',
    count: (count, max) => `${count} av ${max}`,
    remove: (name) => `Fjern ${name.toLowerCase()}`,
    add: (name) => `Legg til ${name.toLowerCase()}`,
    pickAny: 'Velg hvilken som helst farge',
    addColor: 'Legg til en farge',
    matchHintEmpty: 'Klikk på + for å velge en farge, eller velg en av fargene fra bildene.',
    matchHint: 'Bilder med alle fargene dine vises først.',
    clearAll: 'Fjern alle',
    fromPhotos: 'Fra bildene',
    start: 'Start',
    end: 'Slutt',
    startColor: (name) => `Startfarge: ${name.toLowerCase()}`,
    endColor: (name) => `Sluttfarge: ${name.toLowerCase()}`,
    gradientHint: (from, to) =>
      `${from} til ${to.toLowerCase()}. Bildene følger med når du endrer fargene.`,
    swap: 'Bytt om',
  },

  contactForm: {
    trigger: 'Ta kontakt',
    title: 'Ta kontakt',
    close: 'Lukk kontaktskjemaet',
    intro: 'Fortell meg litt om prosjektet eller spørsmålet ditt.',
    name: 'Navn',
    email: 'E-post',
    message: 'Melding',
    send: 'Send melding',
    sending: 'Sender …',
    required: 'Fyll ut alle de obligatoriske feltene.',
    invalidEmail: 'Skriv inn en gyldig e-postadresse.',
    tooLong: (max) => `Meldingen kan ikke være lengre enn ${max} tegn.`,
    notConfigured: 'Kontaktskjemaet er ikke satt opp ennå.',
    spamLoadFailed: 'Spambeskyttelsen kunne ikke lastes. Prøv igjen senere.',
    spamCheck: 'Fullfør spamsjekken.',
    failed: 'Meldingen kunne ikke sendes.',
    failedRetry: 'Meldingen kunne ikke sendes. Prøv igjen.',
    sent: 'Takk! Meldingen din er sendt.',
  },

  shop: {
    loading: 'Laster …',
    loadFailed: 'Prislisten kunne ikke lastes akkurat nå.',
    tooManyAttempts: 'For mange forsøk. Vent et minutt og prøv igjen.',
    wrongPassword: 'Passordet stemmer ikke.',
    somethingWentWrong: 'Noe gikk galt. Prøv igjen.',
    gateIntro:
      'Denne siden er for kunder. Hvis du har fått et passord av meg, skriv det inn nedenfor.',
    password: 'Passord',
    checking: 'Sjekker …',
    open: 'Åpne',
    noPassword: 'Har du ikke passord? Spør meg om et.',
    empty: 'Prislisten oppdateres. Ta kontakt, så sender jeg deg et pristilbud.',
    interested: 'Interessert?',
    noCheckout:
      'Det er ingen kasse på denne siden. Send meg en melding om hva du ønsker, så kommer jeg tilbake til deg med detaljer og betaling.',
    lock: 'Lås siden på denne enheten',
    priceOnRequest: 'Pris på forespørsel',
    weddings: 'Bryllup',
    sections: {
      shoots: {
        title: 'Fotografering og pakker',
        intro: 'Portretter, arrangementer og andre fotooppdrag.',
      },
      prints: {
        title: 'Trykk',
        intro: 'Trykk av bilder fra galleriet mitt. Si fra hvilket bilde du ønsker.',
      },
      other: {
        title: 'Trenger du noe annet?',
        intro: 'Grafisk arbeid, dronebilder og andre prosjekter. Fortell meg hva du ser for deg.',
      },
    },
  },
};

const ja: Dictionary = {
  titles: {
    home: 'ホーム | Sarah Norton',
    about: 'プロフィール | Sarah Norton',
    contact: 'お問い合わせ | Sarah Norton',
    design: 'デザイン & UX | Sarah Norton',
    photography: '写真 | Sarah Norton',
    programming: 'プログラミング | Sarah Norton',
    shop: '料金 | Sarah Norton',
    notFound: 'ページが見つかりません | Sarah Norton',
  },

  nav: {
    home: 'ホーム',
    programming: 'プログラミング',
    photography: '写真',
    design: 'デザイン',
    about: 'プロフィール',
    contact: 'お問い合わせ',
    mainNavigation: 'メインナビゲーション',
    openMenu: 'メニューを開く',
    closeMenu: 'メニューを閉じる',
    toggleDarkMode: 'ダークモードの切り替え',
    chooseLanguage: '言語を選択',
  },

  footer: {
    tagline: 'Sarah プロダクション。',
    rights: '© 無断転載を禁じます。2026',
  },

  homepage: {
    pageSections: 'ページのセクション',
    goTo: (section) => `${section}へ移動`,
    sections: {
      welcome: 'ようこそ',
      programming: 'プログラミング',
      photography: '写真',
      design: 'デザイン & UX',
    },
    heroTitle: 'ポートフォリオへようこそ',
    heroImageAlt: '上空から見たカヤック',
    programmingEyebrow: '01 - プログラミング',
    programmingCopy:
      'NTNU で情報科学を学ぶ学生として、たくさんの面白いプロジェクトに取り組んできました。その一部をご紹介します：',
    moreProgramming: 'その他のプログラミングプロジェクト',
    photographyEyebrow: '02 - 写真',
    photographyCopy:
      'ふだんはパソコンの前にいることが多いですが、写真を撮るのも大好きです。風景、結婚式、ポートレート、旅行写真など、なんでも撮ります！親父ギャグ好きのカメラマンが必要なときは、ぜひご連絡ください。作品の一部はこちらからご覧いただけます：',
    visitGallery: 'ギャラリーを見る',
    designEyebrow: '03 - デザイン & UX',
    designCopy: 'TODO!!',
    designPreviews: 'デザインプロジェクトのプレビュー',
    moreDesign: 'ほかの-いろいろな-デザインプロジェクトを-見るには-ここを-クリック-ボタン:))',
    returnToTop: 'トップに戻る',
  },

  about: {
    eyebrow: 'プロフィール',
    subtitle: 'ノルウェーを拠点とする開発者・写真家。',
    hello: 'こんにちは！',
    name: 'Sarah です！ ',
    intro: 'このウェブサイトをつくった私について、もう少しご紹介します:)。',
    bio1: '現在、NTNU（ノルウェー科学技術大学）で情報科学の修士課程の最終学年に在籍しています。高校ではメディアとコミュニケーションを専攻しました。プログラミングから写真まで、何かを創ることが大好きです。',
    bio2: 'モバイル開発やビジュアルコンピューティングから、ブランディング、インターフェース、写真まで、幅広いプロジェクトに取り組んでいます。',
    bio3: 'ご質問があれば、お気軽にご連絡ください！',
    notRelated: 'ちなみに、グレアム・ノートンとは親戚ではありません。',
    findMe: 'こちらにもいます',
  },

  contactPage: {
    eyebrow: 'お問い合わせ',
    title: '心に残るものを、一緒につくりましょう。',
    lead: 'プロジェクトのご相談やご質問はありますか？お気軽にメッセージをお送りください。',
  },

  designPage: {
    eyebrow: 'ビジュアルワーク',
    title: 'デザイン & UX',
    lead: '近日公開 … それまでは仮の内容です！',
    footnote: 'その他の作品はご要望に応じてお見せします。',
  },

  photographyPage: {
    eyebrow: '作品セレクション',
    title: '写真',
    subtitle: '風景、人々、そしてその場所を忘れられないものにする小さな瞬間。',
  },

  programmingPage: {
    eyebrow: 'プログラミング',
    title: 'プロジェクト',
    lead: '学校の課題、個人プロジェクト、そして現在進行中のもの。ほとんどは授業の時間に、ときには夜更かしや週末に作りました。',
    skills: 'スキル & 技術スタック',
    skillGroups: {
      frontend: 'フロントエンド',
      backend: 'バックエンド & データベース',
      devops: 'DevOps & クラウド',
      design: 'デザイン & UI',
    },
  },

  shopPage: {
    eyebrow: 'お客様向け',
    title: '料金とサービス',
    lead: '写真撮影、プリント、その他のクリエイティブな仕事。料金はすべてノルウェー・クローネ（NOK）です。',
  },

  notFound: {
    title: 'おっと、ここには何もありません。',
    home: 'ホームに戻る',
  },

  projects: {
    filterLabel: '技術でプロジェクトを絞り込む',
    all: 'すべて',
    labels: {
      university: '大学',
      archived: 'アーカイブ',
      active: 'アクティブ',
      inDevelopment: '開発中',
      personal: '個人',
      si: 'サマーインターン',
    },
    close: 'プロジェクトの詳細を閉じる',
    screenshot: (title, number) => `${title} のスクリーンショット ${number}`,
    media: (title) => `${title} のメディア`,
    demoVideo: (title) => `${title} のデモ動画`,
    previous: '前へ',
    next: '次へ',
    noMedia: 'メディアはありません',
    description: '概要',
    details: '詳細',
    technologies: '使用技術',
    repository: 'リポジトリ',
    viewOnGitHub: 'GitHub で見る ↗',
  },

  gallery: {
    subject: '被写体',
    tags: {
      All: 'すべて',
      Landscape: '風景',
      City: '街',
      Animals: '動物',
      Events: 'イベント',
      Portraits: 'ポートレート',
    },
    loading: '写真を読み込み中…',
    noColorMatches: '残念ながら、この色の写真はありません。',
    noCategoryMatches: '残念ながら、このカテゴリーの写真はまだありません。',
    tryCategory: '別のカテゴリーを試してみてください。',
    tryGradient: '開始色や終了色を動かすか、入れ替えてみてください。',
    tryAll: (tag) => `色を減らすか、「${tag}」の代わりに「すべて」を選んでみてください。`,
    tryColor: '色を減らすか、別の色を選んでみてください。',
    view: (alt) => `${alt} を表示`,
    closeViewer: '画像ビューアを閉じる',
    zoomIn: '拡大',
    zoomOut: '縮小',
  },

  color: {
    modes: {
      natural: { label: 'すべての色', description: '元の並び順のまま表示します。' },
      spectrum: { label: 'スペクトル', description: 'すべての写真をひとつの色の物語として。' },
      match: { label: '色で探す', description: '選んだ色を含む写真。' },
      gradient: { label: 'グラデーション', description: 'ある色から別の色へ。' },
    },
    label: '色',
    beta: 'ベータ',
    betaTitle: '色による並べ替えはまだ開発中のため、結果が完璧でない場合があります。',
    betaNote: '色による並べ替えはまだ開発中のため、意外な結果になることもあります。',
    options: '色のオプション',
    spectrumHint: 'コレクション全体が暖色から寒色へと移り変わり、最後はグレーや夜空で終わります。',
    yourColors: '選んだ色',
    count: (count, max) => `${count} / ${max}`,
    remove: (name) => `${name}を削除`,
    add: (name) => `${name}を追加`,
    pickAny: '好きな色を選ぶ',
    addColor: '色を追加',
    matchHintEmpty: '＋ をクリックして好きな色を選ぶか、写真の色から選んでください。',
    matchHint: '選んだ色をすべて含む写真が先に表示されます。',
    clearAll: 'すべてクリア',
    fromPhotos: '写真の色から',
    start: '開始',
    end: '終了',
    startColor: (name) => `グラデーションの開始色：${name}`,
    endColor: (name) => `グラデーションの終了色：${name}`,
    gradientHint: (from, to) => `${from}から${to}へ。色を変えると写真も並び替わります。`,
    swap: '入れ替え',
  },

  contactForm: {
    trigger: 'お問い合わせ',
    title: 'お問い合わせ',
    close: 'お問い合わせフォームを閉じる',
    intro: 'プロジェクトやご質問について、少し教えてください。',
    name: 'お名前',
    email: 'メールアドレス',
    message: 'メッセージ',
    send: '送信する',
    sending: '送信中…',
    required: '必須項目をすべて入力してください。',
    invalidEmail: '有効なメールアドレスを入力してください。',
    tooLong: (max) => `メッセージは${max}文字以内で入力してください。`,
    notConfigured: 'お問い合わせフォームはまだ設定されていません。',
    spamLoadFailed: 'スパム対策を読み込めませんでした。しばらくしてからもう一度お試しください。',
    spamCheck: 'スパム対策の確認を完了してください。',
    failed: 'メッセージを送信できませんでした。',
    failedRetry: 'メッセージを送信できませんでした。もう一度お試しください。',
    sent: 'ありがとうございます！メッセージを送信しました。',
  },

  shop: {
    loading: '読み込み中…',
    loadFailed: '現在、料金表を読み込めません。',
    tooManyAttempts: '試行回数が多すぎます。1分ほど待ってからもう一度お試しください。',
    wrongPassword: 'パスワードが正しくありません。',
    somethingWentWrong: '問題が発生しました。もう一度お試しください。',
    gateIntro: 'このページはお客様専用です。パスワードをお持ちの方は、下に入力してください。',
    password: 'パスワード',
    checking: '確認中…',
    open: '開く',
    noPassword: 'パスワードをお持ちでない方は、お問い合わせください。',
    empty: '料金表は現在更新中です。ご連絡いただければお見積もりをお送りします。',
    interested: 'ご興味がありますか？',
    noCheckout:
      'このサイトには決済機能はありません。ご希望の内容をメッセージでお送りいただければ、詳細とお支払い方法をご連絡します。',
    lock: 'このデバイスでこのページをロックする',
    priceOnRequest: '要見積もり',
    weddings: 'ウェディング',
    sections: {
      shoots: { title: '撮影 & パッケージ', intro: 'ポートレート、イベント、その他の撮影。' },
      prints: {
        title: 'プリント',
        intro: 'ギャラリーの写真をプリントします。ご希望の写真をお知らせください。',
      },
      other: {
        title: 'その他のご依頼',
        intro:
          'グラフィック制作、ドローン撮影、その他のプロジェクト。お考えの内容をお聞かせください。',
      },
    },
  },
};

/** The site's languages, in menu order, with the code and name shown in the language picker. */
export const LANGUAGES = [
  { id: 'en', code: 'EN', name: 'English' },
  { id: 'nb', code: 'NO', name: 'Norsk' },
  { id: 'ja', code: '日本語', name: '日本語' },
] as const;

export type Language = (typeof LANGUAGES)[number]['id'];

export const dictionaries: Record<Language, Dictionary> = { en, nb, ja };
