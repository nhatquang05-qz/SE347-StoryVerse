const { BASE_EXP_PER_COIN, EXP_RATE_REDUCTION_FACTOR, MIN_EXP_PER_COIN } = require('./constants');

// EXP is progress within a level. Round before carrying so 99.999 never
// becomes a persisted 100.00 with no level-up.
function normalizeExperience(level, exp) {
  level = Number(level);
  exp = Number(exp);
  level = Number.isFinite(level) ? Math.max(1, Math.floor(level)) : 1;
  exp = Number.isFinite(exp) ? Math.max(0, exp) : 0;
  const units = Math.round(exp * 100);
  if (!Number.isSafeInteger(units) || !Number.isSafeInteger(level + Math.floor(units / 10000))) {
    throw Object.assign(new Error('EXP vượt giới hạn cho phép.'), { status: 400 });
  }
  return { level: level + Math.floor(units / 10000), exp: (units % 10000) / 100 };
}

function addExperience(level, exp, gain) {
  gain = Number(gain);
  if (!Number.isFinite(gain) || gain < 0) throw Object.assign(new Error('EXP thưởng phải là số không âm.'), { status: 400 });
  const current = normalizeExperience(level, exp);
  return normalizeExperience(current.level, current.exp + gain);
}

function addCoinExperience(level, exp, coins) {
  let current = normalizeExperience(level, exp);
  if (!Number.isFinite(coins) || coins < 0) throw Object.assign(new Error('Số xu không hợp lệ.'), { status: 400 });
  while (coins > 0) {
    const rate = BASE_EXP_PER_COIN * Math.pow(EXP_RATE_REDUCTION_FACTOR, current.level - 1);
    if (rate < MIN_EXP_PER_COIN) break;
    const needed = (100 - current.exp) / rate;
    if (coins >= needed) {
      coins -= needed;
      current = { level: current.level + 1, exp: 0 };
    } else {
      current.exp += coins * rate;
      break;
    }
  }
  return normalizeExperience(current.level, current.exp);
}

module.exports = { normalizeExperience, addExperience, addCoinExperience };
