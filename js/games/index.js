import { crokinole, blackhole, pinball, curl } from './crokinole.js';
import { knockout } from './knockout.js';
import { carrooka, pool8 } from './carrooka.js';

export const GAMES = [crokinole, carrooka, pool8, knockout, blackhole, pinball, curl];
export const gameById = id => GAMES.find(g => g.id === id);
