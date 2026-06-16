// ── Anniversary / relationship constants ──
export const WEDDING_DATE = new Date(2006, 5, 16) // 16 June 2006
export const ANNIV_YEARS = 20

// Edit these to personalize. (Marathi: Aai = Mom, Baba = Dad)
export const NAMES = { a: 'Aai', b: 'Baba', amp: '&' }

// Path to photos (served from /public/photos)
const P = (f) => `${import.meta.env.BASE_URL}photos/${f}`

// ── Photos with EXIF date + GPS (chronological) ──
export const PHOTOS = [
  { file: 'DSC_0580.JPG',              date: '2011-05-22', title: 'The Early Years',        loc: null },
  { file: '20140301_161757.jpg',        date: '2014-03-01', title: 'Bengaluru Beginnings',   loc: { lat: 12.825,  lon: 77.5094, name: 'Bengaluru, Karnataka' } },
  { file: '20140309_144054-SMILE.jpg',  date: '2014-03-09', title: 'City Strolls',           loc: { lat: 12.9722, lon: 77.5958, name: 'Bengaluru, Karnataka' } },
  { file: 'IMG_20160428_150255.jpg',    date: '2016-04-28', title: 'Together Again',         loc: null },
  { file: 'IMG_1144.JPG',              date: '2016-04-30', title: 'Everyday Joy',           loc: null },
  { file: 'IMG_4844.JPG',              date: '2016-12-07', title: 'Home in Bengaluru',      loc: { lat: 12.9903, lon: 77.702,  name: 'Bengaluru, Karnataka' } },
  { file: 'IMG_4984.JPG',              date: '2016-12-10', title: 'Up the Nandi Hills',     loc: { lat: 13.3713, lon: 77.6808, name: 'Chikkaballapur, Karnataka' } },
  { file: 'IMG_4995.JPG',              date: '2016-12-10', title: 'Hilltop Air',            loc: { lat: 13.3715, lon: 77.6851, name: 'Chikkaballapur, Karnataka' } },
  { file: 'IMG_5138.JPG',              date: '2016-12-10', title: 'Above the Clouds',       loc: { lat: 13.3686, lon: 77.6846, name: 'Chikkaballapur, Karnataka' } },
  { file: 'IMG_5946.JPG',              date: '2016-12-26', title: 'Into the Munnar Mist',   loc: { lat: 10.2124, lon: 77.4589, name: 'Munnar, Kerala' } },
  { file: 'IMG_6174.JPG',              date: '2016-12-27', title: 'Tea Gardens',            loc: { lat: 10.2238, lon: 77.3605, name: 'Munnar, Kerala' } },
  { file: 'IMG_6504.JPG',              date: '2016-12-31', title: "New Year's Eve",         loc: { lat: 12.9907, lon: 77.7014, name: 'Bengaluru, Karnataka' } },
  { file: 'IMG_20170126_171311.jpg',    date: '2017-01-26', title: 'Celebrations',          loc: null },
  { file: 'IMG_20170126_212352.jpg',    date: '2017-01-26', title: 'Festivities',           loc: null },
  { file: 'IMG_20170126_234752.jpg',    date: '2017-01-26', title: 'Late-Night Laughs',     loc: null },
  { file: 'IMG_20170128_135537.jpg',    date: '2017-01-28', title: 'Family Time',           loc: null },
  { file: 'IMG_7782.JPG',              date: '2017-01-28', title: 'Back Home in Chandrapur',loc: { lat: 19.932,  lon: 79.3837, name: 'Chandrapur, Maharashtra' } },
  { file: 'IMG_8310.JPG',              date: '2017-02-04', title: 'Sunday in the City',     loc: { lat: 13.0763, lon: 77.6391, name: 'Bengaluru, Karnataka' } },
  { file: 'IMG_8717.JPG',              date: '2017-02-14', title: "Valentine's Day",        loc: { lat: 12.9904, lon: 77.7013, name: 'Bengaluru, Karnataka' } },
  { file: 'IMG_20170218_173136.jpg',    date: '2017-02-18', title: 'Little Moments',         loc: null },
  { file: 'IMG_20170225_095201.jpg',    date: '2017-02-25', title: 'Just the Two of Them',   loc: null },
  { file: 'IMG_20170312_212354.jpg',    date: '2017-03-12', title: 'Evening Light',          loc: null },
  { file: 'IMG_20170315_153103.jpg',    date: '2017-03-15', title: 'Golden Hour',            loc: null },
  { file: 'IMG_0455.JPG',              date: '2017-03-15', title: 'Nilgiri Heights',        loc: { lat: 11.4014, lon: 76.6966, name: 'Nilgiri Hills, Tamil Nadu' } },
  { file: 'IMG_20170316_125022.jpg',    date: '2017-03-16', title: 'Mountain Mornings',      loc: null },
  { file: 'IMG_20170316_135821.jpg',    date: '2017-03-16', title: 'On the Road',            loc: null },
  { file: 'IMG_20170410_010846.jpg',    date: '2017-04-10', title: 'Quiet Evenings',         loc: null },
  { file: 'IMG_20170506_140410.jpg',    date: '2017-05-06', title: 'Summer Together',        loc: null },
  { file: 'IMG_20170815_175102.jpg',    date: '2017-08-15', title: 'Independence Day',       loc: null },
  { file: 'IMG_20171020_175113.jpg',    date: '2017-10-20', title: 'Festive Glow',           loc: null },
  { file: 'IMG_20171028_172853.jpg',    date: '2017-10-28', title: 'Diwali Nights',          loc: null },
  { file: 'IMG_20171028_181352.jpg',    date: '2017-10-28', title: 'Lights & Love',          loc: null },
  { file: 'IMG_20171117_200236.jpg',    date: '2017-11-17', title: 'November Warmth',         loc: null },
  { file: 'IMG_20171206_175616.jpg',    date: '2017-12-06', title: 'Winter in the City',     loc: null },
  { file: 'IMG_5319.JPG',              date: '2018-03-23', title: 'Dubai Dazzle',           loc: { lat: 25.0715, lon: 55.311,  name: 'Dubai, UAE' } },
  { file: 'IMG_20180330_183104.jpg',    date: '2018-03-30', title: 'Desert Adventure',       loc: null },
  { file: 'IMG_20180330_183132_01.jpg', date: '2018-03-30', title: 'City of Gold',           loc: null },
  { file: 'IMG_5668.JPG',              date: '2018-03-31', title: 'Old Town Tbilisi',       loc: { lat: 42.1405, lon: 44.7684, name: 'Tbilisi, Georgia' } },
  { file: 'IMG_20180331_140829.jpg',    date: '2018-03-31', title: 'Streets of Georgia',     loc: null },
  { file: 'IMG_20180331_140900.jpg',    date: '2018-03-31', title: 'Wanderers',              loc: null },

  // ── added batch (photos2) ──
  { file: 'IMG_20180402_125637.jpg',    date: '2018-04-02', title: 'Spring Days',            loc: null },
  { file: 'IMG_20180616_135625.jpg',    date: '2018-06-16', title: 'Anniversary Day',        loc: null },
  { file: 'IMG_20180713_065943.jpg',    date: '2018-07-13', title: 'Morning Light',          loc: null },
  { file: 'IMG_20180913_131240.jpg',    date: '2018-09-13', title: 'Festive Season',         loc: null },
  { file: '20181201_181038.jpg',        date: '2018-12-01', title: 'Winter in Dubai',        loc: { lat: 25.23,   lon: 55.2572, name: 'Dubai, UAE' } },
  { file: '20181226_163949.jpg',        date: '2018-12-26', title: 'Into the Dunes',         loc: { lat: 22.9778, lon: 53.7758, name: 'Liwa Desert, UAE' } },
  { file: '20181228_202654.jpg',        date: '2018-12-28', title: 'City Lights',            loc: { lat: 25.1275, lon: 55.1236, name: 'Dubai, UAE' } },
  { file: '20190104_162638.jpg',        date: '2019-01-04', title: 'New Year in Dubai',      loc: { lat: 25.2153, lon: 55.2806, name: 'Dubai, UAE' } },
  { file: '20190111_163158.jpg',        date: '2019-01-11', title: 'Desert Days',            loc: { lat: 24.8344, lon: 55.4036, name: 'Dubai, UAE' } },
  { file: '20190118_162537.jpg',        date: '2019-01-18', title: 'Golden Sands',           loc: { lat: 25.1192, lon: 55.1325, name: 'Dubai, UAE' } },
  { file: '20190118_233416.jpg',        date: '2019-01-18', title: 'Dubai Nights',           loc: { lat: 25.0506, lon: 55.2689, name: 'Dubai, UAE' } },
  { file: '20190321_071927.jpg',        date: '2019-03-21', title: 'Sunrise in the City',    loc: { lat: 25.1192, lon: 55.1325, name: 'Dubai, UAE' } },
  { file: '20190418_231518.jpg',        date: '2019-04-18', title: 'Evening Out',            loc: null },
  { file: '20190510_193219.jpg',        date: '2019-05-10', title: 'Marina Evenings',        loc: { lat: 25.0772, lon: 55.1247, name: 'Dubai, UAE' } },
  { file: '20190605_120358.jpg',        date: '2019-06-05', title: 'Old Dubai',              loc: { lat: 25.2356, lon: 55.3269, name: 'Dubai, UAE' } },
  { file: 'DSC00084.JPG',              date: '2019-07-12', title: 'Exploring',             loc: null },
  { file: 'DSC00109.JPG',              date: '2019-07-12', title: 'Wandering',             loc: null },
  { file: 'DSC00222.JPG',              date: '2019-07-12', title: 'Sightseeing',           loc: null },
  { file: 'DSC00306.JPG',              date: '2019-07-12', title: 'Evening Skies',         loc: null },
  { file: 'DSC00450.JPG',              date: '2019-07-13', title: 'City Views',            loc: null },
  { file: 'DSC00546.JPG',              date: '2019-07-13', title: 'Together Abroad',        loc: null },
  { file: 'DSC01150.JPG',              date: '2019-07-17', title: 'Last Day Away',          loc: null },
  { file: '20190718_181625.jpg',        date: '2019-07-18', title: 'Hello, Singapore',       loc: { lat: 1.2866,  lon: 103.8527, name: 'Singapore' } },
  { file: '20191026_214107.jpg',        date: '2019-10-26', title: 'Back in Dubai',          loc: { lat: 25.1274, lon: 55.1235, name: 'Dubai, UAE' } },
  { file: '20191130_135828.jpg',        date: '2019-11-30', title: 'Musandam Fjords',        loc: { lat: 26.2218, lon: 56.3929, name: 'Musandam, Oman' } },
  { file: '20191201_170355.jpg',        date: '2019-12-01', title: 'Mountain Roads',         loc: { lat: 25.8187, lon: 55.9607, name: 'Ras Al Khaimah, UAE' } },
  { file: 'DSC02238.JPG',              date: '2019-12-27', title: 'Winter Travels',        loc: null },
  { file: '20191231_214214.jpg',        date: '2019-12-31', title: 'Ringing in 2020',        loc: { lat: 25.1913, lon: 55.2756, name: 'Dubai, UAE' } },
  { file: 'DSC02603.JPG',              date: '2020-01-31', title: 'January Days',          loc: null },
  { file: '20200225_214223.jpg',        date: '2020-02-25', title: 'Downtown Days',          loc: { lat: 25.2428, lon: 55.3428, name: 'Dubai, UAE' } },
  { file: 'DSC02797.JPG',              date: '2020-06-15', title: 'Midsummer',             loc: null },
  { file: 'DSC02876.JPG',              date: '2020-06-15', title: 'Evening Together',       loc: null },
  { file: '20200903_163928.jpg',        date: '2020-09-03', title: 'Quiet Days',            loc: { lat: 25.09,   lon: 55.1404, name: 'Dubai, UAE' } },
  { file: '20201116_210912.jpg',        date: '2020-11-16', title: 'Home in Chandrapur',     loc: { lat: 19.95,   lon: 79.3044, name: 'Chandrapur, Maharashtra' } },
  { file: '20201227_141835.jpg',        date: '2020-12-27', title: 'Countryside Escape',     loc: { lat: 12.9209, lon: 77.2981, name: 'Ramanagara, Karnataka' } },
  { file: '20210521_194846.jpg',        date: '2021-05-21', title: 'Bengaluru Again',        loc: { lat: 13.0956, lon: 77.5702, name: 'Bengaluru, Karnataka' } },
  { file: '20211008_173304.jpg',        date: '2021-10-08', title: 'Temple Town',            loc: { lat: 13.2769, lon: 79.0346, name: 'Chittoor, Andhra Pradesh' } },
  { file: 'IMG_20220519_185743.jpg',    date: '2022-05-19', title: 'Hills of Mussoorie',     loc: { lat: 30.5075, lon: 77.9933, name: 'Mussoorie, Uttarakhand' } },
  { file: 'IMG_20220527_172248.jpg',    date: '2022-05-27', title: 'Snows of Auli',          loc: { lat: 30.5625, lon: 79.5759, name: 'Auli, Uttarakhand' } },
  { file: 'IMG_20230515_123403.jpg',    date: '2023-05-15', title: 'Hello, Beijing',         loc: { lat: 39.9415, lon: 116.3324, name: 'Beijing, China' } },
  { file: '20251226_115241.jpg',        date: '2025-12-26', title: 'Misty Chikmagalur',      loc: { lat: 13.8616, lon: 75.2056, name: 'Chikmagalur, Karnataka' } },
  { file: '20260103_134631.jpg',        date: '2026-01-03', title: 'A New Year Together',     loc: { lat: 13.1557, lon: 77.7025, name: 'Bengaluru, Karnataka' } },
].map((p) => ({ ...p, src: P(p.file) }))

export const UNDATED = [
  { file: '1.JPG',                                  title: 'A Treasured Memory' },
  { file: '14102612-8568-414c-a599-158a456b18d5.jpg', title: 'Through the Years' },
  { file: 'IMG_1429250424808.jpeg',                 title: 'Forever Us' },
  { file: 'IMG_16688934387826.jpeg',                title: 'Timeless' },
  { file: 'ae59a443-2ebe-44fc-9d39-ae4f6dbac8ac.jpg', title: 'A Cherished Moment' },
].map((p) => ({ ...p, src: P(p.file), date: null, loc: null }))

export const GEO_PHOTOS = PHOTOS.filter((p) => p.loc)
export const ALL_PHOTOS = [...PHOTOS, ...UNDATED]

// Distinct places / countries for stats
export const PLACES = [...new Set(GEO_PHOTOS.map((p) => p.loc.name))]
const FOREIGN = new Set(['UAE', 'Singapore', 'Oman', 'China', 'Georgia'])
const countryOf = (name) => {
  const tail = name.split(',').pop().trim()
  return FOREIGN.has(tail) ? tail : 'India' // any Indian state -> India
}
export const COUNTRIES = [...new Set(GEO_PHOTOS.map((p) => countryOf(p.loc.name)))]

// ── Helpers ──
export const fmtDate = (iso) => {
  const [y, m, d] = iso.split('-')
  return new Date(+y, +m - 1, +d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
}

export const fmtShort = (iso) => {
  const [y, m, d] = iso.split('-')
  return new Date(+y, +m - 1, +d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}
