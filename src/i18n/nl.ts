import type { Messages } from '.';

// Dutch text
const nl: Messages = {
  site: {
    name: 'Safelab',
    madeBy: 'Gemaakt door Hedgwhog <-> Lucas Bouwmeester',
  },
  nav: {
    label: 'Hoofdmenu',
    welcome: 'Welkom',
    about: 'Over mij',
    gallery: 'Galerij',
    story: 'Verhaal',
    projects: 'Projecten',
    credits: 'Credits',
    open: 'Menu openen',
    close: 'Menu sluiten',
    github: 'GitHub',
  },
  welcome: {
    title: 'Welkom bij Safelab',
    big: 'Welkom',
    small: 'bij',
    hint: 'klik hier',
  },
  about: {
    summary: `Hoi hoi, ik ben Hedgwhog
Maar noem me gerust hedge of hedgie, want het kan verwarrend zijn hoe je mijn naam uitspreekt.

Ik ben een Creative Junior Software Frontend & UI/UX Developer (lange titel, ik weet het….). Ik maak vooral ongewone statische applicaties met ASCII. Ik focus me vooral op UX, want het belangrijkste voor mij is om gebruikers een leuke ervaring te geven.

Korte introductie: ik kom uit Nederland en ben opgegroeid in de buurt van Rotterdam. Hobby's? Nou, ik slaap graag, maar ook:
- Ik ga vaak op reis/erop uit
- Roleplayen in videogames met vrienden
- Koken/Bakken (ook al ben ik er niet de beste in)
- Activiteiten doen met vrienden (Karaoke bijvoorbeeld)
- Sporten, vooral teamsporten.
- Dagje uitgaan met mijn familie
- Persoonlijke projecten ontwikkelen. Zoals deze :)
- Talen leren. Ik ken nu deze talen (Nederlands, Engels en NGT), en ik ga binnenkort met de volgende beginnen. (Oekraïens)`,
    soon: 'Binnenkort meer',
  },
  projects: {
    visit: 'bekijk site',
    github: 'github',
    more: 'Er komen binnenkort meer projecten.',
    moreLink: 'Bekijk ze op GitHub',
  },
  story: {
    score: 'score',
    points: 'punten',
    answer: 'antwoord',
    restart: 'Opnieuw beginnen',
    restartHint: 'klik op de presentator om opnieuw te beginnen',
    yes: 'ja',
    no: 'nee',
    next: 'terug naar het bord',
    introNext: 'volgende',
    introRules: 'leg de regels uit',
    introSkip: 'intro overslaan',
    introStart: 'we gaan!',
    previousCategory: 'vorige categorie',
    nextCategory: 'volgende categorie',
  },
  settings: {
    label: 'Instellingen',
    languages: 'Talen',
    weather: 'Weer',
    glitch: 'Glitch',
    hovers: 'Hovers',
    photosensitive: 'Fotogevoeligheid',
    on: 'aan',
    off: 'uit',
    blocked: 'uitgezet door fotogevoeligheid',
  },
  weathers: {
    off: 'Uit',
    random: 'Willekeurig',
    rain: 'Regen',
    snow: 'Sneeuw',
  },
  languages: {
    en: 'English',
    nl: 'Nederlands',
  },
  // first visit popup
  firstVisit: {
    title: 'Voordat je begint',
    warning:
      'Let op: deze site gebruikt glitch-effecten, flitsende hovers en bewegend weer. Ben je gevoelig voor flitsend licht of heb je epilepsie, laat fotogevoeligheid dan aan staan. Je kunt dit later aanpassen bij de instellingen in het menu.',
    language: 'Taal',
    photosensitive: 'Fotogevoeligheidsmodus. Als het kan, raad ik aan om hem [UIT] te zetten!',
    photosensitiveInfo: 'Zet het weer, glitch-effecten en flitsende hovers uit.',
    save: 'opslaan',
  },
};

export default nl;
