export const categories = {
  nonmetal: { label: 'Reactive nonmetal', shortLabel: 'Nonmetals', color: '#9edbc0', lightColor: '#31765c' },
  noble: { label: 'Noble gas', shortLabel: 'Noble gases', color: '#b5a9df', lightColor: '#73609e' },
  alkali: { label: 'Alkali metal', shortLabel: 'Alkali metals', color: '#dca58c', lightColor: '#a3684b' },
  alkaline: { label: 'Alkaline earth metal', shortLabel: 'Alkaline earth', color: '#d4bf88', lightColor: '#8d712c' },
  transition: { label: 'Transition metal', shortLabel: 'Transition metals', color: '#97b7d2', lightColor: '#466f91' },
  post: { label: 'Post-transition metal', shortLabel: 'Post-transition', color: '#9fb7b4', lightColor: '#4e7771' },
  metalloid: { label: 'Metalloid', shortLabel: 'Metalloids', color: '#b7c88e', lightColor: '#687c39' },
  halogen: { label: 'Halogen', shortLabel: 'Halogens', color: '#a2c9ce', lightColor: '#397b83' },
  lanthanide: { label: 'Lanthanide', shortLabel: 'Lanthanides', color: '#c2a5b8', lightColor: '#95647f' },
  actinide: { label: 'Actinide', shortLabel: 'Actinides', color: '#b3a2ce', lightColor: '#7b659b' },
} as const

export type Category = keyof typeof categories

export interface Element {
  number: number
  symbol: string
  name: string
  mass: string
  group: number
  period: number
  category: Category
  shells: number[]
  configuration: string
  state: 'Solid' | 'Liquid' | 'Gas' | 'Unknown'
  description: string
}

// Bracketed values are mass numbers of representative isotopes, not standard atomic weights.
const source = `1|H|Hydrogen|1.008|1|1|nonmetal
2|He|Helium|4.0026|18|1|noble
3|Li|Lithium|6.94|1|2|alkali
4|Be|Beryllium|9.0122|2|2|alkaline
5|B|Boron|10.81|13|2|metalloid
6|C|Carbon|12.011|14|2|nonmetal
7|N|Nitrogen|14.007|15|2|nonmetal
8|O|Oxygen|15.999|16|2|nonmetal
9|F|Fluorine|18.998|17|2|halogen
10|Ne|Neon|20.180|18|2|noble
11|Na|Sodium|22.990|1|3|alkali
12|Mg|Magnesium|24.305|2|3|alkaline
13|Al|Aluminium|26.982|13|3|post
14|Si|Silicon|28.085|14|3|metalloid
15|P|Phosphorus|30.974|15|3|nonmetal
16|S|Sulfur|32.06|16|3|nonmetal
17|Cl|Chlorine|35.45|17|3|halogen
18|Ar|Argon|39.948|18|3|noble
19|K|Potassium|39.098|1|4|alkali
20|Ca|Calcium|40.078|2|4|alkaline
21|Sc|Scandium|44.956|3|4|transition
22|Ti|Titanium|47.867|4|4|transition
23|V|Vanadium|50.942|5|4|transition
24|Cr|Chromium|51.996|6|4|transition
25|Mn|Manganese|54.938|7|4|transition
26|Fe|Iron|55.845|8|4|transition
27|Co|Cobalt|58.933|9|4|transition
28|Ni|Nickel|58.693|10|4|transition
29|Cu|Copper|63.546|11|4|transition
30|Zn|Zinc|65.38|12|4|transition
31|Ga|Gallium|69.723|13|4|post
32|Ge|Germanium|72.630|14|4|metalloid
33|As|Arsenic|74.922|15|4|metalloid
34|Se|Selenium|78.971|16|4|nonmetal
35|Br|Bromine|79.904|17|4|halogen
36|Kr|Krypton|83.798|18|4|noble
37|Rb|Rubidium|85.468|1|5|alkali
38|Sr|Strontium|87.62|2|5|alkaline
39|Y|Yttrium|88.906|3|5|transition
40|Zr|Zirconium|91.224|4|5|transition
41|Nb|Niobium|92.906|5|5|transition
42|Mo|Molybdenum|95.95|6|5|transition
43|Tc|Technetium|[98]|7|5|transition
44|Ru|Ruthenium|101.07|8|5|transition
45|Rh|Rhodium|102.91|9|5|transition
46|Pd|Palladium|106.42|10|5|transition
47|Ag|Silver|107.87|11|5|transition
48|Cd|Cadmium|112.41|12|5|transition
49|In|Indium|114.82|13|5|post
50|Sn|Tin|118.71|14|5|post
51|Sb|Antimony|121.76|15|5|metalloid
52|Te|Tellurium|127.60|16|5|metalloid
53|I|Iodine|126.90|17|5|halogen
54|Xe|Xenon|131.29|18|5|noble
55|Cs|Caesium|132.91|1|6|alkali
56|Ba|Barium|137.33|2|6|alkaline
57|La|Lanthanum|138.91|3|6|lanthanide
58|Ce|Cerium|140.12|3|6|lanthanide
59|Pr|Praseodymium|140.91|3|6|lanthanide
60|Nd|Neodymium|144.24|3|6|lanthanide
61|Pm|Promethium|[145]|3|6|lanthanide
62|Sm|Samarium|150.36|3|6|lanthanide
63|Eu|Europium|151.96|3|6|lanthanide
64|Gd|Gadolinium|157.25|3|6|lanthanide
65|Tb|Terbium|158.93|3|6|lanthanide
66|Dy|Dysprosium|162.50|3|6|lanthanide
67|Ho|Holmium|164.93|3|6|lanthanide
68|Er|Erbium|167.26|3|6|lanthanide
69|Tm|Thulium|168.93|3|6|lanthanide
70|Yb|Ytterbium|173.05|3|6|lanthanide
71|Lu|Lutetium|174.97|3|6|lanthanide
72|Hf|Hafnium|178.49|4|6|transition
73|Ta|Tantalum|180.95|5|6|transition
74|W|Tungsten|183.84|6|6|transition
75|Re|Rhenium|186.21|7|6|transition
76|Os|Osmium|190.23|8|6|transition
77|Ir|Iridium|192.22|9|6|transition
78|Pt|Platinum|195.08|10|6|transition
79|Au|Gold|196.97|11|6|transition
80|Hg|Mercury|200.59|12|6|transition
81|Tl|Thallium|204.38|13|6|post
82|Pb|Lead|207.2|14|6|post
83|Bi|Bismuth|208.98|15|6|post
84|Po|Polonium|[209]|16|6|post
85|At|Astatine|[210]|17|6|halogen
86|Rn|Radon|[222]|18|6|noble
87|Fr|Francium|[223]|1|7|alkali
88|Ra|Radium|[226]|2|7|alkaline
89|Ac|Actinium|[227]|3|7|actinide
90|Th|Thorium|232.04|3|7|actinide
91|Pa|Protactinium|231.04|3|7|actinide
92|U|Uranium|238.03|3|7|actinide
93|Np|Neptunium|[237]|3|7|actinide
94|Pu|Plutonium|[244]|3|7|actinide
95|Am|Americium|[243]|3|7|actinide
96|Cm|Curium|[247]|3|7|actinide
97|Bk|Berkelium|[247]|3|7|actinide
98|Cf|Californium|[251]|3|7|actinide
99|Es|Einsteinium|[252]|3|7|actinide
100|Fm|Fermium|[257]|3|7|actinide
101|Md|Mendelevium|[258]|3|7|actinide
102|No|Nobelium|[259]|3|7|actinide
103|Lr|Lawrencium|[266]|3|7|actinide
104|Rf|Rutherfordium|[267]|4|7|transition
105|Db|Dubnium|[268]|5|7|transition
106|Sg|Seaborgium|[269]|6|7|transition
107|Bh|Bohrium|[270]|7|7|transition
108|Hs|Hassium|[277]|8|7|transition
109|Mt|Meitnerium|[278]|9|7|transition
110|Ds|Darmstadtium|[281]|10|7|transition
111|Rg|Roentgenium|[282]|11|7|transition
112|Cn|Copernicium|[285]|12|7|transition
113|Nh|Nihonium|[286]|13|7|post
114|Fl|Flerovium|[289]|14|7|post
115|Mc|Moscovium|[290]|15|7|post
116|Lv|Livermorium|[293]|16|7|post
117|Ts|Tennessine|[294]|17|7|halogen
118|Og|Oganesson|[294]|18|7|noble`

const orbitals = [
  ['1s', 2], ['2s', 2], ['2p', 6], ['3s', 2], ['3p', 6], ['4s', 2],
  ['3d', 10], ['4p', 6], ['5s', 2], ['4d', 10], ['5p', 6], ['6s', 2],
  ['4f', 14], ['5d', 10], ['6p', 6], ['7s', 2], ['5f', 14], ['6d', 10], ['7p', 6],
] as const

// Ground-state departures from the simple Aufbau filling order.
const exceptions: Record<number, Record<string, number>> = {
  24: { '4s': 1, '3d': 5 }, 29: { '4s': 1, '3d': 10 },
  41: { '5s': 1, '4d': 4 }, 42: { '5s': 1, '4d': 5 },
  44: { '5s': 1, '4d': 7 }, 45: { '5s': 1, '4d': 8 },
  46: { '5s': 0, '4d': 10 }, 47: { '5s': 1, '4d': 10 },
  57: { '4f': 0, '5d': 1 }, 58: { '4f': 1, '5d': 1 },
  64: { '4f': 7, '5d': 1 }, 78: { '6s': 1, '5d': 9 },
  79: { '6s': 1, '5d': 10 }, 89: { '5f': 0, '6d': 1 },
  90: { '5f': 0, '6d': 2 }, 91: { '5f': 2, '6d': 1 },
  92: { '5f': 3, '6d': 1 }, 93: { '5f': 4, '6d': 1 },
  96: { '5f': 7, '6d': 1 }, 103: { '6d': 0, '7p': 1 },
  110: { '7s': 1, '6d': 9 }, 111: { '7s': 1, '6d': 10 },
}

function occupation(number: number): Record<string, number> {
  let remaining = number
  const result: Record<string, number> = {}
  for (const [orbital, capacity] of orbitals) {
    result[orbital] = Math.min(capacity, remaining)
    remaining -= result[orbital]
  }
  return { ...result, ...exceptions[number] }
}

const superscripts = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const sup = (n: number) => String(n).split('').map((digit) => superscripts[Number(digit)]).join('')
const nobleCores = [{ z: 86, symbol: 'Rn' }, { z: 54, symbol: 'Xe' }, { z: 36, symbol: 'Kr' }, { z: 18, symbol: 'Ar' }, { z: 10, symbol: 'Ne' }, { z: 2, symbol: 'He' }]

function electronData(number: number) {
  const filled = occupation(number)
  const shells = Array.from({ length: 7 }, (_, index) =>
    Object.entries(filled).filter(([orbital]) => Number(orbital[0]) === index + 1)
      .reduce((sum, [, count]) => sum + count, 0),
  )
  while (shells.at(-1) === 0) shells.pop()
  const core = nobleCores.find(({ z }) => z < number)
  const base = core ? occupation(core.z) : {}
  const configuration = Object.entries(filled)
    .filter(([orbital, count]) => count > (base[orbital] ?? 0))
    .sort(([a], [b]) => Number(a[0]) - Number(b[0]) || 'spdf'.indexOf(a[1]) - 'spdf'.indexOf(b[1]))
    .map(([orbital, count]) => `${orbital}${sup(count - (base[orbital] ?? 0))}`)
    .join(' ')
  return { shells, configuration: `${core ? `[${core.symbol}] ` : ''}${configuration}` }
}

const descriptions: Record<number, string> = {
  1: 'The simplest atom. The most abundant element in the universe, and the fuel that makes stars shine.',
  2: 'Born in stars, lighter than air. A remarkably unreactive gas with a completely filled first electron shell.',
  3: 'A soft, silvery metal that stores remarkable energy. At the heart of the batteries powering everyday life.',
  6: 'The architecture of life. From delicate organic molecules to diamond, carbon is an extraordinary builder.',
  7: 'Quietly everywhere. Nitrogen makes up about 78% of our atmosphere and is essential to proteins and DNA.',
  8: 'In every breath, in every ocean. A reactive gas that connects the chemistry of life to the world around us.',
  10: 'A quiet gas with a vivid signature. Electrified neon produces the warm red-orange glow of classic neon signs.',
  11: 'A soft, highly reactive metal. Combined with chlorine, it becomes the familiar salt on your table.',
  14: 'From sand to semiconductors. Silicon forms the backbone of the chips that make modern computing possible.',
  16: 'A bright yellow solid with a rich chemistry. Sulfur is essential to life and widely used in industry.',
  17: 'Reactive on its own, essential in compounds. Chlorine helps make water safe and forms everyday salts.',
  18: 'The quiet protector. This inert gas fills light bulbs and shields hot metals during welding.',
  20: 'The mineral framework of bones, shells, and limestone. A reactive metal more often found in compounds.',
  26: 'From the core of Earth to the oxygen in your blood. Iron is one of the metals that shapes our world.',
  29: 'Warm in color, exceptional at carrying electricity. Copper has connected human technology for millennia.',
  47: 'A brilliant, reflective metal. Silver has the highest electrical conductivity of any element.',
  79: 'A metal that keeps its glow. Gold resists corrosion and has been treasured across cultures for millennia.',
  80: 'A metal that flows at room temperature. Mercury is dense, silvery, and toxic; it requires careful handling.',
  92: 'A naturally radioactive heavy metal. Its nuclei can release energy through nuclear fission.',
  118: 'The edge of the known table. Only a few atoms of this synthetic, superheavy element have been produced.',
}

export const elements: Element[] = source.split('\n').map((line) => {
  const [z, symbol, name, mass, group, period, categoryKey] = line.split('|')
  const number = Number(z)
  const category = categoryKey as Category
  const state = number >= 104 ? 'Unknown' : [1, 2, 7, 8, 9, 10, 17, 18, 36, 54, 86].includes(number) ? 'Gas' : [35, 80].includes(number) ? 'Liquid' : 'Solid'
  return {
    number, symbol, name, mass, group: Number(group), period: Number(period), category,
    ...electronData(number), state,
    description: descriptions[number] ?? `${name} belongs to the ${categories[category].shortLabel.toLowerCase()} family. A neutral atom has ${number} protons and ${number} electrons${number >= 104 ? '; its electron configuration is predicted' : ''}.`,
  }
})

export function tablePosition(element: Element): { column: number; row: number } {
  if (element.category === 'lanthanide') return { column: element.number - 54, row: 9 }
  if (element.category === 'actinide') return { column: element.number - 86, row: 10 }
  return { column: element.group, row: element.period }
}
