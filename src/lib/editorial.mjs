import { imageUrl, readings } from './data.mjs';

export { readings };
export const artwork = (name) => imageUrl('/universe/' + name + '.webp');
export const cinemaPicture = (id, small=false) => imageUrl('/cinema/' + (small?'small/':'') + id + '.webp');
export const eraNames = ['序幕','红岸','危机','威慑','威慑后与广播','掩体','银河','时间之外'];
export const romans = ['Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ','Ⅵ','Ⅶ','Ⅷ'];
const images = {
  byzantium:'magic-in-constantinople',
  observatory:'station-check universe-flicker family-visit scientists-deaths negative-control listener-warning listener-room listener-judgment wake curse-light space-command-born',
  trisolaris:'three-body-game calendar-fire mozi-model triple-sun human-computer great-tear game-expedition second-armada',
  sophon:'sophon-thread sophon-eye sophon-workshop sophon-pairs sophon-blockade proton-news thought-stamp faith-office hines-sign poison-water',
  'voyage-sun':'sun-noise jovian-echo mercury solar-jam snow-engineering oil',
  'red-coast':'earth-portrait no-remorse shao-stage ye-zhetai red-coast-foundation ruins locusts',
  'voyage-moon':'life-option yang-last surface australia fraisse blindness sight',
  canal:'gu-zheng-operation canal-choice second-red-coast transparent-mind three-branches tang-yard',
  treecity:'tree-city future-city reunion-shi killer great-ravine',
  bridge:'war-room pdc-limits wall-breakers command-transfer two-survivors stellar-vote bronze-home bronze-trial schneider-warning cabin hunter ballot star-ring-city surrender',
  lightsail:'sail-route brain-cargo seed-bag interruption hospital star-market hu-gift yun-tianming-chengxin ladder-plan pia wake-ban lagrange-farewell hidden-engine cheng-xin-escape star-voyage',
  droplet:'droplet-arrival capture droplet-massacre two-flee',
  ice:'ant luo-ji-ye-wenjie luo-ji-idyll family-sleep tyler-lake ice-lake life-switch luo-ji-deterrence old-listener',
  handover:'deterrence-grid cheng-xin-awake wade-shot candidates sword-election handover-clock deterrence-failure lost-world tea reunion lamps',
  ring:'four-d-fragment ring-graveyard puddle light-two light-one',
  galaxy:'star-market curse-broadcast dark-forest-confirmed four-worlds safe-message light-hit trisolaris-destroyed message-arrives',
  fable:'fairy-tales painting sailor deep-prince decode',
  shelter:'three-paths warning-post shelter-era-begins asia-one collider wake-ring',
  web:'cleaner home-front cosmic-wars zero-path two-clocks returner-return languages',
  foil:'outer-paper paper-test singer-two-dimensional roji-final-stand flat-earth split-sky folded-home',
  blue:'galaxy-era-meeting third-world gray-planet coming-home death-lines sixteen-days stone',
  ecosphere:'pocket-farm mini-universe bottle universe-restart',
};
export const eventArt = {
  ...Object.fromEntries(Object.entries(images).flatMap(([key,ids])=>ids.split(' ').map(id=>[id,key]))),
  'three-body-game':'trisolaris', 'solar-amplifier-launch':'red-coast', 'trisolaran-reply':'trisolaris',
  'sophon-blockade':'sophon', 'gu-zheng-operation':'canal', 'ice-lake':'ice',
  'deterrence-failure':'handover', 'ladder-plan':'lightsail', 'zhang-beihai-escape':'bridge',
  'droplet-massacre':'droplet', 'four-d-fragment':'ring', 'singer-two-dimensional':'foil',
  'death-lines':'blue', 'universe-restart':'ecosphere',
};

export function relatedReadings(type, id) {
  return readings.filter(r => Array.isArray(r[type]) ? r[type].includes(id) : r[type] === id);
}
