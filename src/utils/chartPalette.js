const LIGHT = Object.freeze({
  brand: '#695B9A',
  success: '#278565',
  alert: '#94621D',
  danger: '#B75E70',
  purple: '#8275B6',
  teal: '#356F73',
  axis: '#6F6A7D',
  axisMuted: '#777283',
  grid: '#E9E6EF',
  series: ['#695B9A', '#278565', '#94621D', '#8275B6', '#B75E70', '#356F73', '#47678F', '#9B5D2E', '#8A567F', '#5D7D35', '#A34753', '#4F7D8B'],
  calendarRanges: ['#EAE6F6', '#E7F3EE', '#F8F0E2', '#F0EDF8', '#F8EAED', '#F4EAF2', '#E8F1F0', '#F7EFE5'],
  calendarText: '#302B53',
})

const DARK = Object.freeze({
  brand: '#C7BAEF',
  success: '#70C6A0',
  alert: '#E4BB78',
  danger: '#E39AAA',
  purple: '#B6A9E0',
  teal: '#8AC3C1',
  axis: '#C1BBCF',
  axisMuted: '#ACA5BB',
  grid: '#393445',
  series: ['#C7BAEF', '#70C6A0', '#E4BB78', '#B6A9E0', '#E39AAA', '#8AC3C1', '#9DBBE5', '#D29B75', '#D3A2C8', '#BCD68F', '#EC9BA8', '#A3D4E2'],
  calendarRanges: ['#332D45', '#1D332B', '#382D1E', '#2D273D', '#39252B', '#382937', '#243638', '#392F25'],
  calendarText: '#F0EDF7',
})

export function getChartPalette(isDark) {
  return isDark ? DARK : LIGHT
}
