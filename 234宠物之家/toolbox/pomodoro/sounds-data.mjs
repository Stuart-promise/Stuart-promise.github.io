// Complete 89 ambient sounds catalog from remvze/moodist (MIT) with Chinese localization

export const CATEGORIES = [
  { id: 'all',       label: '全部' },
  { id: 'active',    label: '已开启' },
  { id: 'rain',      label: '雨声' },
  { id: 'nature',    label: '自然' },
  { id: 'places',    label: '场所' },
  { id: 'things',    label: '事物' },
  { id: 'animals',   label: '动物' },
  { id: 'transport', label: '交通' },
  { id: 'urban',     label: '城市' },
  { id: 'noise',     label: '噪音' },
  { id: 'binaural',  label: '双耳节拍' }
];

export const CATEGORY_LABELS = Object.fromEntries(CATEGORIES.map(c => [c.id, c.label]));

export const SOUNDS = [
  // Rain (8)
  { id: 'light-rain',       category: 'rain', label: '细雨',       en: 'Light Rain',       src: './sounds/rain/light-rain.mp3' },
  { id: 'heavy-rain',       category: 'rain', label: '大雨',       en: 'Heavy Rain',       src: './sounds/rain/heavy-rain.mp3' },
  { id: 'thunder',          category: 'rain', label: '雷声',       en: 'Thunder',          src: './sounds/rain/thunder.mp3' },
  { id: 'rain-on-window',   category: 'rain', label: '窗外雨声',   en: 'Rain on Window',   src: './sounds/rain/rain-on-window.mp3' },
  { id: 'rain-on-car-roof', category: 'rain', label: '车顶落雨',   en: 'Rain on Car Roof', src: './sounds/rain/rain-on-car-roof.mp3' },
  { id: 'rain-on-umbrella', category: 'rain', label: '雨打伞面',   en: 'Rain on Umbrella', src: './sounds/rain/rain-on-umbrella.mp3' },
  { id: 'rain-on-tent',     category: 'rain', label: '帐篷听雨',   en: 'Rain on Tent',     src: './sounds/rain/rain-on-tent.mp3' },
  { id: 'rain-on-leaves',   category: 'rain', label: '雨打树叶',   en: 'Rain on Leaves',   src: './sounds/rain/rain-on-leaves.mp3' },

  // Nature (12)
  { id: 'campfire',       category: 'nature', label: '篝火',       en: 'Campfire',       src: './sounds/nature/campfire.mp3' },
  { id: 'wind-in-trees',  category: 'nature', label: '林间风声',   en: 'Wind in Trees',  src: './sounds/nature/wind-in-trees.mp3' },
  { id: 'river',          category: 'nature', label: '溪流',       en: 'River',          src: './sounds/nature/river.mp3' },
  { id: 'waves',          category: 'nature', label: '海浪',       en: 'Waves',          src: './sounds/nature/waves.mp3' },
  { id: 'wind',           category: 'nature', label: '微风',       en: 'Wind',           src: './sounds/nature/wind.mp3' },
  { id: 'howling-wind',   category: 'nature', label: '呼啸狂风',   en: 'Howling Wind',   src: './sounds/nature/howling-wind.mp3' },
  { id: 'waterfall',      category: 'nature', label: '瀑布',       en: 'Waterfall',      src: './sounds/nature/waterfall.mp3' },
  { id: 'droplets',       category: 'nature', label: '水滴',       en: 'Droplets',       src: './sounds/nature/droplets.mp3' },
  { id: 'jungle',         category: 'nature', label: '热带丛林',   en: 'Jungle',         src: './sounds/nature/jungle.mp3' },
  { id: 'walk-in-snow',   category: 'nature', label: '踏雪步声',   en: 'Walk in Snow',   src: './sounds/nature/walk-in-snow.mp3' },
  { id: 'walk-on-leaves', category: 'nature', label: '踩踏落叶',   en: 'Walk on Leaves', src: './sounds/nature/walk-on-leaves.mp3' },
  { id: 'walk-on-gravel', category: 'nature', label: '碎石脚步',   en: 'Walk on Gravel', src: './sounds/nature/walk-on-gravel.mp3' },

  // Places (16)
  { id: 'library',           category: 'places', label: '图书馆',     en: 'Library',           src: './sounds/places/library.mp3' },
  { id: 'cafe',              category: 'places', label: '咖啡馆',     en: 'Cafe',              src: './sounds/places/cafe.mp3' },
  { id: 'office',            category: 'places', label: '办公室',     en: 'Office',            src: './sounds/places/office.mp3' },
  { id: 'night-village',     category: 'places', label: '静谧夜村',   en: 'Night Village',     src: './sounds/places/night-village.mp3' },
  { id: 'temple',            category: 'places', label: '古寺禅意',   en: 'Temple',            src: './sounds/places/temple.mp3' },
  { id: 'church',            category: 'places', label: '教堂回响',   en: 'Church',            src: './sounds/places/church.mp3' },
  { id: 'underwater',        category: 'places', label: '深海水下',   en: 'Underwater',        src: './sounds/places/underwater.mp3' },
  { id: 'laboratory',        category: 'places', label: '实验室',     en: 'Laboratory',        src: './sounds/places/laboratory.mp3' },
  { id: 'restaurant',        category: 'places', label: '餐厅',       en: 'Restaurant',        src: './sounds/places/restaurant.mp3' },
  { id: 'crowded-bar',       category: 'places', label: '热闹酒馆',   en: 'Crowded Bar',       src: './sounds/places/crowded-bar.mp3' },
  { id: 'subway-station',    category: 'places', label: '地铁站',     en: 'Subway Station',    src: './sounds/places/subway-station.mp3' },
  { id: 'airport',           category: 'places', label: '机场候机',   en: 'Airport',           src: './sounds/places/airport.mp3' },
  { id: 'supermarket',       category: 'places', label: '超市',       en: 'Supermarket',       src: './sounds/places/supermarket.mp3' },
  { id: 'laundry-room',      category: 'places', label: '洗衣房',     en: 'Laundry Room',      src: './sounds/places/laundry-room.mp3' },
  { id: 'carousel',          category: 'places', label: '旋转木马',   en: 'Carousel',          src: './sounds/places/carousel.mp3' },
  { id: 'construction-site', category: 'places', label: '建筑工地',   en: 'Construction Site', src: './sounds/places/construction-site.mp3' },

  // Things (16)
  { id: 'paper',             category: 'things', label: '翻书纸张',   en: 'Paper',             src: './sounds/things/paper.mp3' },
  { id: 'keyboard',          category: 'things', label: '键盘敲击',   en: 'Keyboard',          src: './sounds/things/keyboard.mp3' },
  { id: 'typewriter',        category: 'things', label: '老式打字机', en: 'Typewriter',        src: './sounds/things/typewriter.mp3' },
  { id: 'clock',             category: 'things', label: '时钟滴答',   en: 'Clock',             src: './sounds/things/clock.mp3' },
  { id: 'wind-chimes',       category: 'things', label: '清脆风铃',   en: 'Wind Chimes',       src: './sounds/things/wind-chimes.mp3' },
  { id: 'singing-bowl',      category: 'things', label: '颂钵冥想',   en: 'Singing Bowl',      src: './sounds/things/singing-bowl.mp3' },
  { id: 'vinyl-effect',      category: 'things', label: '黑胶唱片',   en: 'Vinyl Effect',      src: './sounds/things/vinyl-effect.mp3' },
  { id: 'ceiling-fan',       category: 'things', label: '吊扇微风',   en: 'Ceiling Fan',       src: './sounds/things/ceiling-fan.mp3' },
  { id: 'boiling-water',     category: 'things', label: '炉水沸腾',   en: 'Boiling Water',     src: './sounds/things/boiling-water.mp3' },
  { id: 'bubbles',           category: 'things', label: '气泡咕噜',   en: 'Bubbles',           src: './sounds/things/bubbles.mp3' },
  { id: 'windshield-wipers', category: 'things', label: '雨刷摆动',   en: 'Windshield Wipers', src: './sounds/things/windshield-wipers.mp3' },
  { id: 'slide-projector',   category: 'things', label: '老放映机',   en: 'Slide Projector',   src: './sounds/things/slide-projector.mp3' },
  { id: 'tuning-radio',      category: 'things', label: '调频收音机', en: 'Tuning Radio',      src: './sounds/things/tuning-radio.mp3' },
  { id: 'morse-code',        category: 'things', label: '摩尔斯电码', en: 'Morse Code',        src: './sounds/things/morse-code.mp3' },
  { id: 'washing-machine',   category: 'things', label: '洗衣机',     en: 'Washing Machine',   src: './sounds/things/washing-machine.mp3' },
  { id: 'dryer',             category: 'things', label: '烘干机',     en: 'Dryer',             src: './sounds/things/dryer.mp3' },

  // Animals (16)
  { id: 'birds',        category: 'animals', label: '林间鸟鸣', en: 'Birds',        src: './sounds/animals/birds.mp3' },
  { id: 'crickets',     category: 'animals', label: '夏夜蟋蟀', en: 'Crickets',     src: './sounds/animals/crickets.mp3' },
  { id: 'cat-purring',  category: 'animals', label: '猫咪呼噜', en: 'Cat Purring',  src: './sounds/animals/cat-purring.mp3' },
  { id: 'owl',          category: 'animals', label: '猫头鹰',   en: 'Owl',          src: './sounds/animals/owl.mp3' },
  { id: 'frog',         category: 'animals', label: '蛙声一片', en: 'Frog',         src: './sounds/animals/frog.mp3' },
  { id: 'seagulls',     category: 'animals', label: '海鸥',     en: 'Seagulls',     src: './sounds/animals/seagulls.mp3' },
  { id: 'whale',        category: 'animals', label: '深海鲸歌', en: 'Whale',        src: './sounds/animals/whale.mp3' },
  { id: 'wolf',         category: 'animals', label: '远山狼嚎', en: 'Wolf',         src: './sounds/animals/wolf.mp3' },
  { id: 'crows',        category: 'animals', label: '乌鸦',     en: 'Crows',        src: './sounds/animals/crows.mp3' },
  { id: 'woodpecker',   category: 'animals', label: '啄木鸟',   en: 'Woodpecker',   src: './sounds/animals/woodpecker.mp3' },
  { id: 'beehive',      category: 'animals', label: '蜂巢嗡嗡', en: 'Beehive',      src: './sounds/animals/beehive.mp3' },
  { id: 'dog-barking',  category: 'animals', label: '犬吠',     en: 'Dog Barking',  src: './sounds/animals/dog-barking.mp3' },
  { id: 'horse-gallop', category: 'animals', label: '骏马奔腾', en: 'Horse Gallop', src: './sounds/animals/horse-gallop.mp3' },
  { id: 'chickens',     category: 'animals', label: '农舍鸡鸣', en: 'Chickens',     src: './sounds/animals/chickens.mp3' },
  { id: 'cows',         category: 'animals', label: '牧场牛哞', en: 'Cows',         src: './sounds/animals/cows.mp3' },
  { id: 'sheep',        category: 'animals', label: '草原羊群', en: 'Sheep',        src: './sounds/animals/sheep.mp3' },

  // Transport (6)
  { id: 'inside-a-train', category: 'transport', label: '火车车厢', en: 'Inside a Train', src: './sounds/transport/inside-a-train.mp3' },
  { id: 'train',          category: 'transport', label: '铁轨列车', en: 'Train',          src: './sounds/transport/train.mp3' },
  { id: 'airplane',       category: 'transport', label: '飞机客舱', en: 'Airplane',       src: './sounds/transport/airplane.mp3' },
  { id: 'sailboat',       category: 'transport', label: '扬帆海行', en: 'Sailboat',       src: './sounds/transport/sailboat.mp3' },
  { id: 'rowing-boat',    category: 'transport', label: '木舟划桨', en: 'Rowing Boat',    src: './sounds/transport/rowing-boat.mp3' },
  { id: 'submarine',      category: 'transport', label: '深潜艇舱', en: 'Submarine',      src: './sounds/transport/submarine.mp3' },

  // Urban (7)
  { id: 'highway',         category: 'urban', label: '高速车流', en: 'Highway',         src: './sounds/urban/highway.mp3' },
  { id: 'road',            category: 'urban', label: '城市街道', en: 'Road',            src: './sounds/urban/road.mp3' },
  { id: 'busy-street',     category: 'urban', label: '繁华街区', en: 'Busy Street',     src: './sounds/urban/busy-street.mp3' },
  { id: 'traffic',         category: 'urban', label: '路口交通', en: 'Traffic',         src: './sounds/urban/traffic.mp3' },
  { id: 'crowd',           category: 'urban', label: '人潮细语', en: 'Crowd',           src: './sounds/urban/crowd.mp3' },
  { id: 'fireworks',       category: 'urban', label: '夜空烟花', en: 'Fireworks',       src: './sounds/urban/fireworks.mp3' },
  { id: 'ambulance-siren', category: 'urban', label: '远方警笛', en: 'Ambulance Siren', src: './sounds/urban/ambulance-siren.mp3' },

  // Noise (3)
  { id: 'white-noise', category: 'noise', label: '白噪音', en: 'White Noise', src: './sounds/noise/white-noise.wav' },
  { id: 'pink-noise',  category: 'noise', label: '粉红噪音', en: 'Pink Noise', src: './sounds/noise/pink-noise.wav' },
  { id: 'brown-noise', category: 'noise', label: '褐噪音', en: 'Brown Noise', src: './sounds/noise/brown-noise.wav' },

  // Binaural (5)
  { id: 'binaural-alpha', category: 'binaural', label: 'α 放松专注波', en: 'Alpha Binaural', src: './sounds/binaural/binaural-alpha.wav' },
  { id: 'binaural-beta',  category: 'binaural', label: 'β 清醒思考波', en: 'Beta Binaural',  src: './sounds/binaural/binaural-beta.wav' },
  { id: 'binaural-theta', category: 'binaural', label: 'θ 灵感冥想波', en: 'Theta Binaural', src: './sounds/binaural/binaural-theta.wav' },
  { id: 'binaural-delta', category: 'binaural', label: 'δ 深度舒缓波', en: 'Delta Binaural', src: './sounds/binaural/binaural-delta.wav' },
  { id: 'binaural-gamma', category: 'binaural', label: 'γ 高频聚焦波', en: 'Gamma Binaural', src: './sounds/binaural/binaural-gamma.wav' }
];

export const SOUND_MAP = new Map(SOUNDS.map(s => [s.id, s]));

export const PRESETS = [
  {
    id: 'library-study',
    label: '深夜自习室',
    mix: { library: 0.52, paper: 0.35, 'rain-on-window': 0.42, clock: 0.18 }
  },
  {
    id: 'rainy-fireplace',
    label: '雨夜壁炉',
    mix: { campfire: 0.58, 'light-rain': 0.48, thunder: 0.28 }
  },
  {
    id: 'forest-breeze',
    label: '林间微风',
    mix: { 'wind-in-trees': 0.55, river: 0.42, birds: 0.3 }
  },
  {
    id: 'cafe-afternoon',
    label: '咖啡馆午后',
    mix: { cafe: 0.52, keyboard: 0.28, 'light-rain': 0.34 }
  },
  {
    id: 'night-train',
    label: '夜行绿皮车',
    mix: { 'inside-a-train': 0.55, 'rain-on-window': 0.38 }
  },
  {
    id: 'deep-focus',
    label: '深度降噪',
    mix: { 'brown-noise': 0.45, 'binaural-alpha': 0.25 }
  }
];
