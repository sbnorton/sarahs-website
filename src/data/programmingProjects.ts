import type { Language } from '../i18n/translations';

export const assetPathPrefix = '/assets';

export const sections = [
  { id: 'welcome', label: 'Welcome' },
  { id: 'programming', label: 'Programming' },
  { id: 'photography', label: 'Photography' },
  { id: 'design', label: 'Design & UX' },
] as const;

export type SectionId = (typeof sections)[number]['id'];

export function scrollToSection(id: SectionId) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
}

/** The parts of a project that are written in a language. */
interface ProjectText {
  title: string;
  subtitle: string;
  description: string;
  details: string[];
}

export interface Project extends ProjectText {
  slug: string;
  tags: string[];
  labels: (keyof typeof projectLabelDefinitions)[];
  year: string | null;
  screenshots: string[] | null;
  videoUrl: string | null;
  github: string | null;
  /** The text in the other languages; the fields above are English. */
  translations: Record<Exclude<Language, 'en'>, ProjectText>;
}

/** The project with its text in the given language. */
export function localizeProject(project: Project, language: Language): Project {
  return language === 'en' ? project : { ...project, ...project.translations[language] };
}

export const projectLabelDefinitions = {
  university: {
    label: 'University',
    tone: 'universityBlue',
  },

  archived: {
    label: 'Archived',
    tone: 'muted',
  },

  active: {
    label: 'Active',
    tone: 'lime',
  },

  inDevelopment: {
    label: 'In development',
    tone: 'inDevelopment',
  },

  personal: {
    label: 'Personal',
    tone: 'coral',
  },

  si: {
    label: 'Summer Internship',
    tone: 'sky',
  },
} as const;

export const projects: Project[] = [
  {
    slug: 'personal-website',
    title: 'Personal website',
    subtitle: 'Photography and CS Portfolio',

    tags: ['React', 'Astro', 'Cloudflare'],
    labels: ['personal', 'active'],

    description:
      'You are currently looking at it 😄! A website for showcasing my portfolio; both for programming projects and photography work.',

    year: '2026',

    details: [
      'I wanted to try to design and develop a personal portfolio website.',
      'The purpose is to showcase photography, programming projects, and design work.',
      'Currently working on deployment and further improvements (e.g. storing images in AWS).',
    ],

    screenshots: ['/assets/images/thisWebsite.png'],
    videoUrl: null,
    github: null,

    translations: {
      nb: {
        title: 'Personlig nettside',
        subtitle: 'Portefølje for foto og informatikk',
        description:
          'Du ser på den akkurat nå 😄! En nettside som viser frem porteføljen min, både programmeringsprosjekter og fotografier.',
        details: [
          'Jeg ville prøve å designe og utvikle min egen porteføljenettside.',
          'Målet er å vise frem fotografier, programmeringsprosjekter og designarbeid.',
          'Jobber nå med publisering og videre forbedringer (f.eks. lagring av bilder i AWS).',
        ],
      },
      ja: {
        title: '個人ウェブサイト',
        subtitle: '写真と情報科学のポートフォリオ',
        description:
          'まさに今ご覧いただいているサイトです😄！プログラミングのプロジェクトと写真作品を紹介するポートフォリオサイトです。',
        details: [
          '自分のポートフォリオサイトを、デザインから開発まで手がけてみたいと思いました。',
          '写真、プログラミングのプロジェクト、デザイン作品を紹介することが目的です。',
          '現在、公開とさらなる改善（例：画像を AWS に保存する）に取り組んでいます。',
        ],
      },
    },
  },

  {
    slug: 'skatteetaten-summer-internship',
    title: 'Skatteetaten Summer Internship',
    subtitle: 'Fullstack Developer · Summer 2025',

    tags: ['React', 'Java', 'SQL'],
    labels: ['si'],

    description: 'Summer job as Fullstack Developer @ Skatteetaten, the summer of 2025.',

    year: '2025',

    details: [
      'Developed functionality for the debt collection portal.',
      'Worked with React and TypeScript in the frontend.',
      'Java and SQL in the backend.',
      'Collaborated with designers and other developers throughout the project.',
    ],

    screenshots: ['/assets/images/skatteetaten.png'],
    videoUrl: null,
    github: null,

    translations: {
      nb: {
        title: 'Sommerjobb i Skatteetaten',
        subtitle: 'Fullstackutvikler · Sommeren 2025',
        description: 'Sommerjobb som fullstackutvikler i Skatteetaten sommeren 2025.',
        details: [
          'Utviklet funksjonalitet for innkrevingsportalen.',
          'Jobbet med React og TypeScript i frontend.',
          'Java og SQL i backend.',
          'Samarbeidet med designere og andre utviklere gjennom hele prosjektet.',
        ],
      },
      ja: {
        title: 'ノルウェー税務局 サマーインターン',
        subtitle: 'フルスタック開発者 · 2025年夏',
        description:
          '2025年の夏、ノルウェー税務局（Skatteetaten）でフルスタック開発者として働きました。',
        details: [
          '債権回収ポータルの機能を開発しました。',
          'フロントエンドでは React と TypeScript を使用しました。',
          'バックエンドでは Java と SQL を使用しました。',
          'プロジェクトを通じて、デザイナーやほかの開発者と協力しました。',
        ],
      },
    },
  },

  {
    slug: 'icebreaker',
    title: 'Icebreaker | TDT4140',
    subtitle: 'Software Engineering · University Project',

    tags: ['React', 'Tailwind', 'Java'],
    labels: ['university', 'archived'],

    description: 'A collaborative team project, from the course TDT4140 Software Engineering.',

    year: '2024',

    details: [
      'Developed as part of the TDT4140 Software Engineering course.',
      'Worked collaboratively as part of a student development team.',
      'Built a web-based application using React and Tailwind.',
      'Implemented backend functionality using Java.',
    ],

    screenshots: null,
    videoUrl: null,
    github: null,

    translations: {
      nb: {
        title: 'Icebreaker | TDT4140',
        subtitle: 'Programvareutvikling · Universitetsprosjekt',
        description: 'Et teamprosjekt i emnet TDT4140 Programvareutvikling.',
        details: [
          'Utviklet som en del av emnet TDT4140 Programvareutvikling.',
          'Samarbeidet i et utviklingsteam av studenter.',
          'Laget en nettapplikasjon med React og Tailwind.',
          'Implementerte backend-funksjonalitet i Java.',
        ],
      },
      ja: {
        title: 'Icebreaker | TDT4140',
        subtitle: 'ソフトウェア工学 · 大学のプロジェクト',
        description: '「TDT4140 ソフトウェア工学」の授業で行ったチームプロジェクトです。',
        details: [
          '「TDT4140 ソフトウェア工学」の授業の一環として開発しました。',
          '学生の開発チームの一員として、協力して取り組みました。',
          'React と Tailwind でウェブアプリケーションを構築しました。',
          'Java でバックエンドの機能を実装しました。',
        ],
      },
    },
  },

  {
    slug: 'codetrotter',
    title: 'CodeTrotter | TDT4195',
    subtitle: 'Graphics and Visualisation · University Project',

    tags: ['C++', 'C'],
    labels: ['university', 'archived'],

    description:
      "Visualizes the Earth's rotation and allows users to explore its surface, including the transition between night and day.",

    year: '2024',

    details: [
      'Developed as part of the TDT4195 Graphics and Visualisation course.',
      'Created an interactive 3D visualization of the Earth.',
      'Implemented graphics and interaction using C++ and C.',
      'Explored real-time rendering and how shaders work.',
    ],

    screenshots: [],
    videoUrl: 'https://youtube.com/embed/weKFIjwk46M',
    github: null,

    translations: {
      nb: {
        title: 'CodeTrotter | TDT4195',
        subtitle: 'Grafikk og visualisering · Universitetsprosjekt',
        description:
          'Visualiserer jordens rotasjon og lar brukerne utforske overflaten, inkludert overgangen mellom natt og dag.',
        details: [
          'Utviklet som en del av emnet TDT4195 Grafikk og visualisering.',
          'Laget en interaktiv 3D-visualisering av jorden.',
          'Implementerte grafikk og interaksjon med C++ og C.',
          'Utforsket sanntidsrendering og hvordan shadere fungerer.',
        ],
      },
      ja: {
        title: 'CodeTrotter | TDT4195',
        subtitle: 'グラフィックスと可視化 · 大学のプロジェクト',
        description: '地球の自転を可視化し、昼と夜の移り変わりを含めて、地表を自由に探索できます。',
        details: [
          '「TDT4195 グラフィックスと可視化」の授業の一環として開発しました。',
          '地球のインタラクティブな 3D 可視化を作成しました。',
          'C++ と C でグラフィックスとインタラクションを実装しました。',
          'リアルタイムレンダリングとシェーダーの仕組みを学びました。',
        ],
      },
    },
  },
];
