/**
 * Every piece of interface text on the public site, in English and Norwegian (bokmål).
 * `en` defines the shape; `nb` must match it, so a missing translation is a type error.
 */

const en = {
  titles: {
    home: 'Homepage | Sarah Norton',
    work: 'Work | Sarah Norton',
    about: 'About | Sarah Norton',
    contact: 'Contact | Sarah Norton',
    design: 'Design & UX | Sarah Norton',
    photography: 'Photography | Sarah Norton',
    programming: 'Programming | Sarah Norton',
    notFound: 'Page not found | Sarah Norton',
  },

  nav: {
    home: 'HOMEPAGE',
    work: 'WORK',
    workOverview: 'Overview',
    about: 'ABOUT',
    contact: 'CONTACT',
    mainNavigation: 'Main navigation',
    openMenu: 'Open navigation menu',
    closeMenu: 'Close navigation menu',
    toggleDarkMode: 'Toggle dark mode',
    chooseLanguage: 'Choose language',
    comingSoon: 'Still working on it',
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

  workPage: {
    eyebrow: 'Portfolio',
    title: 'Work',
    lead: 'Code, photographs and design. Pick a place to start.',
    programming: 'School projects, side projects and work in progress.',
    photography: 'Landscapes, people and the small moments in between.',
    design: 'Graphic design and interface work.',
    open: 'Open',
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
    demo: 'Demo',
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
    addons: 'Add-ons',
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
    work: 'Arbeid | Sarah Norton',
    about: 'Om meg | Sarah Norton',
    contact: 'Kontakt | Sarah Norton',
    design: 'Design og UX | Sarah Norton',
    photography: 'Fotografi | Sarah Norton',
    programming: 'Programmering | Sarah Norton',
    notFound: 'Fant ikke siden | Sarah Norton',
  },

  nav: {
    home: 'HJEM',
    work: 'ARBEID',
    workOverview: 'Oversikt',
    about: 'OM MEG',
    contact: 'KONTAKT',
    mainNavigation: 'Hovedmeny',
    openMenu: 'Åpne menyen',
    closeMenu: 'Lukk menyen',
    toggleDarkMode: 'Slå mørk modus av eller på',
    chooseLanguage: 'Velg språk',
    comingSoon: 'Jobber fortsatt med den',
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

  workPage: {
    eyebrow: 'Portefølje',
    title: 'Arbeid',
    lead: 'Kode, fotografier og design. Velg hvor du vil begynne.',
    programming: 'Skoleprosjekter, sideprosjekter og ting jeg jobber med nå.',
    photography: 'Landskap, mennesker og de små øyeblikkene innimellom.',
    design: 'Grafisk design og grensesnitt.',
    open: 'Åpne',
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
    demo: 'Demo',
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
    noPassword: 'Har du ikke passord? Send meg en melding, så får du tilgang!',
    empty: 'Prislisten oppdateres. Ta kontakt, så sender jeg deg et pristilbud.',
    interested: 'Interessert?',
    noCheckout:
      'Det er ingen kasse på denne siden. Send meg en melding om hva du ønsker, så kommer jeg tilbake til deg med detaljer og betaling.',
    lock: 'Lås siden på denne enheten',
    priceOnRequest: 'Pris på forespørsel',
    weddings: 'Bryllup',
    addons: 'Tillegg',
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

/** The site's languages, in menu order, with the code and name shown in the language picker. */
export const LANGUAGES = [
  { id: 'en', code: 'EN', name: 'English' },
  { id: 'nb', code: 'NO', name: 'Norsk' },
] as const;

export type Language = (typeof LANGUAGES)[number]['id'];

export const dictionaries: Record<Language, Dictionary> = { en, nb };

/** Shown in the language picker as not yet available. */
export const UPCOMING_LANGUAGES = [{ id: 'ja', name: '日本語' }] as const;
