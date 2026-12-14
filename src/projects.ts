// all projects
export interface Project {
  name: string; // name
  description: string;
  url?: string; // live site
  github?: string; // repo
  title: Title;
}

// title as wide as possible
export interface Title {
  art: string;
  paint?: string;
  colors?: Record<string, string>;
  color: string;
  rainRow?: number;
  rainGaps?: [number, number][];
}

export const projects: Project[] = [
  {
    name: 'Just a Little Undercurrent of Noy',
    description:
      "Just a Little Undercurrent of Noy is an old based text-rpg combined together with ASCII visuals. It feels special due of its originality and features you don't see often. It includes VoIP, quests, a story line and more.",
    url: 'https://undercurrent.hedgwhog.com/',
    github: 'https://github.com/hedgwhog/Undercurrent-of-noy',
    title: {
      art: String.raw`
    /|        , _|_     _,     \_|)  o_|__|_ |\  _            o                     .            |
   | | |  |  / \_|     / |       |   | |  |  |/ |/         .                     o               |
    \|/ \/|_/ \/ |_/   \/|_/    (\__/|/|_/|_/|_/|_/    ><>                                <><    |
    (|                                                                     __                    J
  _   _           _                                         _        ___  / _|    _   _
 | | | |_ __   __| | ___ _ __ ___ _   _ _ __ _ __ ___ _ __ | |_     / _ \| |_    | \ | | ___  _   _
 | | | | '_ \ / _' |/ _ \ '__/ __| | | | '__| '__/ _ \ '_ \| __|   | (_) |  _|   |  \| |/ _ \| | | |
 | |_| | | | | (_| |  __/ | | (__| |_| | |  | | |  __/ | | | |_     \___/|_|     | |\  | (_) | |_| |
  \___/|_| |_|\__,_|\___|_|  \___|\__,_|_|  |_|  \___|_| |_|\__|                 |_| \_|\___/ \__, |
                                                                     .-'''''-.                |___/
~^~~^~~~^~^~~^~~~^~^~~^~~~^~^~~^~~~^~^~~^~~~^~^~~^~~~^~^~~^~~~^~^~~ /  .  ,  \  ^~^~~^~~~^~^~~^~~~^~
  ~~    ~~~     ~~    ~~    ~~><>   ~~    ~~    ~~~     ~~    ~~   /___________\  ~~    ~~~    <><
`,
      paint: String.raw`
    tt        t ttt     tt     tttt  ttttttt tt  t            b                     b            g
   t t t  t  t ttt     t t       t   t t  t  tt tt         b                     b               g
    ttt ttttt tt ttt   ttttt    ttttttttttttttttttt    fff                                fff    g
    tt                                                                                           g





                                                                     iiiiiiiii
wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww i  i  i  i  wwwwwwwwwwwwwwwwwwww
  vv    vvv     vv    vv    vvfff   vv    vv    vvv     vv    vv   iiiiiiiiiiiii  vv    vvv    fff
`,
      colors: { t: '#9fc3e6', g: '#8a96a3', f: '#ffffff', b: '#6b8aa8', w: '#4f86c6', v: '#2a5a8c', i: '#d9b26f' },
      color: '#ffffff',
      rainRow: 10,
      rainGaps: [[67, 80]],
    },
  },
  {
    name: 'PhotoStash',
    description:
      'With PhotoStash, you can make/upload photos/videos/voice notes and store them on your account, to view/download them later on another device.',
    url: 'https://photostash.hedgwhog.com/',
    github: 'https://github.com/hedgwhog/PhotoStash',
    title: {
      art: String.raw`
   ____  *      _____  _           _        _____ _            _  __          ____
 _|____|___    |  __ \| |         | |      / ____| |          | | \ \        |____|
|[]  .--. o|   | |__) | |__   ___ | |_ ___| (___ | |_ __ _ ___| |__\ \      _|   _|
|   ( () ) |   |  ___/| '_ \ / _ \| __/ _ \\___ \| __/ _' / __| '_ \\ \    (_|  (_|
|    '--'  |   | |    | | | | (_) | || (_) |___) | || (_| \__ \ | | |\ \___________________
'----------'   |_|    |_| |_|\___/ \__\___/_____/ \__\__,_|___/_| |_| \____________________|
`,
      paint: String.raw`
                                            ooooo o            o  bb          oooo
                                           o ooooo o          o o b b        oooooo
     oooo o                                 oooo o oo oo o oooo ooob b      oo   oo
    o oo o                                 oooo oo ooo oo o ooo oo ob b    ooo  ooo
     oooo                                  ooooo o oo ooo ooo o o o ob bbbbbbbbbbbbbbbbbbbb
                                           oooooo ooooooooooooooo ooo bbbbbbbbbbbbbbbbbbbbbb
`,
      colors: { o: '#ff8a00', s: '#cfe0ff', b: '#4f86ec', x: '#ffffff' },
      color: '#ffffff',
    },
  },
  {
    name: 'Neocity-li',
    description:
      "Neocity-li is an interactive city experience inspired by the game Stray. The project brings together what I learned throughout four semesters of my Interface class, and shows how to not develop a project. (The project is cool, but the code isn't...)",
    url: 'https://neocity.hedgwhog.com/',
    github: 'https://github.com/hedgwhog/Neocity-li',
    title: {
      art: String.raw`
 _   _                 _ _         /\_/\  _ _                ___                      ___
| \ | |               (_) |        (o.o) | (_)         _    |o.o|   __        _      |.o.|   __
|  \| | ___  ___   ___ _| |_ _   _ ______| |_         | |   |.oo|  |..|   ___| |_    |o..|  |o.|   _
| . ' |/ _ \/ _ \ / __| | __| | | |______| | |       _|o|_  |o..|_ |o.|_ |o.o|.o|  __|..o|__|..|  | |_
| |\  |  __/ (_) | (__| | |_| |_| |      | | |      |.o..|__|..o|.||..|.||..o|o.|_|..|o.o|o.|.o|__|o|.|
\_| \_/\___|\___/ \___|_|\__|\__, |      |_|_|      |o..o|..|o.o|o||o.|o||o..|..|.|o.|.o.|..|o.|..|.|o|
                              __/ |
                             |___/
`,
      paint: String.raw`
 n   n                 n n         ccccc  l l                ggg                      ggg
n n n n               nnn n        ccccc l lll         g    gwdwg   gg        g      gdwdg   gg
n  nn n nnn  nnn   nnn nn nn n   n lllllll ll         g g   gdwwg  gddg   gggg gg    gwddg  gwdg   g
n n n nn n nn n n n nnn n nnn n n nlllllll l l       ggwgg  gwddgg gwdgg gwdwgdwg  gggddwggggddg  g gg
n nn  n  nnn nnn n nnnn n nnn nnn n      l l l      gdwddggggddwgdggddgdggddwgwdgggddgwdwgwdgdwggggwgdg
nnn nnnnnnnnnnnnn nnnnnnnnnnnnnnn n      lllll      gwddwgddgwdwgwggwdgwggwddgddgdgwdgdwdgddgwdgddgdgwg
                              nnn n
                             nnnnn
`,
      colors: { n: '#ff28aa', l: '#aa50ff', c: '#ff7a00', g: '#6b737c', w: '#ffd86b', d: '#3a4048' },
      color: '#ffffff',
    },
  },
  {
    name: 'Nen',
    description:
      "Nen is a Nen type roller based on the power system from Hunter x Hunter, made as my TypeScript final. Press the button and it picks your Nen type, makes it glow on the hexagon and shows how well you can learn the other five types. You only get one roll, so make it count.",
    url: 'https://nen.hedgwhog.com/',
    github: 'https://github.com/hedgwhog/Nen',
    title: {
      art: String.raw`
                                                   Enhancement
                                                    . .---. .
                                                _.-'-( 100 )-'-._
 __  __                                    .---.    ' '---' '    .---.                   .-'''''-.
/\ \/\ \                          Emission(  80 )               (  80 )Transmutation    ( ~_,-, ~ )
\ \ '\\ \     __    ___                    '---'      \ | /      '---'                  |'<_,-'_.'|
 \ \ , ' \  /'__'\/' _ '\                    |      -- nen --      |                    | ~    ~  |
  \ \ \'\ \/\  __//\ \/\ \                 .---.      / | \      .---.                  |   ~     |
   \ \_\ \_\ \____\ \_\ \_\   Manipulation(  60 )               (  60 )Conjuration      |  ~   ~  |
    \/_/\/_/\/____/\/_/\/_/                '---'-'-._ .---. _.-'-'---'                  | ~     ~ |
                                                    (  0  )                             |    ~    |
    [ Roll Nen Type ]                                '---'                              |  ~   ~  |
                                                 Specialization                          '-.___.-'
`,
      paint: String.raw`
                                                   eeeeeeeeeee
                                                    e eeeee e
                                                llleee eee eeelll
 aa  aa                                    yyyyy    e eeeee e    ppppp                   lllllllll
aa aaa a                          yyyyyyyyy  yy y               p  pp pppppppppppppp    l weeee w l
a a aaa a     aa    aaa                    yyyyy      c c c      ppppp                  lleeeeellll
 a a a a a  aaaaaaaa a aa                    l      cc c cc       l                    l w    w  l
  a a aaa aaa  aaaaa aaa a                 ggggg      c c c      rrrrr                  l   w     l
   a aaa aaa aaaaaa aaa aaa   ggggggggggggg  gg g               r  rr rrrrrrrrrrrr      l  w   w  l
    sssssssssssssssssssssss                gggggglllb bbbbb blllrrrrrr                  l w     w l
                                                    b  b  b                             l    w    l
    m mmmm mmm mmmm m                                bbbbb                              l  w   w  l
                                                 bbbbbbbbbbbbbb                          lllllllll
`,
      colors: { w: '#5a9be0', a: '#efe6cc', s: '#7a8594', m: '#6b737c', l: '#8a96a3', c: '#fff2b0', e: '#5cc23a', y: '#e4bf41', p: '#c43fdc', g: '#bebebe', r: '#e0443f', b: '#3f86d6' },
      color: '#ffffff',
    },
  },
  {
    name: 'The Library',
    description:
      'An interactive project archive designed as a central hub for exploring all of my projects. The page is set inside a custom drawn library, where each project is categorised as a bookshelf.',
    url: 'https://hedgwhog.com/',
    github: 'https://github.com/hedgwhog/TheLibrary',
    title: {
      art: String.raw`
    .  '  .       _______ _            _      _ _                            ________________
 '   .---.   '   |__   __| |          | |    (_) |                          |  _ __ _  ___ _ |   .  '  .
.   /     \   .     | |  | |__   ___  | |     _| |__  _ __ __ _ _ __ _   _  | | |  | ||   | || '  .-.  '
   |       |        | |  | '_ \ / _ \ | |    | | '_ \| '__/ _' | '__| | | | |_|_|__|_||___|_||   ( o )
'   \     /   '     | |  | | | |  __/ | |____| | |_) | | | (_| | |  | |_| | | _ ___  _ __  _ | '  '-'  '
 .   '---'   .      |_|  |_| |_|\___| |______|_|_.__/|_|  \__,_|_|   \__, | || |   || |  || ||   '  .  '
    '  .  '                                                           __/ | ||_|___||_|__||_||
                                                                     |___/  |________________|
`,
      paint: String.raw`
    g  g  g       ppppppp p            p      p p                            mmmmmmmmmmmmmmmm
 g   aaaaa   g   ppp   ppp p          p p    ppp p                          m  b bb b  bbb b m   g  g  g
g   a     a   g     p p  p ppp   ppp  p p     pp ppp  p pp pp p p pp p   p  m b b  b bb   b bm g  gag  g
   a       a        p p  p pp p p p p p p    p p pp pp pppp pp p pppp p p p mmbmbmmbmbbmmmbmbm   a a a
g   a     a   g     p p  p p p p  ppp p pppppp p ppp p p p ppp p p  p ppp p m b bbb  b bb  b m g  gag  g
 g   aaaaa   g      ppp  ppp pppppppp pppppppppppppppppp  pppppppp   pppp p mb b   bb b  bb bm   g  g  g
    g  g  g                                                           ppp p mbmbmmmbbmbmmbbmbm
                                                                     ppppp  mmmmmmmmmmmmmmmmmm
`,
      colors: { p: '#f4f0e6', m: '#b9b2a2', b: '#d0cabd', a: '#ffb400', g: '#ffe3a1' },
      color: '#ffffff',
    },
  },
];
