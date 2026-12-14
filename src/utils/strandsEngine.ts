import { StrandsPuzzle, StrandsWord } from '../types/puzzles';
import { WORDLE_DICTIONARY } from '../data/wordleDictionary';

export type StrandsCoord = [number, number];

// Common 4+ letter English words for non-theme hint-meter submissions
const COMMON_NON_THEME_WORDS = new Set([
  'ABLE', 'AGED', 'AIDE', 'ARMS', 'ARMY', 'ARTS', 'BARE', 'BARN', 'BATE', 'BEAM',
  'BEAN', 'BEAR', 'BEAT', 'BEEN', 'BEND', 'BENT', 'BEST', 'BETA', 'BITE', 'BRAT',
  'BRED', 'BUNK', 'BURN', 'BURP', 'BUTT', 'DAME', 'DAMP', 'DARE', 'DARK', 'DARN',
  'DART', 'DATA', 'DATE', 'DEAN', 'DEAR', 'DEBT', 'DIME', 'DINE', 'DIRT', 'DONE',
  'DRIP', 'DROP', 'DRUM', 'DUNK', 'DUST', 'EARN', 'EARS', 'EASE', 'EAST', 'EASY',
  'EDGE', 'EDIT', 'EMIT', 'ENDS', 'EURO', 'EVEN', 'EVER', 'GAIN', 'GAME', 'GANG',
  'GASP', 'GATE', 'GEAR', 'GENT', 'GERM', 'GIFT', 'GIST', 'GLAD', 'GLUE', 'GNAT',
  'GOAT', 'GOOD', 'GRAM', 'GRAN', 'GRAY', 'GREW', 'GRIN', 'GRIP', 'GRIT', 'GROW',
  'GUMS', 'GUST', 'GUTS', 'HAND', 'HANG', 'HARE', 'HARM', 'HART', 'HATE', 'HEAD',
  'HEAL', 'HEAP', 'HEAR', 'HEAT', 'HEED', 'HEEL', 'HEIR', 'HELD', 'HELL', 'HELP',
  'HERB', 'HERD', 'HERE', 'HERO', 'HIDE', 'HIGH', 'HIKE', 'HILL', 'HILT', 'HIND',
  'HINT', 'HIRE', 'HOLD', 'HOLE', 'HOME', 'HONE', 'HOOD', 'HOOK', 'HOOP', 'HOPE',
  'HORN', 'HOSE', 'HOST', 'HOUR', 'HUGE', 'HULL', 'HUMP', 'HUNG', 'HUNT', 'HURL',
  'HURT', 'IDEA', 'IDLE', 'IRON', 'ITEM', 'JADE', 'JAIL', 'JAMS', 'JARS', 'JAWS',
  'JAZZ', 'JEAN', 'JERK', 'JEST', 'JETS', 'JOIN', 'JOKE', 'JOLT', 'JUMP', 'JUNE',
  'JUNK', 'JURY', 'JUST', 'KEEN', 'KEEP', 'KELP', 'KEPT', 'KICK', 'KIDS', 'KILL',
  'KIND', 'KING', 'KISS', 'KITE', 'KNEE', 'KNEW', 'KNIT', 'KNOB', 'KNOT', 'KNOW',
  'LACE', 'LACK', 'LADY', 'LAID', 'LAKE', 'LAMB', 'LAME', 'LAMP', 'LAND', 'LANE',
  'LAPS', 'LARD', 'LARK', 'LASH', 'LASS', 'LAST', 'LATE', 'LAUD', 'LAWN', 'LAWS',
  'LAYS', 'LEAD', 'LEAF', 'LEAK', 'LEAN', 'LEAP', 'LEAR', 'LEFT', 'LEND', 'LENS',
  'LENT', 'LESS', 'LEST', 'LIAR', 'LICE', 'LICK', 'LIDS', 'LIES', 'LIFE', 'LIFT',
  'LIKE', 'LILT', 'LILY', 'LIMB', 'LIME', 'LIMP', 'LINE', 'LING', 'LINK', 'LINT',
  'LION', 'LIPS', 'LIST', 'LIVE', 'LOAD', 'LOAF', 'LOAN', 'LOBE', 'LOCK', 'LOFT',
  'LOGO', 'LOGS', 'LONE', 'LONG', 'LOOK', 'LOOM', 'LOOP', 'LOOT', 'LORD', 'LORE',
  'LOSE', 'LOSS', 'LOST', 'LOTS', 'LOUD', 'LOVE', 'LUCK', 'LUGE', 'LULL', 'LUMP',
  'LUNG', 'LURE', 'LURK', 'LUSH', 'LUST', 'LUTE', 'MADE', 'MAID', 'MAIL', 'MAIN',
  'MAKE', 'MALE', 'MALL', 'MALT', 'MAMA', 'MANE', 'MANS', 'MANY', 'MAPS', 'MARE',
  'MARK', 'MARS', 'MART', 'MASH', 'MASK', 'MASS', 'MAST', 'MATE', 'MATH', 'MATS',
  'MAUL', 'MAYO', 'MAZE', 'MEAD', 'MEAL', 'MEAN', 'MEAT', 'MEEK', 'MEET', 'MELD',
  'MELT', 'MEMO', 'MEND', 'MENU', 'MERE', 'MESH', 'MESS', 'MICA', 'MICE', 'MILD',
  'MILE', 'MILK', 'MILL', 'MIME', 'MIND', 'MINE', 'MINI', 'MINK', 'MINT', 'MIRE',
  'MISS', 'MIST', 'MITE', 'MITT', 'MOAN', 'MOAT', 'MOCK', 'MODE', 'MOLD', 'MOLE',
  'MOLT', 'MONK', 'MOOD', 'MOON', 'MOOR', 'MOOT', 'MOPE', 'MORE', 'MORN', 'MOSS',
  'MOST', 'MOTH', 'MOVE', 'MUCH', 'MUCK', 'MUFF', 'MUGS', 'MULE', 'MULL', 'MUMS',
  'MURK', 'MUSE', 'MUSH', 'MUSK', 'MUST', 'MUTE', 'MUTT', 'MYTH', 'NAGS', 'NAIL',
  'NAME', 'NAPE', 'NAPS', 'NAVY', 'NEAR', 'NEAT', 'NECK', 'NEED', 'NEON', 'NERD',
  'NEST', 'NETS', 'NEWS', 'NEWT', 'NEXT', 'NICE', 'NICK', 'NINE', 'NODE', 'NONE',
  'NOOK', 'NOON', 'NORM', 'NOSE', 'NOTE', 'NOUN', 'NUDE', 'NUKE', 'NUMB', 'NUTS',
  'OATH', 'OBEY', 'ODDS', 'ODOR', 'OFFS', 'OGRE', 'OILS', 'OILY', 'OKAY', 'OMEN',
  'OMIT', 'ONCE', 'ONES', 'ONLY', 'ONTO', 'OOZE', 'OPAL', 'OPEN', 'OPTS', 'ORAL',
  'ORBS', 'ORCA', 'ORES', 'OURS', 'OUST', 'OUTS', 'OVAL', 'OVEN', 'OVER', 'OWED',
  'OWES', 'OWLS', 'OWNS', 'PACE', 'PACK', 'PACT', 'PADS', 'PAGE', 'PAID', 'PAIL',
  'PAIN', 'PAIR', 'PALE', 'PALL', 'PALM', 'PALS', 'PANE', 'PANG', 'PANS', 'PANT',
  'PAPA', 'PARE', 'PARK', 'PART', 'PASS', 'PAST', 'PATE', 'PATH', 'PATS', 'PAVE',
  'PAWN', 'PAWS', 'PAYS', 'PEAK', 'PEAL', 'PEAR', 'PEAS', 'PEAT', 'PECK', 'PEED',
  'PEEK', 'PEEL', 'PEEP', 'PEER', 'PEGS', 'PELT', 'PEND', 'PENS', 'PENT', 'PEON',
  'PERK', 'PERM', 'PERT', 'PEST', 'PETS', 'PHEW', 'PICK', 'PIED', 'PIER', 'PIES',
  'PIGS', 'PIKE', 'PILE', 'PILL', 'PIMP', 'PINE', 'PING', 'PINK', 'PINS', 'PINT',
  'PIPE', 'PITS', 'PITY', 'PLAN', 'PLAY', 'PLEA', 'PLED', 'PLOD', 'PLOP', 'PLOT',
  'PLOW', 'PLOY', 'PLUG', 'PLUM', 'PLUS', 'PODS', 'POEM', 'POET', 'POKE', 'POLE',
  'POLL', 'POLO', 'POMP', 'POND', 'PONY', 'POOL', 'POOR', 'POPE', 'POPS', 'PORE',
  'PORK', 'PORN', 'PORT', 'POSE', 'POSH', 'POST', 'POSY', 'POTS', 'POUR', 'POUT',
  'PRAY', 'PREP', 'PREY', 'PRIG', 'PRIM', 'PROD', 'PROF', 'PROM', 'PROP', 'PROS',
  'PROW', 'PUBS', 'PUCK', 'PUFF', 'PUGS', 'PUKE', 'PULL', 'PULP', 'PUMA', 'PUMP',
  'PUNK', 'PUNS', 'PUNT', 'PUNY', 'PUPA', 'PUPS', 'PURE', 'PURL', 'PURR', 'PUSH',
  'PUSS', 'PUTS', 'PUTT', 'QUAD', 'QUAY', 'QUID', 'QUIT', 'QUIZ', 'RACE', 'RACK',
  'RAFT', 'RAGE', 'RAGS', 'RAID', 'RAIL', 'RAIN', 'RAJA', 'RAKE', 'RAMP', 'RAMS',
  'RANG', 'RANK', 'RANT', 'RAPE', 'RAPS', 'RAPT', 'RARE', 'RASH', 'RASP', 'RATE',
  'RATS', 'RAVE', 'RAYS', 'RAZE', 'READ', 'REAL', 'REAM', 'REAP', 'REAR', 'REDO',
  'REDS', 'REED', 'REEF', 'REEK', 'REEL', 'REIN', 'RELY', 'REND', 'RENT', 'REPS',
  'REST', 'RIBS', 'RICE', 'RICH', 'RICK', 'RIDE', 'RIDS', 'RIFE', 'RIFF', 'RIFT',
  'RIGS', 'RILE', 'RILL', 'RIME', 'RIMS', 'RIND', 'RING', 'RINK', 'RIOT', 'RIPE',
  'RIPS', 'RISE', 'RISK', 'RITE', 'ROAD', 'ROAM', 'ROAN', 'ROAR', 'ROBE', 'ROBS',
  'ROCK', 'RODE', 'RODS', 'ROES', 'ROLE', 'ROLL', 'ROMP', 'ROOF', 'ROOK', 'ROOM',
  'ROOT', 'ROPE', 'ROSE', 'ROSY', 'ROTE', 'ROTS', 'ROUT', 'ROVE', 'ROWS', 'RUBE',
  'RUBS', 'RUBY', 'RUCK', 'RUDE', 'RUED', 'RUES', 'RUFF', 'RUGS', 'RUIN', 'RULE',
  'RUMP', 'RUMS', 'RUNE', 'RUNG', 'RUNS', 'RUNT', 'RUSE', 'RUSH', 'RUSK', 'RUST',
  'RUTH', 'RUTS', 'SACK', 'SACS', 'SAFE', 'SAGA', 'SAGE', 'SAGS', 'SAID', 'SAIL',
  'SAKE', 'SALE', 'SALT', 'SAME', 'SAND', 'SANE', 'SANG', 'SANK', 'SANS', 'SAPS',
  'SARI', 'SASH', 'SASS', 'SATE', 'SAVE', 'SAWN', 'SAWS', 'SAYS', 'SCAB', 'SCAD',
  'SCAM', 'SCAN', 'SCAR', 'SCAT', 'SCOT', 'SCOW', 'SCUD', 'SCUM', 'SEAL', 'SEAM',
  'SEAR', 'SEAS', 'SEAT', 'SECT', 'SEED', 'SEEK', 'SEEM', 'SEEN', 'SEEP', 'SEER',
  'SEES', 'SELF', 'SELL', 'SEMI', 'SEND', 'SENT', 'SEPT', 'SERF', 'SETS', 'SEWN',
  'SEWS', 'SEXY', 'SHAD', 'SHAG', 'SHAH', 'SHAM', 'SHED', 'SHIM', 'SHIN', 'SHIP',
  'SHIV', 'SHOD', 'SHOE', 'SHOO', 'SHOP', 'SHOT', 'SHOW', 'SHUN', 'SHUT', 'SICK',
  'SIDE', 'SIFT', 'SIGH', 'SIGN', 'SILK', 'SILL', 'SILO', 'SILT', 'SINE', 'SING',
  'SINK', 'SINS', 'SIPS', 'SIRE', 'SIRS', 'SITE', 'SITS', 'SIZE', 'SKEW', 'SKID',
  'SKIM', 'SKIN', 'SKIP', 'SKIS', 'SKIT', 'SLAB', 'SLAG', 'SLAM', 'SLAP', 'SLAT',
  'SLAY', 'SLED', 'SLEW', 'SLID', 'SLIM', 'SLIP', 'SLIT', 'SLOB', 'SLOE', 'SLOG',
  'SLOP', 'SLOT', 'SLOW', 'SLUE', 'SLUG', 'SLUM', 'SLUR', 'SMOG', 'SMUG', 'SMUT',
  'SNAG', 'SNAP', 'SNIP', 'SNIT', 'SNOB', 'SNOT', 'SNOW', 'SNUB', 'SNUG', 'SOAK',
  'SOAP', 'SOAR', 'SOBS', 'SOCK', 'SODA', 'SODS', 'SOFA', 'SOFT', 'SOIL', 'SOLD',
  'SOLE', 'SOLO', 'SOME', 'SONG', 'SONS', 'SOON', 'SOOT', 'SOPS', 'SORE', 'SORT',
  'SOTS', 'SOUL', 'SOUP', 'SOUR', 'SOWN', 'SOWS', 'SOYA', 'SPAN', 'SPAR', 'SPAS',
  'SPAT', 'SPAY', 'SPEC', 'SPED', 'SPEW', 'SPIN', 'SPIT', 'SPOT', 'SPRY', 'SPUD',
  'SPUN', 'SPUR', 'STAB', 'STAG', 'STAR', 'STAT', 'STAY', 'STEM', 'STEP', 'STEW',
  'STIR', 'STOP', 'STOW', 'STUB', 'STUD', 'STUN', 'STYE', 'SUBS', 'SUCH', 'SUCK',
  'SUDS', 'SUED', 'SUES', 'SUET', 'SUIT', 'SULK', 'SUMO', 'SUMP', 'SUMS', 'SUNG',
  'SUNK', 'SUNS', 'SURE', 'SURF', 'SWAB', 'SWAG', 'SWAM', 'SWAN', 'SWAP', 'SWAT',
  'SWAY', 'SWIG', 'SWIM', 'SWOB', 'SWOP', 'SWUM', 'SYNC', 'TABS', 'TACK', 'TACO',
  'TACT', 'TAGS', 'TAIL', 'TAKE', 'TALC', 'TALE', 'TALK', 'TALL', 'TAME', 'TAMP',
  'TAMS', 'TANG', 'TANK', 'TANS', 'TAPE', 'TAPS', 'TARE', 'TARN', 'TARO', 'TARP',
  'TARS', 'TART', 'TASK', 'TAUT', 'TAXI', 'TEAK', 'TEAL', 'TEAM', 'TEAR', 'TEAS',
  'TEAT', 'TECH', 'TEED', 'TEEM', 'TEEN', 'TEES', 'TELL', 'TEMP', 'TEND', 'TENS',
  'TENT', 'TERM', 'TERN', 'TEST', 'TEXT', 'THAN', 'THAT', 'THAW', 'THEE', 'THEM',
  'THEN', 'THEO', 'THEW', 'THEY', 'THIN', 'THIS', 'THOU', 'THUD', 'THUG', 'THUS',
  'TICK', 'TICS', 'TIDE', 'TIDY', 'TIED', 'TIER', 'TIES', 'TIFF', 'TILE', 'TILL',
  'TILT', 'TIME', 'TINE', 'TING', 'TINS', 'TINT', 'TINY', 'TIPS', 'TIRE', 'TOAD',
  'TOED', 'TOES', 'TOFF', 'TOFU', 'TOGA', 'TOGS', 'TOIL', 'TOLD', 'TOLL', 'TOMB',
  'TOME', 'TOMS', 'TONE', 'TONG', 'TONS', 'TOOK', 'TOOL', 'TOOT', 'TOPS', 'TORE',
  'TORN', 'TORT', 'TORY', 'TOSS', 'TOTE', 'TOTS', 'TOUR', 'TOUT', 'TOWN', 'TOWS',
  'TOYS', 'TRAM', 'TRAP', 'TRAY', 'TREE', 'TREK', 'TREY', 'TRIG', 'TRIM', 'TRIO',
  'TRIP', 'TROD', 'TROT', 'TROW', 'TROY', 'TRUE', 'TSAR', 'TUBA', 'TUBE', 'TUBS',
  'TUCK', 'TUFT', 'TUGS', 'TULP', 'TUNA', 'TUNE', 'TUNS', 'TURD', 'TURF', 'TURK',
  'TURN', 'TUSH', 'TUSK', 'TUTU', 'TWIG', 'TWIN', 'TWIT', 'TWOS', 'TYKE', 'TYPE',
  'TYPO', 'UGLY', 'UNDO', 'UNIT', 'UNTO', 'UPON', 'URGE', 'URNS', 'USED', 'USER',
  'USES', 'VAIN', 'VALE', 'VAMP', 'VANE', 'VANS', 'VARY', 'VASE', 'VAST', 'VATS',
  'VEAL', 'VEER', 'VEIL', 'VEIN', 'VEND', 'VENT', 'VERB', 'VERT', 'VERY', 'VEST',
  'VETO', 'VETS', 'VIAL', 'VIBE', 'VICE', 'VIDE', 'VIED', 'VIES', 'VIEW', 'VILE',
  'VINE', 'VISA', 'VISE', 'VOID', 'VOLT', 'VOTE', 'VOWS', 'WADE', 'WADS', 'WAFT',
  'WAGE', 'WAGS', 'WAIF', 'WAIL', 'WAIT', 'WAKE', 'WALK', 'WALL', 'WAND', 'WANE',
  'WANT', 'WARD', 'WARE', 'WARM', 'WARN', 'WARP', 'WARS', 'WART', 'WARY', 'WASH',
  'WASP', 'WATT', 'WAVE', 'WAVY', 'WAXY', 'WAYS', 'WEAK', 'WEAL', 'WEAN', 'WEAR',
  'WEBS', 'WEDS', 'WEED', 'WEEK', 'WEEP', 'WELD', 'WELL', 'WELT', 'WEND', 'WENT',
  'WEPT', 'WERE', 'WEST', 'WETS', 'WHAM', 'WHAT', 'WHEE', 'WHEN', 'WHET', 'WHEW',
  'WHEY', 'WHIM', 'WHIP', 'WHIR', 'WHIT', 'WHIZ', 'WHOA', 'WHOM', 'WHOP', 'WICK',
  'WIDE', 'WIFE', 'WIGS', 'WILD', 'WILE', 'WILL', 'WILT', 'WILY', 'WIMP', 'WIND',
  'WINE', 'WING', 'WINK', 'WINS', 'WIPE', 'WIRE', 'WIRY', 'WISE', 'WISH', 'WISP',
  'WIST', 'WITS', 'WOES', 'WOKE', 'WOLF', 'WOMB', 'WONT', 'WOOD', 'WOOF', 'WOOL',
  'WOOS', 'WORD', 'WORE', 'WORK', 'WORM', 'WORN', 'WORT', 'WOVE', 'WREN', 'WRIT',
  'YACK', 'YAKS', 'YAMS', 'YANK', 'YAPS', 'YARD', 'YARN', 'YAWL', 'YAWN', 'YAWP',
  'YAWS', 'YEAH', 'YEAR', 'YEAS', 'YELL', 'YELP', 'YENS', 'YEWS', 'YOGA', 'YOGI',
  'YOKE', 'YOLK', 'YORE', 'YOUR', 'YOWL', 'YOWS', 'YUCK', 'YULE', 'YURT', 'ZANY',
  'ZAPS', 'ZEAL', 'ZEBU', 'ZEDS', 'ZERO', 'ZEST', 'ZETA', 'ZIGS', 'ZINC', 'ZING',
  'ZIPS', 'ZITI', 'ZONE', 'ZOOM', 'ZOOS',
  // 5-6 letter common words that can appear on the grid
  'AMINE', 'ANIME', 'BATTY', 'BERRY', 'BETTY', 'BRUTE', 'BURNT', 'BUTTE', 'DANDY',
  'DIRTY', 'DITTY', 'DRYAD', 'MANNA', 'MARRY', 'MATTE', 'MERRY', 'MINER', 'MINES',
  'MIRTH', 'MUDDY', 'MUMMY', 'NANNY', 'NATTY', 'NIGHT', 'NUTTY', 'PARTY', 'PATSY',
  'PETTY', 'PUDGY', 'PUREE', 'PURER', 'PUTTY', 'RAINY', 'RANGY', 'RATTY', 'READY',
  'REBUT', 'RETRY', 'RUDDY', 'RUNNY', 'SANGS', 'SASSY', 'SAUCY', 'SEAMY', 'SIGMA',
  'SINGE', 'SINGS', 'SUNNY', 'TANGY', 'TARDY', 'TASTY', 'TEDDY', 'TERRA', 'TERRY',
  'TIGER', 'TIMID', 'TINNY', 'TODAY', 'TRAIN', 'TRITE', 'TRUER', 'TUMMY', 'TUNER',
  'TUTOR', 'UPPER', 'UTTER', 'YUMMY', 'JUNKY', 'MINKS', 'MINTS', 'MISTY', 'MOODY',
  'MYRRH', 'NERVE', 'NYMPH', 'PANSY', 'PANTY', 'PARRY', 'PENNY', 'PERKY', 'PERRY',
  'PETAL', 'PETRI', 'PINEY', 'PINKY', 'PINTY', 'PRIDE', 'PRIMA', 'PRIME', 'PRINT',
  'PRISM', 'PRUDE', 'PRUNE', 'PURGE', 'PURSE', 'RABID', 'RADAR', 'RADII', 'RADIO',
  'BAND', 'BANE', 'BANG', 'BASS', 'BEAD', 'BEAM', 'BEAT', 'BEET', 'BETS', 'BLUE',
  'BUGS', 'COOL', 'DEAD', 'GLOW', 'GOLD', 'GUMS', 'HAIR', 'HEAD', 'HUGS', 'KOOK', 'LEAD', 'MEAD', 'MEAT', 'MUGS',
  'NEAT', 'PULE', 'READ', 'RUGS', 'SANG', 'SEAM', 'SEAT', 'SUNG', 'TANG', 'TEAM',
  'TUBE', 'TUBS', 'TUGS', 'YAMS',
]);

export function isSameStrandsCoord(a: StrandsCoord, b: StrandsCoord): boolean {
  return a[0] === b[0] && a[1] === b[1];
}

export function areStrandsCellsAdjacent(a: StrandsCoord, b: StrandsCoord): boolean {
  const dr = Math.abs(a[0] - b[0]);
  const dc = Math.abs(a[1] - b[1]);
  return (dr > 0 || dc > 0) && dr <= 1 && dc <= 1;
}

export function doStrandsSegmentsCross(
  a1: StrandsCoord,
  a2: StrandsCoord,
  b1: StrandsCoord,
  b2: StrandsCoord
): boolean {
  const isDiagA = Math.abs(a1[0] - a2[0]) === 1 && Math.abs(a1[1] - a2[1]) === 1;
  const isDiagB = Math.abs(b1[0] - b2[0]) === 1 && Math.abs(b1[1] - b2[1]) === 1;
  if (!isDiagA || !isDiagB) return false;

  const sameSquare =
    Math.min(a1[0], a2[0]) === Math.min(b1[0], b2[0]) &&
    Math.min(a1[1], a2[1]) === Math.min(b1[1], b2[1]);
  if (!sameSquare) return false;

  // Opposite diagonals on the same 2x2 square cross iff endpoints don't match
  const aKey1 = `${a1[0]},${a1[1]}`;
  const aKey2 = `${a2[0]},${a2[1]}`;
  const bKey1 = `${b1[0]},${b1[1]}`;
  const bKey2 = `${b2[0]},${b2[1]}`;
  return (aKey1 !== bKey1 && aKey1 !== bKey2) || (aKey2 !== bKey1 && aKey2 !== bKey2);
}

export function canExtendStrandsPath(
  activePath: StrandsCoord[],
  nextCell: StrandsCoord,
  solvedPaths: StrandsCoord[][] = []
): boolean {
  if (activePath.length === 0) return true;
  const last = activePath[activePath.length - 1];
  if (!areStrandsCellsAdjacent(last, nextCell)) return false;
  if (activePath.some(([r, c]) => r === nextCell[0] && c === nextCell[1])) return false;

  // Cannot cross own active path
  for (let i = 0; i < activePath.length - 1; i++) {
    if (doStrandsSegmentsCross(last, nextCell, activePath[i], activePath[i + 1])) {
      return false;
    }
  }

  // Cannot enter an already-solved cell or cross any already-solved word's path
  for (const sp of solvedPaths) {
    if (sp.some((c) => isSameStrandsCoord(c, nextCell))) {
      return false;
    }
    for (let i = 0; i < sp.length - 1; i++) {
      if (doStrandsSegmentsCross(last, nextCell, sp[i], sp[i + 1])) {
        return false;
      }
    }
  }

  return true;
}

export function stepStrandsDragPath(
  currentPath: StrandsCoord[],
  hitCell: StrandsCoord,
  solvedPaths: StrandsCoord[][] = []
): { nextPath: StrandsCoord[]; action: 'none' | 'extend' | 'backtrack' } {
  const existingIdx = currentPath.findIndex((c) => isSameStrandsCoord(c, hitCell));
  if (existingIdx === currentPath.length - 1) {
    return { nextPath: currentPath, action: 'none' };
  }
  if (existingIdx >= 0 && existingIdx === currentPath.length - 2) {
    return { nextPath: currentPath.slice(0, -1), action: 'backtrack' };
  }
  if (existingIdx >= 0) {
    return { nextPath: currentPath, action: 'none' };
  }
  if (currentPath.length > 0 && canExtendStrandsPath(currentPath, hitCell, solvedPaths)) {
    return { nextPath: [...currentPath, hitCell], action: 'extend' };
  }
  return { nextPath: currentPath, action: 'none' };
}

export function stepStrandsTapPath(
  currentPath: StrandsCoord[],
  cell: StrandsCoord,
  solvedPaths: StrandsCoord[][] = []
): {
  nextPath: StrandsCoord[];
  action: 'start' | 'extend' | 'backtrack' | 'tap-last' | 'restart';
} {
  if (currentPath.length === 0) {
    return { nextPath: [cell], action: 'start' };
  }
  const existingIdx = currentPath.findIndex((c) => isSameStrandsCoord(c, cell));
  if (existingIdx === currentPath.length - 1) {
    return { nextPath: currentPath, action: 'tap-last' };
  }
  if (existingIdx >= 0) {
    return { nextPath: currentPath.slice(0, existingIdx + 1), action: 'backtrack' };
  }
  if (canExtendStrandsPath(currentPath, cell, solvedPaths)) {
    return { nextPath: [...currentPath, cell], action: 'extend' };
  }
  return { nextPath: [cell], action: 'restart' };
}

export function getWordFromStrandsPath(
  path: StrandsCoord[],
  grid: string[][]
): string {
  return path.map(([r, c]) => grid[r]?.[c] ?? '').join('').toUpperCase();
}

export function isValidStrandsPath(
  path: StrandsCoord[],
  grid: string[][]
): boolean {
  if (path.length === 0) return false;
  const seen = new Set<string>();
  for (let i = 0; i < path.length; i++) {
    const [r, c] = path[i];
    if (r < 0 || r >= grid.length || c < 0 || c >= (grid[0]?.length ?? 0)) {
      return false;
    }
    const key = `${r},${c}`;
    if (seen.has(key)) return false;
    seen.add(key);
    if (i > 0) {
      if (!areStrandsCellsAdjacent(path[i - 1], path[i])) {
        return false;
      }
      for (let j = 0; j < i - 1; j++) {
        if (doStrandsSegmentsCross(path[i - 1], path[i], path[j], path[j + 1])) {
          return false;
        }
      }
    }
  }
  return true;
}

export function sameStrandsCellSet(a: StrandsCoord[], b: StrandsCoord[]): boolean {
  if (a.length !== b.length) return false;
  const setA = new Set(a.map(([r, c]) => `${r},${c}`));
  return b.every(([r, c]) => setA.has(`${r},${c}`));
}

export type StrandsSubmissionResult =
  | { kind: 'theme'; wordObj: StrandsWord }
  | { kind: 'non-theme'; word: string }
  | { kind: 'error'; message: 'Too short' | 'Already found' | 'Not in word list' };

export function evaluateStrandsSubmission(
  path: StrandsCoord[],
  puzzle: StrandsPuzzle,
  foundThemeWords: string[],
  foundNonThemeWords: string[]
): StrandsSubmissionResult {
  if (!isValidStrandsPath(path, puzzle.grid) || path.length < 4) {
    return { kind: 'error', message: 'Too short' };
  }

  const word = getWordFromStrandsPath(path, puzzle.grid);
  const foundThemeSet = new Set(foundThemeWords.map((w) => w.toUpperCase()));
  const foundNonThemeSet = new Set(foundNonThemeWords.map((w) => w.toUpperCase()));

  // Check theme word + exact cell-set match before non-theme history so finding a
  // homograph on different tiles never soft-locks the real theme word.
  const matchedTheme = puzzle.words.find(
    (w) => w.word.toUpperCase() === word && sameStrandsCellSet(path, w.path)
  );
  if (matchedTheme) {
    if (foundThemeSet.has(word)) {
      return { kind: 'error', message: 'Already found' };
    }
    return { kind: 'theme', wordObj: matchedTheme };
  }

  if (foundThemeSet.has(word) || foundNonThemeSet.has(word)) {
    return { kind: 'error', message: 'Already found' };
  }

  if (COMMON_NON_THEME_WORDS.has(word) || WORDLE_DICTIONARY.has(word)) {
    return { kind: 'non-theme', word };
  }

  return { kind: 'error', message: 'Not in word list' };
}
