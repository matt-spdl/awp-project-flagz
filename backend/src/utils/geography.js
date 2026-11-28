// These lists never change

const CONTINENTS = [
  'Africa',
  'Antarctica',
  'Asia',
  'Europe',
  'North America',
  'Oceania',
  'South America',
]

const REGIONS = [
  {
    name: 'Africa',
    subregions: [
      'Eastern Africa',
      'Middle Africa',
      'Northern Africa',
      'Southern Africa',
      'Western Africa',
    ],
  },
  {
    name: 'Americas',
    subregions: ['Caribbean', 'Central America', 'North America', 'South America'],
  },
  {
    name: 'Antarctic',
    subregions: [],
  },
  {
    name: 'Asia',
    subregions: [
      'Central Asia',
      'Eastern Asia',
      'South-Eastern Asia',
      'Southern Asia',
      'Western Asia',
    ],
  },
  {
    name: 'Europe',
    subregions: [
      'Central Europe',
      'Eastern Europe',
      'Northern Europe',
      'Southeast Europe',
      'Southern Europe',
      'Western Europe',
    ],
  },
  {
    name: 'Oceania',
    subregions: ['Australia and New Zealand', 'Melanesia', 'Micronesia', 'Polynesia'],
  },
]

const REGION_NAMES = REGIONS.map((region) => region.name)

const SUBREGION_NAMES = []
for (const region of REGIONS) {
  SUBREGION_NAMES.push(...region.subregions)
}

function isSubregionOfRegion(subregionName, regionName) {
  const region = REGIONS.find((item) => item.name === regionName)
  if (!region) return false

  return region.subregions.includes(subregionName)
}

export { CONTINENTS, REGIONS, REGION_NAMES, SUBREGION_NAMES, isSubregionOfRegion }
