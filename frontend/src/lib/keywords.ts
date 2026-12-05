import type { Need } from '../types'

// Plain keyword matching. No AI service, nothing is sent anywhere or stored.
// To teach the guide new words, add them to the right list (lowercase).
const KEYWORDS: Record<Need, string[]> = {
  health: [
    // English
    'hospital', 'doctor', 'clinic', 'hurt', 'injur', 'wound', 'bleed', 'blood', 'pain', 'sick', 'medicine', 'pregnan', 'health', 'bruise',
    // Amharic
    'ሆስፒታል', 'ሀኪም', 'ሐኪም', 'ህክምና', 'ጤና', 'ታምሜ', 'ደም', 'ቁስል', 'ጉዳት', 'ህመም', 'እርጉዝ', 'መድሃኒት',
    // Afaan Oromoo
    'hospitaala', 'fayyaa', 'dhukkub', 'dhiiga', 'madaa', 'dhiibbaa', 'qorichaa', 'ulfaa', 'ogeessa fayyaa',
  ],
  psychosocial: [
    'afraid', 'scared', 'fear', 'sad', 'alone', 'lonely', 'cry', 'talk', 'counsel', 'depress', 'anxious', 'trauma', 'ashamed', 'support', 'listen',
    'ፍርሃት', 'ፈርቻለሁ', 'አዝኛለሁ', 'ብቸኛ', 'ማልቀስ', 'ምክር', 'ድብርት', 'ስሜት', 'ሀዘን', 'ማውራት', 'ማዳመጥ',
    'sodaa', 'gaddaa', 'kophaa', 'booyyee', 'gorsa', 'dhiphina', 'rakkoo sammuu', 'nama dubbisuu',
  ],
  legal: [
    'police', 'law', 'legal', 'lawyer', 'court', 'report', 'rights', 'divorce', 'custody', 'crime', 'justice', 'case',
    'ፖሊስ', 'ህግ', 'ሕግ', 'ጠበቃ', 'ፍርድ ቤት', 'ክስ', 'ፍትህ', 'ፍቺ', 'መብት', 'ሪፖርት',
    'poolisii', 'seera', 'abukaatoo', 'mana murtii', 'himata', 'mirga', 'firdii', 'gabaasa', 'cabsa seeraa',
  ],
  safety: [
    'shelter', 'safe place', 'unsafe', 'escape', 'run away', 'hide', 'hiding', 'leave home', 'kicked out', 'homeless', 'stay', 'danger', 'threat',
    'መጠለያ', 'ደህንነት', 'መሸሽ', 'ማምለጥ', 'መደበቅ', 'ቤት', 'አደጋ', 'ማረፊያ', 'ማስፈራራት',
    'iddoo nagaa', 'baqachuu', 'iddoo dhokachuu', 'mana qabsiisaa', 'balaa', 'doksuu', 'eegumsa', 'bakka bu',
  ],
}

// Returns the needs whose keywords appear in the text. Empty list = no match.
export function matchNeeds(text: string): Need[] {
  const lower = text.toLowerCase()
  const found: Need[] = []
  ;(Object.keys(KEYWORDS) as Need[]).forEach((need) => {
    if (KEYWORDS[need].some((word) => lower.includes(word))) found.push(need)
  })
  return found
}

// Spoken answers. Words are compared whole, so "no" does not match "know".
const YES = ['yes', 'yeah', 'yep', 'ok', 'okay', 'sure', 'understand', 'understood', 'አዎ', 'አዎን', 'እሺ', 'ተረድቻለሁ', 'eeyyee', 'eyyee', 'hubadheera']
const NO = ['no', 'nope', 'not', 'አይ', 'አይደለም', 'የለም', 'lakki', 'miti']
const NUMBERS: Record<string, number> = {
  '1': 1, one: 1, first: 1, 'አንድ': 1, tokkoo: 1,
  '2': 2, two: 2, second: 2, 'ሁለት': 2, lama: 2,
  '3': 3, three: 3, third: 3, 'ሶስት': 3, sadii: 3,
}

function words(text: string): string[] {
  return text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean)
}

export function matchYesNo(text: string): 'yes' | 'no' | null {
  const w = words(text)
  if (w.some((x) => NO.includes(x))) return 'no'
  if (w.some((x) => YES.includes(x))) return 'yes'
  return null
}

export function matchNumber(text: string): number | null {
  for (const x of words(text)) if (x in NUMBERS) return NUMBERS[x] as number
  return null
}
