import { CANDLE_POINT, DISTRICT_RADIUS, LAMP_POINTS, SPAWN_POINT, mapAnchor } from '../district-layout.js';
import { HIDDEN_LAMP_POINT } from './exploration-config.js';

export const PLANET_RADIUS = DISTRICT_RADIUS;
export const SAVE_KEY = 'sakura-lantern-district-d-save-v1';
export const QA_SAVE_KEY = 'sakura-lantern-district-d-qa-save-v1';
export const INTERACTION_DISTANCE = 2.2;
export const SPAWN = Object.freeze({ ...mapAnchor(SPAWN_POINT), bearing: 90 });
export const STARTER_CANDLE = Object.freeze({ id: 'starter-candle', label: '拾起春烛', ...mapAnchor(CANDLE_POINT), height: .65 });
export const DISTRICTS = Object.freeze([
  { id: 'river', name: '河畔桥头', ...mapAnchor(LAMP_POINTS['river-1']) },
  { id: 'market', name: '花见商店街', ...mapAnchor(LAMP_POINTS['market-1']) },
  { id: 'garden', name: '樱林祭典小院', ...mapAnchor(LAMP_POINTS['garden-1']) },
  { id: 'shrine', name: '桜守神社', ...mapAnchor(LAMP_POINTS['shrine']) },
].map(Object.freeze));
export const LAMPS = Object.freeze([
  { id: 'tutorial', label: '春灯', district: 'river', ...mapAnchor(LAMP_POINTS['tutorial']) },
  { id: 'river-1', label: '桥头灯', district: 'river', ...mapAnchor(LAMP_POINTS['river-1']) },
  { id: 'river-2', label: '河岸灯', district: 'river', ...mapAnchor(LAMP_POINTS['river-2']) },
  { id: 'market-1', label: '巷口灯', district: 'market', ...mapAnchor(LAMP_POINTS['market-1']) },
  { id: 'market-2', label: '街尾灯', district: 'market', ...mapAnchor(LAMP_POINTS['market-2']) },
  { id: 'garden-1', label: '庭院灯', district: 'garden', ...mapAnchor(LAMP_POINTS['garden-1']) },
  { id: 'garden-2', label: '隐樱灯', district: 'garden', ...HIDDEN_LAMP_POINT },
  { id: 'shrine', label: '古樱灯', district: 'shrine', ...mapAnchor(LAMP_POINTS['shrine']) },
].map(Object.freeze));
