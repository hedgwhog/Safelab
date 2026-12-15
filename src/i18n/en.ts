// English text
const en = {
  site: {
    name: 'Safelab',
    madeBy: 'Made by Hedgwhog <-> Lucas Bouwmeester',
  },
  nav: {
    label: 'Main',
    welcome: 'Welcome',
    about: 'About',
    gallery: 'Gallery',
    story: 'Story',
    projects: 'Projects',
    credits: 'Credits',
    open: 'Open menu',
    close: 'Close menu',
    github: 'GitHub',
  },
  welcome: {
    title: 'Welcome to Safelab',
    big: 'Welcome',
    small: 'to',
    hint: 'click here',
  },
  about: {
    summary: `Hi hi, I’m Lucas, or you might know me as Hedgwhog.
Feel free to call me hedge or hedgie too, since my name can be confusing to pronounce.

I am a creative junior software frontend & UI/UX developer (long title, I know…). I mostly make unusual static applications with ASCII and I especially focus on UX, since the most important thing for me is giving users a lovely experience.

Right now, I am a senior-year student studying creative software development at Grafisch Lyceum Rotterdam (GLR).

Quick introduction: I’m from the Netherlands and grew up near Rotterdam. Hobbies? Well, I like to sleep, but also:
- Traveling
- Cooking/baking (even though I suck at it)
- Going out with friends (karaoke, for example)
- Playing sports, especially team sports
- Reading (manga) & watching shows
- Developing personal projects, like this one :)
- Playing video games with friends
- Learning languages. I know these languages now (Dutch, English and SLN (NGT)), and I am going to start the next one soon.`,
  },
  projects: {
    visit: 'visit site',
    github: 'github',
    more: 'More projects are coming soon.',
    moreLink: 'Check them out on GitHub',
  },
  story: {
    score: 'score',
    points: 'points',
    answer: 'answer',
    restart: 'Start over',
    restartHint: 'click the presenter to start over',
    yes: 'yes',
    no: 'no',
    next: 'back to board',
    introNext: 'next',
    introRules: 'explain the rules',
    introSkip: 'skip intro',
    introStart: "let's go!",
    previousCategory: 'previous category',
    nextCategory: 'next category',
  },
  settings: {
    label: 'Settings',
    languages: 'Languages',
    weather: 'Weather',
    glitch: 'Glitch',
    hovers: 'Hovers',
    photosensitive: 'Photosensitivity',
    on: 'on',
    off: 'off',
    blocked: 'turned off by photosensitivity',
  },
  weathers: {
    off: 'Off',
    random: 'Random',
    rain: 'Rain',
    snow: 'Snow',
  },
  languages: {
    en: 'English',
    nl: 'Nederlands',
  },
  // Glitcheons (names stay the same in every language)
  game: {
    start: 'start',
    continue: 'continue',
    startOver: 'start over',
    startOverConfirm: 'Start over? All your Glitcheons and progress will be gone.',
    yes: 'yes',
    no: 'no',
    tooSmall: 'Make your window bigger to play.',
  },
  // first visit popup
  firstVisit: {
    title: 'Before you start',
    warning:
      'Warning: this site uses glitch effects, flashing hovers and moving weather. If you are sensitive to flashing lights or have epilepsy, please turn photosensitivity mode [ON]. You can change this later in the settings in the menu.',
    language: 'Language',
    photosensitive: 'Photosensitivity mode',
    photosensitiveInfo: 'Turns off the weather, glitch effects and flashy hovers.',
    save: 'save',
  },
} as const;

export default en;
