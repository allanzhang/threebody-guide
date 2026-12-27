import { imageUrl, readings } from './data.mjs';

export { readings };
export const artwork = (name) => imageUrl('/universe/' + name + '.webp');
export const eraNames = ['序幕','红岸','危机','威慑','广播','掩体','银河','时间之外'];
export const romans = ['Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ','Ⅵ','Ⅶ','Ⅷ'];
export const eventArt = {
  'three-body-game':'observatory', 'solar-amplifier-launch':'red-coast', 'trisolaran-reply':'trisolaris',
  'sophon-blockade':'sophon', 'gu-zheng-operation':'canal', 'ice-lake':'ice',
  'deterrence-failure':'handover', 'ladder-plan':'lightsail', 'zhang-beihai-escape':'bridge',
  'droplet-massacre':'droplet', 'four-d-fragment':'ring', 'singer-two-dimensional':'foil',
  'death-lines':'blue', 'universe-restart':'ecosphere',
};

const topics = {
  'observatory':['three-body-game','human-column-computer','chaotic-era','dehydration','transit','chaos'],
  'red-coast':['red-coast','solar-amplifier','radio-telescope','do-not-answer','eto','salvation-faction','arrival-faction','survivor-faction','scientific-boundary'],
  'ice':['dark-forest','suspect-chain','cosmic-sociology','tech-explosion','wall-breaker','face-wall-plan','dark-forest-strike','snow-project'],
  'handover':['deterrence','sword-holder','deterrence-game'],
  'droplet':['droplet','droplet-massacre','strong-force','deep-sea-state','human-fleet','fleet-international'],
  'foil':['two-dimensional-foil','dimensional-reduction','solar-system-2d','singer','shelter-plan','civilization-museum'],
  'ring':['four-d-fragment','dimensions','dark-ring','black-hole','event-horizon','singularity'],
  'ecosphere':['ecosphere','return-to-zero','returner','mini-universe','entropy-heat-death'],
  'blue':['blue-planet','time-dilation','death-line','black-domain','slow-mist','fairy-tales'],
  'lightsail':['ladder-plan','light-speed','light-year','lightspeed-ship','curvature-drive','star-ring-ship'],
  'canal':['nanofiber','nanomaterials','gu-zheng-operation','judgment-day'],
  'sophon':['sophon','sophon-project','ghost-countdown','particle-collider','universe-flicker','proton-nucleus'],
  'bridge':['natural-selection','bronze-age','exodus-thought','reinforcement-future'],
  'fleet':['star-fleet-civilization','blue-space','universal-gravity','dark-battle','trisolaran-fleet','second-fleet','gravity-broadcast'],
};
export function conceptArt(item) {
  return Object.keys(topics).find(key => topics[key].includes(item.id)) ||
    ({astro:'galaxy', physics:'sophon', tech:'fleet', org:'trisolaris', law:'trisolaris'})[item.group];
}
export function relatedReadings(type, id) {
  return readings.filter(r => Array.isArray(r[type]) ? r[type].includes(id) : r[type] === id);
}
