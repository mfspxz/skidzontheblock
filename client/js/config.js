// Defines every shared game tuning contract and constant.

export const CONFIG = {
  TILE: 32,
  WORLD: {
    streets: 3,
    blocks: 14,
  },
  PLAYER: {
    speed: 180,
    health: 100,
    sanity: 100,
    sleep: 100,
    battery: 100,
  },
  DAY: {
    lengthSec: 300,
    startHour: 7,
  },
  ECONOMY: {
    startCash: 40,
    startProduct: 10,
    productCap: 100,
    sidePrice: 20,
    downPrice: 30,
    rockPrice: 40,
    weedPrice: 100,
  },
  TRUST: {
    burnFaction: -30,
    burnGlobal: -10,
    cleanSale: 2,
    kingRep: 100,
    kingCash: 5000,
  },
  AGGRO: {
    moneyThreshold: 500,
  },
};
