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
    summary: `Hi hi, I’m Hedgehog
But feel free to call me hedge or hedgie, since it could be confusing how to pronounce my name.

I am a Creative Junior Software Frontend & UI/UX Developer (long title, I know….). I mostly make unusual static applications with ASCII. I focus especially on UX, since the most important aspect for me is to give users a lovely experience.

Quick introduction: I’m from the Netherlands and grew up nearby Rotterdam. Hobbies? Well I like to sleep, but also:
- I go out to travel/explore often.
- Roleplay in video games with friends
- Cooking/Baking (even though I suck at it)
- Doing activities with friends (Karaoke for example)
- Playing sports, especially team sports.
- Going out with my family
- Developing personal projects. Like this one :)
- Learning Languages. I know these languages now (Dutch, English and SLN (NGT)), and I am going to start the next one soon. (Ukrainian)`,
    soon: 'More coming soon',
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
  // first visit popup
  firstVisit: {
    title: 'Before you start',
    warning:
      'Warning: this site uses glitch effects, flashing hovers and moving weather. If you are sensitive to flashing lights or have epilepsy, keep photosensitivity turned on. You can change this later in the settings in the menu.',
    language: 'Language',
    photosensitive: 'Photosensitivity mode. If you can, I recommend turning it [OFF]!',
    photosensitiveInfo: 'Turns off the weather, glitch effects and flashy hovers.',
    save: 'save',
  },
} as const;

export default en;
