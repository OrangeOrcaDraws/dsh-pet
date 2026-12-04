/** WMO 天气码 → 中文短语；表里没有的码返回“未知天气”，不猜。 */

/** 码 → 中文；只收 Open-Meteo 的 current / daily 会用到的那些码。 */
const TEXT_BY_CODE: Record<number, string> = {
  0: 'Clear',
  1: 'Mostly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Freezing fog',
  51: 'Light drizzle',
  53: 'Drizzle',
  55: 'Heavy drizzle',
  56: 'Freezing drizzle',
  57: 'Heavy freezing drizzle',
  61: 'Light rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  66: 'Freezing rain',
  67: 'Heavy freezing rain',
  71: 'Light snow',
  73: 'Moderate snow',
  75: 'Heavy snow',
  77: 'Snow grains',
  80: 'Light rain showers',
  81: 'Rain showers',
  82: 'Heavy rain showers',
  85: 'Light snow showers',
  86: 'Heavy snow showers',
  95: 'Thunderstorms',
  96: 'Thunderstorms with hail',
  99: 'Severe thunderstorms with hail',
};

/**
 * 天气码换中文。
 * @param code - WMO 4677 天气码。
 * @returns 对应说法；未收录的码返回“未知天气”。
 */
export function wmoText(code: number): string {
  return TEXT_BY_CODE[code] ?? 'Unknown weather';
}
