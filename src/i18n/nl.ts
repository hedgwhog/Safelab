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
    summary: `Hi hi, ik ben Lucas, of misschien ken je me als Hedgwhog.
Noem me ook gerust hedge of hedgie, want mijn naam kan verwarrend zijn om uit te spreken.

Ik ben een creatieve junior software frontend & UI/UX developer (lange titel, ik weet het…). Ik maak vooral ongewone statische applicaties met ASCII en ik focus me vooral op UX, want het belangrijkste voor mij is om gebruikers een fijne ervaring te geven.

Op dit moment zit ik in mijn laatste jaar van de opleiding Creative Software Development op het Grafisch Lyceum Rotterdam (GLR).

Korte introductie: ik kom uit Nederland en ben opgegroeid in de buurt van Rotterdam. Hobby's? Nou, ik slaap graag, maar ook:
- Reizen
- Koken/bakken (ook al kan ik het niet zo goed)
- Uitgaan met vrienden (karaoke bijvoorbeeld)
- Sporten, vooral teamsporten
- Lezen (manga) en series kijken
- Persoonlijke projecten ontwikkelen, zoals deze :)
- Videogames spelen met vrienden
- Talen leren. Ik ken nu deze talen (Nederlands, Engels en NGT), en ik ga binnenkort met de volgende beginnen.`,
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
  // Glitcheons (namen blijven hetzelfde in elke taal)
  game: {
    start: 'start',
    continue: 'doorgaan',
    startOver: 'opnieuw beginnen',
    startOverConfirm: 'Opnieuw beginnen? Al je Glitcheons en voortgang zijn dan weg.',
    yes: 'ja',
    no: 'nee',
    tooSmall: 'Maak je venster groter om te spelen.',
  },
  // first visit popup
  firstVisit: {
    title: 'Voordat je begint',
    warning:
      'LET OP: deze site gebruikt glitch-effecten, flitsende hovers en bewegend weer. Ben je gevoelig voor flitsend licht of heb je epilepsie, zet fotogevoeligheidsmodus dan [AAN]. Je kunt dit later aanpassen bij de instellingen in het menu.',
    language: 'Taal',
    photosensitive: 'Fotogevoeligheidsmodus',
    photosensitiveInfo: 'Zet het weer, glitch-effecten en flitsende hovers uit.',
    save: 'opslaan',
  },
};

export default nl;
