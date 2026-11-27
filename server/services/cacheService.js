const NodeCache = require('node-cache');

const aqiCache  = new NodeCache({ stdTTL: parseInt(process.env.AQI_CACHE_TTL) || 600, checkperiod: 60 });
const aiCache   = new NodeCache({ stdTTL: parseInt(process.env.AI_CACHE_TTL)  || 1800, checkperiod: 120 });
const genCache  = new NodeCache({ stdTTL: 300, checkperiod: 60 });  // general 5-min cache

const get = (cache, key) => cache.get(key) ?? null;
const set = (cache, key, value, ttl) => ttl ? cache.set(key, value, ttl) : cache.set(key, value);
const del = (cache, key) => cache.del(key);

module.exports = {
  aqiCache,  aiCache,  genCache,
  get, set, del,
};
