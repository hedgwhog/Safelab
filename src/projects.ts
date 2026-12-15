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
    {
    name: 'Gachiakuta',
    description:
      "A frontend recreation of a fan-made Gachiakuta fighting game design. The project focuses on recreating the concept's visual style and feel.",
    url: 'https://gachiakuta.hedgwhog.com/',
    github: 'https://github.com/hedgwhog/Gachiakuta',
    title: {
      art: String.raw`
                                                                                            %%%%%%+%%%%%+%%%%%
. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . %%%+ ::::  %%%%%
 . ________. . _____ ._________. .___.___..___ . _____ . ____. __.____ ___________________ . .%% ::  :::: :%%%
. /::_____/ . /::_::\ \_:::___:\./:::|:::\|:::| /::_::\ |::::|/:_|::::|:::\__::::___/::_::\ .   :    ::::   +%
 /:::\::___. /::/_\::\/::::\::\//::::~::::\:::|/::/_\::\|::::::<:|::::|:::/.|::::|:/::/_\::\ . :   +::+:::+:%%
.\::::\_\::\/::::|::::\:::::\___\::::Y::::/:::/::::|::::\::::|::\|::::|::/. |::::|/::::|::::\  :    ::%++%::%%
 .\______::/\____|__::/\______::/\___|_::/|___\____|__::/____|__:\______/. .|____|\____|__::/.  : : : %%%+ :+%
. . . . .\/ . . . . \/. . . . \/. . . .\/ . . . . . . \/. . . . \/. . . . . . . . . . . . \/. %+ ::::::::+%%%%
 . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .%%% ::::: %%%%%%
                                                                                            %%%%%+%%%%%%%%%%%%
`,
      paint: String.raw`
                                                                                            rrrrrrrrrrrrrrrrrr
d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d rrrr rrrr  rrrrr
 d ccccccccd d ccccc dcccccccccd dcccdcccdcccc d ccccc d ccccd ccccccc ccccccccccccccccccc d drr rr  rrrr rrrr
d coocccccc d coocooc ccooocccocdcooocoooccoooc coocooc cooooccoccoooocooocccooooccccoocooc d   r    rrrr   rr
 cooocoocccd coocccooccoooocoocccoooocoooocoooccoocccooccoooooococoooocooocdcoooococoocccooc d r   rrrrrrrrrrr
dcoooocccooccoooocoooocooooocccccoooocoooocooocoooocoooocoooocooccoooocoocd cooooccoooocooooc  r    rrrrrrrrrr
 dcccccccoocccccccccooccccccccoocccccccoocccccccccccccooccccccccoccccccccd dccccccccccccccoocd  r r r rrrr rrr
d d d d dcc d d d d ccd d d d ccd d d dcc d d d d d d ccd d d d ccd d d d d d d d d d d d ccd rr rrrrrrrrrrrrr
 d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d d drrr rrrrr rrrrrr
                                                                                            rrrrrrrrrrrrrrrrrr
`,
      colors: { c: '#fcd7b9', o: '#e06040', d: '#c04424', r: '#af3727' },
      color: '#ffffff',
    },
  },
  {
    name: 'Index',
    description:
      'A terminal style planner, with to do and bucket list. It is responsive on phone. Feel free to signup and test it out yourself!',
    url: 'https://index.hedgwhog.com/',
    github: 'https://github.com/hedgwhog/Index',
    title: {
      art: String.raw`
                                                     mon     tue     wed
   _    _           _                            08 ┌─────┐ ┌─────┐             to do
  | |  (_)         | |           ███                │Work │ │Work │             1 [ ] Pay rent  01-12
 / __)  _ _ __   __| | _____  __ ███                │ [W] │ │ [W] │ ┌╌╌╌╌╌┐     2 [ ] Dentist   05-12
 \__ \ | | '_ \ / _' |/ _ \ \/ / ███             12 └─────┘ └─────┘ ╎ Gym ╎
 (   / | | | | | (_| |  __/>  <  ███                                ╎ [S] ╎     bucket list
  |_|  |_|_| |_|\__,_|\___/_/\_\ ███                                └╌╌╌╌╌┘     1 [X] Run a marathon
                                                 19         ┌╌╌╌╌╌┐             2 [ ] Learn to sail
hedgwhog@index:~$ add Gym tue 19:00-20:00 [S]               ╎Gym  ╎             3 [ ] See the aurora
                                                            └╌╌╌╌╌┘
`,
      paint: String.raw`
                                                     ggg     ggg     ggg
   g    w           w                            gg lllllll lllllll             gg gg
  g g  www         w w           www                lwwww l lwwww l             g w w www wwww  wwwww
 g ggg  w w ww   www w wwwww  ww www                l  wwwl l  wwwl lllllll     g w w wwwwwww   wwwww
 ggg g w w ww w w ww ww w w ww w www             gg lllllll lllllll lwww  l
 g   g w w w w w www w  wwww  w  www                                 l  wwwl    gggggg gggg
  ggg  wwwww wwwwwwwwwwwwwwwwwww www                                 lllllll    g ggg ggg g gggggggg
                                                 gg         lllllll             g w w wwwww ww wwww
ggggggggggggggggg www www www wwwwwwwwwww www               lwww  l             g w w www www wwwwww
                                                            lllllll
`,
      colors: { w: '#ffffff', l: '#d6d6d6', g: '#6e6e6e' },
      color: '#ffffff',
    },
  },
  {
    name: 'Safelab',
    description: 'A place about my awesome self and my creativity :). Closest thing I have currently as my Portfolio. (When finished). This project is indeed this application.',
    github: 'https://github.com/hedgwhog/Safelab',
    title: {
      art: String.raw`
 ________  ________  ________ _______   ___       ________  ________  {:   (> |   ( ? >| ,;! ~)^.^-,;\_<
|\   ____\|\   __  \|\  _____\\  ___ \ |\  \     |\   __  \|\   __  \  <   ~  : =   ! ; -;$ /+] $--[_-@+
\ \  \___|\ \  \|\  \ \  \__/\ \   __/|\ \  \    \ \  \|\  \ \  \|\ /_      : [, - @@ : !~?~}|:?_#+@$&]|
 \ \_____  \ \   __  \ \   __\\ \  \_|/_\ \  \    \ \   __  \ \   __  \             .~  /--;, <}^=__/*$+
  \|____|\  \ \  \ \  \ \  \_| \ \  \_|\ \ \  \____\ \  \ \  \ \  \|\  \       <     >} @^} }:,|;#>=):@_
    ____\_\  \ \__\ \__\ \__\   \ \_______\ \_______\ \__\ \__\ \_______\  |^   ~    ) [}  ({~);~>$*^),!
   |\_________\|__|\|__|\|__|    \|_______|\|_______|\|__|\|__|\|_______|        {>}<. | & ^<  [/*+<.)}>
   \|_________|      ?};       ?         *)]  @ )   *&% { ?> -  .$,\$ &*~^%&)@;+}<[#$#{\*[\@&{__$}:>-$_&
`,
      paint: String.raw`
 llllllll  llllllll  llllllll lllllll   lll       llllllll  llllllll  lk   rk l   l k rk lrr rkrlkrrklkk
ll   lllllll   ll  lll  lllllll  lll l ll  l     ll   ll  lll   ll  l  l   r  k l   r k lrk llk llkkkkkk
l l  llllll l  lll  l l  lllll l   lllll l  l    l l  lll  l l  lll ll      r lr k rk r krklrkkrkrrlrrkk
 k kkkkkk  k k   kk  k k   kkkk k  kkkkkk k  k    k k   kk  k k   kk  k             lr  kkllk rkkklrkrrl
  kkkkkkkk  k k  k k  k k  kkk k k  kkkk k k  kkkkkk k  k k  k k  kkk  k       r     rk klk rllrklllkkrl
    kkkkkkk  k kkkk kkkk kkkk   k kkkkkkkkk kkkkkkkkk kkkk kkkk kkkkkkkkk  lr   l    r rr  rrlrrllkrllkk
   rrrrrrrrrrrrrrrrrrrrrrrrrr    rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr        lkrrr k r rk  llrlrkrkk
   rrrrrrrrrrrr      rkl       k         rrk  r l   klr k lr r  lklkk rlkkklrklrrrkkkkklrrrllrrkkllrlkkk
`,
      colors: { l: '#e130a0', k: '#c11c84', r: '#c8553d' },
      color: '#ffffff',
    },
  },
    {
    name: 'Zombie Slayer Shooter 5000',
    description:
      'An RPG game set in a world with multiple floors and a gambling inspired webpage. The project was build during a Make-a-thon in April 2026',
    url: 'https://gamblingrpg.hedgwhog.com',
    github: 'https://github.com/hedgwhog/Zombie-Slayer-Shooter-5000',
    title: {
      art: String.raw`
 █████████                                                                                      ███████
 ████████                                                                .-------.             █████████
 ████████        ███ ███ █ █ ██  ███ ███     ███ █   ███ █ █ ███ ██    .'*  *  *  '.          ██████████
  ██████           █ █ █ ███ █ █  █  █       █   █   █ █ █ █ █   █ █  /  *  *  *  * \          █████████
  ███████         █  █ █ ███ ██   █  ██      ███ █   ███ ███ ██  ██   |=============|            █████
██████████       █   █ █ █ █ █ █  █  █         █ █   █ █  █  █   █ █  |.---.---.---.|  o   █  ████████
 █████████████   ███ ███ █ █ ██  ███ ███     ███ ███ █ █  █  ███ █ █  ||███|███|███||  |  ████████████
  ██████                                                              ||  █|  █|  █||  |   ███████████
  ██████                                                              || █ | █ | █ ||  |         █████
████████         ███ █ █ ███ ███ ███ ███ ██      ███ ███ ███ ███      |'---'---'---'|--'         ████
 ███████         █   █ █ █ █ █ █  █  █   █ █     █   █ █ █ █ █ █      |=============|            █████
  ███ ██         ███ ███ █ █ █ █  █  ██  ██      ███ █ █ █ █ █ █      |   [=====]   |            █████
  ███ ██           █ █ █ █ █ █ █  █  █   █ █       █ █ █ █ █ █ █      |  .-------.  |           ███████
  ███ ██         ███ █ █ ███ ███  █  ███ █ █     ███ ███ ███ ███      |  |o o o o|  |           ███ ██
  ██████                                                              '--'-------'--'           ██  ███
 █████████                                                              |_________|          █████ █████
`,
      paint: String.raw`
 ZZZZZZZrr                                                                                      zzzzkzz
 ZZZrZZZr                                                                wwwwwwwww             zzzzkkzzz
 ssrrssss        GGG GGG G G GG  GGG GGG     GGG G   GGG G G GGG GG    wwy  y  y  ww          wzzzzzzzzz
  ssssss           G G G GGG G G  G  G       G   G   G G G G G   G G  w  y  y  y  y w          zzzzzzzzz
  zrrzzrz         G  G G GGG GG   G  GG      GGG G   GGG GGG GG  GG   wwwwwwwwwwwwwww            wBBBB
zzzrrrrrzz       G   G G G G G G  G  G         G G   G G  G  G   G G  wpppppppppppppw  R   r  BBBBBBBB
 zzzrrzzuuzzuu   GGG GGG G G GG  GGG GGG     GGG GGG G G  G  GGG G G  wpRRRpRRRpRRRpw  p  zzBBwwwBBBBB
  rrrrrr                                                              wp  Rp  Rp  Rpw  p   zzzBBBBBBBB
  zzzzzz                                                              wp R p R p R pw  p         BBBBB
uuuzzzzz         LLL L L LLL LLL LLL LLL LL      RRR RRR RRR RRR      wpppppppppppppwppp         rrZz
 uzzzzzz         L   L L L L L L  L  L   L L     R   R R R R R R      wwwwwwwwwwwwwww            rrrrr
  zzz zz         LLL LLL L L L L  L  LL  LL      RRR R R R R R R      w   wwwwwww   w            rrrrr
  zzz zz           L L L L L L L  L  L   L L       R R R R R R R      w  wwwwwwwww  w           rrrrrrw
  zzz zz         LLL L L LLL LLL  L  LLL L L     RRR RRR RRR RRR      w  wy y y yw  w           zzz zz
  zzzuuu                                                              wwwwwwwwwwwwwww           uu  zzu
 uuuuuuuuu                                                              wwwwwwwwwww          ruuuu uuuuu
`,
      colors: { z: '#3fa040', Z: '#1f6a34', b: '#2f55c0', B: '#22306e', k: '#e8a8a8', s: '#e0a060', r: '#5a5a5a', u: '#8a5a30', w: '#e0e0e0', p: '#9a9a9a', G: '#22b14c', L: '#3fa9f5', R: '#ed1c24', y: '#ffd23f' },
      color: '#ffffff',
    },
  },
  {
    name: 'Portfolio',
    description:
      'My interactive portfolio set in a fantasy world of different realms. Instead of traditional images, the entire site is built around custom ASCII art, interactive pages, hidden portals, and a simple exploration-based storyline. Users navigate through realms with a compass mechanic, and explore new places. (Unfinished and outdated)',
    url: 'https://portfolio.hedgwhog.com/',
    github: 'https://github.com/hedgwhog/Portfolio',
    title: {
      art: String.raw`
   *                       *                        *                                (      *
              *                        *                              *               )
                                                             *                    (  (
@@@@@@╗  @@@@@@╗ @@@@@@╗ @@@@@@@@╗@@@@@@@╗ @@@@@@╗ @@╗     @@╗ @@@@@@╗                  )     *
@@╔══@@╗@@╔═══@@╗@@╔══@@╗╚══@@╔══╝@@╔════╝@@╔═══@@╗@@║     @@║@@╔═══@@╗          (    (  ,,
@@@@@@╔╝@@║   @@║@@@@@@╔╝   @@║   @@@@@╗  @@║   @@║@@║     @@║@@║   @@║           ) /\ -((
@@╔═══╝ @@║   @@║@@╔══@@╗   @@║   @@╔══╝  @@║   @@║@@║     @@║@@║   @@║   *     (  // | (''
@@║     ╚@@@@@@╔╝@@║  @@║   @@║   @@║     ╚@@@@@@╔╝@@@@@@@╗@@║╚@@@@@@╔╝       _ -.;_/ \\--._   *
╚═╝      ╚═════╝ ╚═╝  ╚═╝   ╚═╝   ╚═╝      ╚═════╝ ╚══════╝╚═╝ ╚═════╝       (_;-// | \ \-'.\
      *                          *                        *                  ( '.__ _  ___,')
                   *                           *                      *       ''(_ )_)(_)_)'
`,
      paint: String.raw`
   w                       g                        g                                g      w
              g                        w                              g               g
                                                             w                    g  g
wwwwwwg  wwwwwwg wwwwwwg wwwwwwwwgwwwwwwwg wwwwwwg wwg     wwg wwwwwwg                  g     g
wwgggwwgwwggggwwgwwgggwwggggwwggggwwggggggwwggggwwgwwg     wwgwwggggwwg          g    g  gg
wwwwwwggwwg   wwgwwwwwwgg   wwg   wwwwwg  wwg   wwgwwg     wwgwwg   wwg           g ww wgg
wwggggg wwg   wwgwwgggwwg   wwg   wwgggg  wwg   wwgwwg     wwgwwg   wwg   g     g  ww w gww
wwg     gwwwwwwggwwg  wwg   wwg   wwg     gwwwwwwggwwwwwwwgwwggwwwwwwgg       w wwwww wwwwww   w
ggg      ggggggg ggg  ggg   ggg   ggg      ggggggg ggggggggggg ggggggg       llllll l l lllll
      g                          g                        w                  l llll l  llllll
                   w                           g                      g       llll lllllllll
`,
      colors: { w: '#ffffff', l: '#d6d6d6', g: '#6e6e6e' },
      color: '#ffffff',
    },
  },
  {
    name: 'LgDeck',
    description:
      'A card deck designed application to study your languages with flashcards. Add your own alphabet, add cards and start studying.',
    url: 'https://lgdeck.hedgwhog.com/',
    github: 'https://github.com/hedgwhog/LgDeck',
    title: {
      art: String.raw`
  .-------------------------------------------.
 .-------------------------------------------.|
.-------------------------------------------.||    .-----.
|#                                          |||    .-----.
|     _          ____            _          |||    .-----.             .-----.
|    | |    __ _|  _ \  ___  ___| | __      |||    .-----.   .-----.   .-----.
|    | |   / _' | | | |/ _ \/ __| |/ /      |||    .-----.   .-----.   .-----.
|    | |__| (_| | |_| |  __/ (__|   <       |||    .-----.   .-----.   .-----.   .-----.
|    |_____\__, |____/ \___|\___|_|\_\      |||    .-----.   .-----.   .-----.   .-----.   .- - -.
|          |___/          > flashcards_     |||    |  7  |   |  4  |   |  5  |   |  2  |   :  0  :
|                                           ||'    |     |   |     |   |     |   |     |   :     :
|                                          #|'     '-----'   '-----'   '-----'   '-----'   '- - -'
'-------------------------------------------'      box 1     box 2     box 3     box 4     box 5
`,
      paint: String.raw`
  ggggggggggggggggggggggggggggggggggggggggggggg
 gggggggggggggggggggggggggggggggggggggggggggggg
lllllllllllllllllllllllllllllllllllllllllllllgg    ggggggg
lw                                          lgg    ggggggg
l     w          wwww            w          lgg    ggggggg             ggggggg
l    w w    ww ww  w w  www  wwww w ww      lgg    ggggggg   ggggggg   ggggggg
l    w w   w ww w w w ww w ww www ww w      lgg    ggggggg   ggggggg   ggggggg
l    w wwww www w www w  www wwww   w       lgg    ggggggg   ggggggg   ggggggg   ggggggg
l    wwwwwwwwww wwwwww wwwwwwwwwwwwwww      lgg    lllllll   lllllll   lllllll   lllllll   ll l ll
l          wwwww          g ggggggggggg     lgg    l  w  l   l  w  l   l  w  l   l  w  l   l  w  l
l                                           lgg    l     l   l     l   l     l   l     l   l     l
l                                          wlg     lllllll   lllllll   lllllll   lllllll   ll l ll
lllllllllllllllllllllllllllllllllllllllllllll      ggg g     ggg g     ggg g     ggg g     ggg g
`,
      colors: { w: '#ffffff', l: '#d6d6d6', g: '#8a8a8a' },
      color: '#ffffff',
    },
  },
  {
    name: 'Cursor',
    description:
      'An interactive fake newspaper designed to explain a research paper I made. Users can customize different things about the newspaper and their cursor.',
    url: 'https://cursor.hedgwhog.com/',
    github: 'https://github.com/hedgwhog/Cursor',
    title: {
      art: String.raw`
  .oooooo.                                                       .-------------.
 d8P'  'Y8b                                                      | = Settings  |
888          oooo  oooo  oooo d8b  .oooo.o  .ooooo.  oooo d8b    |-------------|
888          '888  '888  '888""8P d88(  "8 d88' '88b '888""8P    |  Cursor     |
888           888   888   888     '"Y88b.  888   888  888        |  Colors     |
'88b    ooo   888   888   888     o.  )88b 888   888  888        |  Fonts      |
 'Y8bood8P'   'V88V"V8P' d888b    8""888P' 'Y8bod8P' d888b       |  Hover      |
======  ======  ======  ======  ======  ======  ======  =====    |  Effects   <| |\
                                                                 '-------------' |:\
Cursors are a small  and behavior help    This project                           |::\
but important part   users understand how explores how cursor                    |:::\
of user experience.  to interact properly customization and                      |::.-'
Their design, usage  with a website.      micro-interactions                     |/ \ \
                                                                                     \_\
`,
      paint: String.raw`
  wwwwwwww                                                       ggggggggggggggg
 wwww  wwww                                                      g w wwwwwwww  g
www          wwww  wwww  wwww www  wwwwwww  wwwwwww  wwww www    ggggggggggggggg
www          wwww  wwww  wwwwwwww wwww  ww wwww wwww wwwwwwww    g  gggggg     g
www           www   www   www     wwwwwww  www   www  www        g  gggggg     g
wwww    www   www   www   www     ww  wwww www   www  www        g  ggggg      g
 wwwwwwwwww   wwwwwwwwww wwwww    wwwwwwww wwwwwwwww wwwww       g  ggggg      g
rrrrrr  rrrrrr  rrrrrr  rrrrrr  rrrrrr  rrrrrr  rrrrrr  rrrrr    g  rrrrrrr   rg ww
                                                                 ggggggggggggggg wrw
ppppppp ppp p ppppp  ppp pppppppp pppp    pppp ppppppp                           wrrw
ppp ppppppppp pppp   ppppp pppppppppp ppp pppppppp ppp pppppp                    wrrrw
pp pppp ppppppppppp  pp pppppppp pppppppp ppppppppppppp ppp                      wrrwww
ppppp ppppppp ppppp  pppp p pppppppp      pppppppppppppppppp                     ww w w
                                                                                     www
`,
      colors: { w: '#ffffff', p: '#d8d8d8', g: '#8a8a8a', r: '#8b0000' },
      color: '#ffffff',
    },
  },
  {
    name: 'Ikea Rooms',
    description:
      "A party minigame website with the theme of Ikea. I am developing this project to understand JS and React better. It's a cool app, so check it out!",
    url: 'https://ikea.hedgwhog.com/',
    github: 'https://github.com/hedgwhog/Ikea-rooms',
    title: {
      art: String.raw`
#### ##    ## ########    ###       ########   #######   #######  ##     ##  ######             |
 ##::##:  ##::##:::::::  ##:##      ##:::::## ##:::::## ##:::::## ###   ###:##::::##            |
 ##: ##: ##:: ##:       ##:: ##     ##:    ##:##:    ##:##:    ##:#### ####:##:    ::           |
 ##: #####::  ######   ##::   ##    ########::##:    ##:##:    ##:##:###:##: ######           .-'-.
 ##: ##::##   ##:::::  #########:   ##:::##:: ##:    ##:##:    ##:##: :::##:  ::::##         /_____\
 ##: ##:  ##  ##:      ##:::::##:   ##:   ##  ##:    ##:##:    ##:##:    ##:##    ##:          (') :
#### ##:   ## ######## ##:    ##:   ##:    ##  #######:: #######::##:    ##: ######::              :
 :::: ::    :: :::::::: ::     ::    ::     ::  :::::::   :::::::  ::     ::  ::::::               o


___________________________________________________________________________________________===========__
  /         /         /         /         /                   \         \         \         \         \
/            /            /            /                         \            \            \
    /               /               /                               \               \               \
`,
      paint: String.raw`
bbbb bb    bb bbbbbbbb    bbb       bbbbbbbb   bbbbbbb   bbbbbbb  bb     bb  bbbbbb             g
 bbyybby  bbyybbyyyyyyy  bbybb      bbyyyyybb bbyyyyybb bbyyyyybb bbb   bbbybbyyyybb            g
 bby bby bbyy bby       bbyy bb     bby    bbybby    bbybby    bbybbbb bbbbybby    yy           g
 bby bbbbbyy  bbbbbb   bbyy   bb    bbbbbbbbyybby    bbybby    bbybbybbbybby bbbbbb           wwwww
 bby bbyybb   bbyyyyy  bbbbbbbbby   bbyyybbyy bby    bbybby    bbybby yyybby  yyyybb         wwwwwww
 bby bby  bb  bby      bbyyyyybby   bby   bb  bby    bbybby    bbybby    bbybb    bby          yyy g
bbbb bby   bb bbbbbbbb bby    bby   bby    bb  bbbbbbbyy bbbbbbbyybby    bby bbbbbbyy              g
 yyyy yy    yy yyyyyyyy yy     yy    yy     yy  yyyyyyy   yyyyyyy  yy     yy  yyyyyy               y


gggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggyyyyyyyyyyygg
  g         g         g         g         g                   g         g         g         g         g
g            g            g            g                         g            g            g
    g               g               g                               g               g               g
`,
      colors: { b: '#1f6fc4', y: '#ffdb00', w: '#ffffff', g: '#a3a9b3' },
      color: '#ffffff',
    },
  },
  {
    name: 'LYPMY',
    description:
      'LYMPY is a chat platform that is focussed on socialising through weekly foto updates from the users. Users share 2–5 photos per group each week, which are compiled into a collage and shared with their group of choice.',
    url: 'https://lypmy.hedgwhog.com/',
    github: 'https://github.com/hedgwhog/LYPMY',
    title: {
      art: String.raw`
                     .-------------.
         .-.        /               \         .--.
        _|=|_      /_________________\       _|__|_
.----------------------------------------------------.
|.:.:.|  .-----.      ..#########..            .---. |   .------------------------------------------.
|:.:.:|  |#####|   ..####       ####..         | o | |   | &&o                                  o&& |
|.:.:.|  '-----'  .###             ###.        '---' |   | &o     .--.         .-.               o& |
|:.:.:|         ..##                 ##..            |   | o   .-(    ).      (   )      .--.     o |
|.:.:.|         .##                   ##.            |   |    (________)       '-'    .-(    )-.    |
|:.:.:|        .###        _          ###.           |   |                            (__________)  |
|.:.:.|        '##  | \_/ |_) |\/| \_/ ##'           |   |   ^          .-----.                 ^   |
|:.:.:|        '### |_ |  |   |  |  | ###'           |   |  /^\      .-'       '-.          _  /^\  |
|.:.:.|         '##                   ##'            |   | /   \   .'   ^     ^   '.     .-' './   \|
|:.:.:|         ''##                 ##''            |   |      \_/    /^\   /^\    '---'    ^      |
|.:.:.|           '###             ###'              |   | ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ |
|:.:.:|            ''####       ####''               |   | &&o  ~~~~    ~~~~~~~~     ~~~~     o&&&  |
|.:.:.|               ''#########''                  |   '------------------------------------------'
'----------------------------------------------------'
`,
      paint: String.raw`
                     eeeeeeeeeeeeeee
         eee        e               e         kkkk
        eeeee      eeeeeeeeeeeeeeeeeee       kkkkkk
eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee
exxxxxe  eeeeeee      xxwwwwwwwwwxx            eeeee e   eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee
exxxxxe  ewwwwwe   xxwwww       wwwwxx         e x e e   e fff                                  fff e
exxxxxe  eeeeeee  xwww             wwwx        eeeee e   e ff     cccc         uuu               ff e
exxxxxe         xxww                 wwxx            e   e f   ccc    cc      u   u      cccc     f e
exxxxxe         xww                   wwx            e   e    cccccccccc       uuu    ccc    ccc    e
exxxxxe        xwww        w          wwwx           e   e                            cccccccccccc  e
exxxxxe        xww  w www www wwww www wwx           e   e   d          ttttttt                 d   e
exxxxxe        xwww ww w  w   w  w  w wwwx           e   e  ddd      ttt       ttt          t  ddd  e
exxxxxe         xww                   wwx            e   e d   d   tt   d     d   tt     ttt ddd   de
exxxxxe         xxww                 wwxx            e   e      dtt    tdt   tdt    ttttt    d      e
exxxxxe           xwww             wwwx              e   e llllllllllllllllllllllllllllllllllllllll e
exxxxxe            xxwwww       wwwwxx               e   e fff  llll    llllllll     llll     dfff  e
exxxxxe               xxwwwwwwwwwxx                  e   eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee
eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee
`,
      colors: { w: '#ffffff', x: '#a2a1a1', e: '#d0d0d0', k: '#e024c3', s: '#95d1df', c: '#f5f3e8', u: '#ffd484', t: '#278488', m: '#509090', d: '#1d5e5c', l: '#67b3bd', f: '#8cb86f', g: '#008060' },
      color: '#ffffff',
    },
  },
  {
    name: '2Morse',
    description:
      'A small application where you can send messages in morse code to a forum, which is hidden by a fake notes app. Made so you can connect with others online in secret :).',
    url: 'https://2morse.hedgwhog.com/',
    github: 'https://github.com/hedgwhog/2Morse',
    title: {
      art: String.raw`
                                       .----------------------.
                                       | Notes          _ o x |
  ___  __  __                          |----------------------|
 |__ \|  \/  |                         | 14:32.07             |
    ) | \  / | ___  _ __ ___  ___      |--------------.--------------------------.
   / /| |\/| |/ _ \| '__/ __|/ _ \     | buy milk     | fox: .... ..             |
  / /_| |  | | (_) | |  \__ \  __/     | call dentist | owl: .... . -.--         |
 |____|_|  |_|\___/|_|  |___/\___|     | return librar| fox: -- . . - / ...--    |
                                       |              | owl: --- -.-             |
 ..---   --   ---   .-.   ...   .      |              |--------------------------|
                                       |              | > .. -.- [-]             |
                                       '--------------| settings cheat sheet     |
                                                      '--------------------------'
`,
      paint: String.raw`
                                       gggggggggggggggggggggggg
                                       g ggggg          g g g g
  www  ww  ww                          gggggggggggggggggggggggg
 www ww  ww  w                         l llllwlll             l
    w w w  w w www  w ww www  www      ggggggggggggggggggggggggggggggggggggggggggg
   w ww wwww ww w ww wwww wwww w w     g lll llll     g gggg wwww ww             g
  w www w  w w www w w  www w  www     g llll lllllll g gggg wwww w wwww         g
 wwwwwwww  wwwwwwwwwww  wwwwwwwwww     g llllll llllllg gggg ww w w w w wwwww    g
                                       g              g gggg www www             g
 ggggg   gg   ggg   ggg   ggg   g      g              gggggggggggggggggggggggggggg
                                       g              g w ww www www             g
                                       gggggggggggggggg gggggggg ggggg ggggg     g
                                                      gggggggggggggggggggggggggggg
`,
      colors: { w: '#ffffff', l: '#d6d6d6', g: '#8a8a8a' },
      color: '#ffffff',
    },
  },
  {
    name: 'Azurae',
    description:
      'The Story of Azurae is an interactive website based of my original myth I wrote.',
    url: 'https://azurae.hedgwhog.com/',
    github: 'https://github.com/hedgwhog/Azurae',
    title: {
      art: String.raw`
          .    |    .                                                              .   '   .
      \    '   |   '    /         _____                                        '    _.---._    '
        \    .-'''-.   /         (  _  )                                          .' \   / '.
   .     \ .'::::::'. /     .    | (_) | ____  _   _  _ __   _ _    __       .   /    \ /    \   .
 ------   |:::::::::::|   ------ |  _  |(_  ,)( ) ( )( '__)/'_' ) /'__'\    -  (------(@)------)  -
   '     / '.:::::::.' \     '   | | | | /'/_ | (_) || |  ( (_| |(  ___/     '   \    / \    /   '
        /    '-...-'    \        (_) (_)(____)'\___/'(_)  '\__,_)'\____)          '. /   \ .' .
      /    .   |   .    \                                                      .    '-----' : ..
          '    |    '                                                              '   .: .': .
            /\                                                 /\                     . : . : .
           / |\              /\               /\              / |\              /\
         _/  | \            / |\  _/\        / |\            /  | \            / |\  _/\
   /\_  /     \ \  _/\    _/  | \/   \_    _/  | \          /    \ \  _/\    _/  | \/   \_     /\_
 _/   \/         \/   \  /     \       \  /     \ \  _/\_  /        \/   \  /     \       \  _/   \
/                      \/               \/         \/    \/               \/               \/      \
____________________________________________________________________________________________________
`,
      paint: String.raw`
          o    o    o                                                              b   b   b
      o    o   o   o    o         11111                                        b    bbbbbbb    b
        o    ooooooo   o         1  1  1                                          bb b   b bb
   o     o ooyyyyyyoo o     o    1 111 1 2222  3   3  4 44   5 5    66       b   b    b b    b   d
 oooooo   oyyyyyyyyyyyo   oooooo 1  1  122  223 3 3 34 44445555 5 666666    b  bbbbbbbbwbbbbdddd  d
   o     o ooyyyyyyyoo o     o   1 1 1 1 2222 3 333 34 4  4 555 55  6666     b   b    b b    d   d
        o    ooooooo    o        111 1112222223333333444  45555555666666          bb b   d dd d
      o    o   o   o    o                                                      b    bdddddd d dd
          o    o    o                                                              d   dd ddd d
            pp                                                 pp                     d d d d d
           m nm              pp               pp              m nm              pp
         mm  n m            m nm  mpp        m nm            m  n m            m nm  mpp
   ppm  m     n m  mpp    mm  n mm   mm    mm  n m          m    n m  mpp    mm  n mm   mm     ppm
 mm   mm         mm   m  m     n       m  m     n m  mppm  m        mm   m  m     n       m  mm   m
m                      mm               mm         mm    mm               mm               mm      m
pppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppp
`,
      colors: { p: '#eeeeee', o: '#da891b', y: '#f2b04a', b: '#2cacff', w: '#ffffff', m: '#a8a8a8', n: '#6e6e6e', d: '#5e5e5e', 1: '#da891b', 2: '#eba64a', 3: '#f3d9a6', 4: '#cfe6f7', 5: '#7cc6ff', 6: '#2cacff' },
      color: '#ffffff',
    },
  },
];
