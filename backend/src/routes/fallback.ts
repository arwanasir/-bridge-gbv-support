// Without an API key the guide still answers by topic. It reads what she wrote, picks the
// matching subject, and varies its wording so it does not repeat itself. Nothing is stored.
export type Lang = 'en' | 'am' | 'om';
type Topic = 'greet' | 'thanks' | 'who' | 'hurt' | 'legal' | 'shelter' | 'money' | 'children' | 'partner' | 'sad' | 'other';

const KEYWORDS: Record<Exclude<Topic, 'other'>, string[]> = {
  who: ['who are you', 'are you real', 'are you a person', 'are you human', 'robot', 'ማን ነሽ', 'ሰው ነሽ', 'ሮቦት', 'eenyu dha', 'nama dha'],
  thanks: ['thank', 'አመሰግናለሁ', 'galatoomi'],
  hurt: ['injur', 'bleed', 'pain', 'hospital', 'doctor', 'sick', 'pregnan', 'medicine', 'wound', 'ጉዳት', 'ደም', 'ህመም', 'ሕመም', 'ሆስፒታል', 'ሐኪም', 'ሀኪም', 'እርጉዝ', 'madaa', 'dhukkub', 'hospitaala', 'ogeessa fayyaa', 'ulfa'],
  legal: ['police', 'court', 'law', 'report', 'case', 'lawyer', 'evidence', 'justice', 'ፖሊስ', 'ፍርድ', 'ሕግ', 'ህግ', 'ጠበቃ', 'ክስ', 'poolisii', 'seera', 'abukaatoo', 'mana murtii', 'ragaa'],
  shelter: ['leave', 'home', 'house', 'shelter', 'stay', 'nowhere', 'kicked', 'escape', 'run away', 'ቤት', 'መውጣት', 'መጠለያ', 'ተባረርኩ', 'ማምለጥ', 'mana', 'bahuu', 'ba\'uu', 'iddoo jiraachuu', 'baqachuu'],
  money: ['money', 'job', 'work', 'afford', 'income', 'poor', 'food', 'ገንዘብ', 'ሥራ', 'ስራ', 'ምግብ', 'maallaqa', 'hojii', 'nyaata'],
  children: ['child', 'kid', 'son', 'daughter', 'baby', 'ልጅ', 'ልጆች', 'ijoollee', 'ilma', 'intala'],
  partner: ['husband', 'partner', 'boyfriend', 'insult', 'control', 'shout', 'yell', 'jealous', 'ባሌ', 'ባለቤቴ', 'ወንድ ጓደኛ', 'ስድብ', 'ይሰድበኛል', 'ይቆጣጠረኛል', 'abbaa warraa', 'dhiirsa', 'arrabsa', 'to\'ata'],
  sad: ['sad', 'alone', 'lonely', 'cry', 'tired', 'hopeless', 'depress', 'worthless', 'stress', 'ብቸኛ', 'አዝኛለሁ', 'ደክሞኛል', 'አለቅሳለሁ', 'ተስፋ', 'kophaa', 'gadda', 'booyuu', 'dadhabe', 'abdii'],
  greet: ['hi', 'hello', 'hey', 'good morning', 'good evening', 'selam', 'ሰላም', 'ሄሎ', 'akkam', 'nagaa'],
};
const ORDER = ['who', 'thanks', 'partner', 'children', 'hurt', 'legal', 'shelter', 'money', 'sad', 'greet'] as const;

function topicOf(text: string): Topic {
  const s = text.toLowerCase();
  const words = s.split(/[^a-zሀ-፿']+/).filter(Boolean);
  for (const t of ORDER) {
    // very short English words ("hi") must match a whole word, not part of another word
    const hit = KEYWORDS[t].some((k) => (/^[a-z]{1,3}$/.test(k) ? words.includes(k) : s.includes(k)));
    if (hit) return t;
  }
  return 'other';
}

const REPLY: Record<Lang, Record<Topic, [string, string]>> = {
  en: {
    greet: ['Hello, I am glad you are here. You can tell me what is happening, in your own words, or what kind of help you are looking for.', 'Hello again. Take your time. What would you like to talk about?'],
    thanks: ['You are welcome. I am here if you want to keep talking.', 'I am glad it helped. Is there anything else on your mind?'],
    who: ['I am an automated guide, not a person. I cannot give legal or medical advice, but I can listen and show you where to find help.', 'I am a computer program, not a person, and I do not remember anyone. I can listen and point you to free services.'],
    hurt: ['I am sorry you are hurt. A health worker can check injuries and keep a private record that may help later. Press "Find help" and choose Health care to see services. Do you feel safe getting to one?', 'Your health matters. If the pain is severe or you are bleeding a lot, call the ambulance on 907. Would you like to see health services near you?'],
    legal: ['Thank you for trusting me with this. You do not have to report anything unless you want to. EWLA (7711) gives free legal advice, and the police number is 991. Press "Find help" and choose Legal help to see services. What worries you most about it?', 'You decide whether to report. Free legal advice can explain your options first without any commitment. Would you like me to point you to legal aid?'],
    shelter: ['Needing a safe place is a real and serious need. Press "Find help" and choose A safe place to see shelters and support. Is it safe for you to stay where you are tonight?', 'Thank you for telling me. Many women look for a safe place quietly and in steps. Would you like help finding one near you?'],
    money: ['Money worries can make it hard to feel free to choose. Some organisations help with food, work or training. Press "Find help" to see what is near you. Is money the main thing keeping you where you are?', 'That sounds really hard. You are not alone in this. Do you want to see services that can help with basic needs?'],
    children: ['Your children matter to you, and that is clear. Safety for you and for them can be planned together. Are your children with you now, and are they safe?', 'Thank you for telling me about your children. Some services help mothers and children together. Would you like to see them?'],
    partner: ['What you describe is not your fault. Control, insults and fear are not how someone should treat you. You do not have to decide anything now. Would you like to tell me more, or see support services?', 'Thank you for sharing this. Many women live through this, and help exists. Does this person ever hurt you physically, or is it mostly words and control?'],
    sad: ['I am sorry you feel this way. Feeling tired, sad or alone after what you have lived through is understandable. You do not need to carry it alone. Would you like to talk, or see who can support you?', 'Your feelings matter. If you ever feel you might hurt yourself, please call 991 or reach someone you trust. What has been the hardest part lately?'],
    other: ['Thank you for telling me. I want to understand better. Can you tell me a little more about what is happening, or what you need most right now?', 'I hear you. Is this about your safety, your health, your family, or something else? You can also press "Find help" to see services.'],
  },
  am: {
    greet: ['ሰላም፣ እዚህ በመምጣትሽ ደስ ብሎኛል። እየሆነ ያለውን ወይም የምትፈልጊውን እርዳታ በራስሽ አባባል ንገሪኝ።', 'እንደገና ሰላም። ጊዜሽን ውሰጂ። ስለምን ማውራት ትፈልጊያለሽ?'],
    thanks: ['ምንም አይደል። ማውራት ከፈለግሽ እዚህ ነኝ።', 'እንደረዳ ደስ ብሎኛል። ሌላ የሚያስጨንቅሽ ነገር አለ?'],
    who: ['እኔ በራስ-ሰር የሚሰራ መመሪያ ነኝ፤ ሰው አይደለሁም። የሕግ ወይም የሕክምና ምክር መስጠት አልችልም፤ ግን ማዳመጥና እርዳታ የት እንደምታገኚ ማሳየት እችላለሁ።', 'እኔ የኮምፒውተር ፕሮግራም ነኝ፤ ማንንም አላስታውስም። ማዳመጥና ነፃ አገልግሎቶችን ማሳየት እችላለሁ።'],
    hurt: ['ስለተጎዳሽ አዝናለሁ። የጤና ባለሙያ ጉዳቱን ሊመረምርና በኋላ ሊጠቅምሽ የሚችል የግል መዝገብ ሊይዝ ይችላል። "እርዳታ ፈልግ" ን ተጭነሽ የጤና እንክብካቤን ምረጪ። ወደዚያ መሄድ ደህና ነው?', 'ጤናሽ አስፈላጊ ነው። ህመሙ ከባድ ከሆነ ወይም ብዙ ደም እየፈሰሰ ከሆነ አምቡላንስ 907 ደውይ። በአቅራቢያሽ ያሉ የጤና አገልግሎቶችን ልታዪ ትፈልጊያለሽ?'],
    legal: ['ይህን ስለነገርሽኝ አመሰግናለሁ። ካልፈለግሽ ምንም ማመልከት የለብሽም። EWLA (7711) ነፃ የሕግ ምክር ይሰጣል፤ የፖሊስ ቁጥር 991 ነው። "እርዳታ ፈልግ" ን ተጭነሽ የሕግ እርዳታን ምረጪ። ከሁሉ የበለጠ የሚያሳስብሽ ምንድን ነው?', 'ማመልከት አለማመልከትሽ የአንቺ ውሳኔ ነው። ነፃ የሕግ ምክር ምርጫዎችሽን ያለ ግዴታ ሊያስረዳሽ ይችላል። የሕግ እርዳታ ላሳይሽ?'],
    shelter: ['ደህና ቦታ መፈለግ እውነተኛና ከባድ ፍላጎት ነው። "እርዳታ ፈልግ" ን ተጭነሽ ደህና ቦታን ምረጪ። ዛሬ ማታ ባለሽበት መቆየት ደህና ነው?', 'ስለነገርሽኝ አመሰግናለሁ። ብዙ ሴቶች ደህና ቦታን በዝምታና ደረጃ በደረጃ ይፈልጋሉ። በአቅራቢያሽ አንድ እንድታገኚ ልርዳሽ?'],
    money: ['የገንዘብ ጭንቀት ለመወሰን ነፃነት እንዳይሰማ ሊያደርግ ይችላል። አንዳንድ ድርጅቶች በምግብ፣ በሥራ ወይም በሥልጠና ይረዳሉ። "እርዳታ ፈልግ" ን ተጫኚ። ባለሽበት የሚያስቀርሽ ዋናው ገንዘብ ነው?', 'ይህ በጣም ከባድ ይመስላል። በዚህ ብቻሽን አይደለሽም። በመሠረታዊ ፍላጎቶች የሚረዱ አገልግሎቶችን ልታዪ ትፈልጊያለሽ?'],
    children: ['ልጆችሽ ለአንቺ ምን ያህል አስፈላጊ እንደሆኑ ግልጽ ነው። ለአንቺና ለእነሱ ደህንነት አብሮ ማቀድ ይቻላል። ልጆችሽ አሁን ከአንቺ ጋር ናቸው? ደህናስ ናቸው?', 'ስለ ልጆችሽ ስለነገርሽኝ አመሰግናለሁ። አንዳንድ አገልግሎቶች እናቶችንና ልጆችን አብረው ይረዳሉ። ልታዪ ትፈልጊያለሽ?'],
    partner: ['የምትገልጪው ነገር ጥፋትሽ አይደለም። ቁጥጥር፣ ስድብና ፍርሃት አንድ ሰው ሊይዝሽ የሚገባው መንገድ አይደለም። አሁን ምንም መወሰን የለብሽም። ተጨማሪ ልትነግሪኝ ወይስ የድጋፍ አገልግሎቶችን ልታዪ ትፈልጊያለሽ?', 'ይህን ስላካፈልሽኝ አመሰግናለሁ። ብዙ ሴቶች ይህን ያልፋሉ፤ እርዳታም አለ። ይህ ሰው አካላዊ ጉዳት ያደርስብሻል ወይስ አብዛኛው ቃላትና ቁጥጥር ነው?'],
    sad: ['እንዲህ ስለሚሰማሽ አዝናለሁ። ካሳለፍሽው በኋላ መድከም፣ ማዘንና ብቸኝነት መሰማት የሚገባ ነው። ብቻሽን መሸከም የለብሽም። ማውራት ትፈልጊያለሽ ወይስ ማን ሊደግፍሽ እንደሚችል ማየት?', 'ስሜትሽ አስፈላጊ ነው። ራስሽን ልትጎጂ እንደምትችይ ከተሰማሽ እባክሽ 991 ደውይ ወይም የምታምኚውን ሰው አግኚ። በቅርቡ በጣም ከባዱ ነገር ምንድን ነው?'],
    other: ['ስለነገርሽኝ አመሰግናለሁ። በደንብ ልረዳሽ እፈልጋለሁ። እየሆነ ያለውን ወይም አሁን ከሁሉ በላይ የምትፈልጊውን ትንሽ ልትነግሪኝ ትችያለሽ?', 'እሰማሻለሁ። ይህ ስለ ደህንነትሽ፣ ጤናሽ፣ ቤተሰብሽ ወይስ ሌላ ነው? "እርዳታ ፈልግ" ን ተጭነሽ አገልግሎቶችን ማየትም ትችያለሽ።'],
  },
  om: {
    greet: ['Akkam, asitti argamuu keetti gammadeera. Waan taasisaa jiru yookaan gargaarsa barbaaddu akka ati dubbattuun natti himi.', 'Ammas akkam. Yeroo kee fudhadhu. Waa\'ee maalii haasa\'uu barbaaddaa?'],
    thanks: ['Homaa miti. Yoo itti fufuu barbaadde asuma jira.', 'Gargaareera jedhee gammadeera. Waan biraa si yaaddessu jiraa?'],
    who: ['Ani qajeelchaa of-eeggannoodhaan hojjetu malee nama miti. Gorsa seeraa yookaan fayyaa kennuu hin danda\'u, garuu dhaggeeffachuu fi gargaarsa eessa argattu agarsiisuu nan danda\'a.', 'Ani sagantaa kompiitaraa malee nama miti; nama tokko illee hin yaadadhu. Dhaggeeffachuu fi tajaajila bilisaa agarsiisuu nan danda\'a.'],
    hurt: ['Miidhamteef nan gadda. Hojjetaan fayyaa madaa ilaaluu fi galmee dhuunfaa booda si gargaaru qabachuu danda\'a. "Gargaarsa barbaadi" tuqiitii Kunuunsa fayyaa filadhu. Achi deemuun nageenya qabaa?', 'Fayyaan kee barbaachisaadha. Yoo dhukkubbiin cimaa ta\'e yookaan dhiigni baay\'ee yoo yaa\'u, amba\'laansii 907 bilbili. Tajaajila fayyaa naannoo kee ilaaluu barbaaddaa?'],
    legal: ['Waan kana natti himuu keef galatoomi. Yoo hin barbaadne homaa gabaasuu hin qabdu. EWLA (7711) gorsa seeraa bilisaa kenna; lakkoofsi poolisii 991 dha. "Gargaarsa barbaadi" tuqiitii Gargaarsa seeraa filadhu. Waan si caalaatti yaaddessu maali?', 'Gabaasuu fi dhiisuun murtee kee ti. Gorsi seeraa bilisaa filannoo kee dirqama malee ibsuu danda\'a. Gargaarsa seeraa sitti agarsiisu?'],
    shelter: ['Iddoo nageenyaa barbaaduun fedhii dhugaa fi cimaadha. "Gargaarsa barbaadi" tuqiitii Iddoo nageenyaa filadhu. Halkan har\'aa iddoo jirtutti turuun nageenya qabaa?', 'Natti himuu keef galatoomi. Dubartoonni baayyeen iddoo nagaa sagaleen malee tarkaanfii tarkaanfiidhaan barbaadu. Naannoo keetti tokko argachuuf si gargaaru?'],
    money: ['Yaaddoon maallaqaa filachuuf bilisa ta\'uu dadhabsiisuu danda\'a. Dhaabbileen tokko tokko nyaata, hojii yookaan leenjii irratti gargaaru. "Gargaarsa barbaadi" tuqi. Maallaqni sin dhorgaa jiraa?', 'Kun baay\'ee ulfaataa fakkaata. Kana keessa kophaa hin taane. Tajaajila fedhii bu\'uuraa irratti gargaaru ilaaluu barbaaddaa?'],
    children: ['Ijoolleen kee si biratti akka barbaachisan ifaadha. Nageenya keetii fi isaanii waliin karoorsuun ni danda\'ama. Ijoolleen kee amma si waliin jiruu? Nageenya qabuu?', 'Waa\'ee ijoollee keetii natti himuu keef galatoomi. Tajaajilli tokko tokko haadholii fi ijoollee waliin gargaara. Ilaaluu barbaaddaa?'],
    partner: ['Waan ibsitu kun balleessaa kee miti. To\'annoo, arrabsoo fi sodaan akkaataa nama si qabuu qabu miti. Amma homaa murteessuu hin barbaachisu. Dabalataan natti himuu barbaaddaa, moo tajaajila deeggarsaa ilaaluu?', 'Waan kana ergifteef galatoomi. Dubartoonni baayyeen kana keessa darbu; gargaarsis jira. Nama kun qaamaan si miidhaa moo kan caalu dubbii fi to\'annoodha?'],
    sad: ['Akkas sitti dhaga\'amuu isaatiif nan gadda. Waan darbite booda dadhabuu, gadduu fi kophaa taa\'uun hubatamaadha. Kophaa baachuu hin qabdu. Haasa\'uu barbaaddaa moo eenyu akka si deeggaru ilaaluu?', 'Miira kee barbaachisaadha. Yoo of miidhuu dandeessa jettee yaaddu, maaloo 991 bilbili yookaan nama amantu argi. Dhiheenya kana waan ulfaataan isa kami?'],
    other: ['Natti himuu keef galatoomi. Gaariitti hubachuu barbaada. Waan taasisaa jiru yookaan amma waan si caalaatti barbaachisu xiqqoo natti himuu dandeessaa?', 'Si dhaggeeffadha. Kun waa\'ee nageenya kee, fayyaa kee, maatii kee moo waan biraati? "Gargaarsa barbaadi" tuqiitii tajaajila ilaaluu dandeessa.'],
  },
};

export function topicReply(lang: Lang, text: string, turn: number): string {
  const variants = REPLY[lang][topicOf(text)];
  return variants[Math.abs(turn) % variants.length];
}

// ---------- asking to contact the ambulance, police or fire service ----------
export type Contact = 'police' | 'ambulance' | 'fire';
export const CONTACT_NUMBER: Record<Contact, string> = { police: '991', ambulance: '907', fire: '939' };

const SERVICE_WORDS: Record<Contact, string[]> = {
  police: ['police', '991', 'ፖሊስ', 'poolisii'],
  ambulance: ['ambulance', '907', 'paramedic', 'አምቡላንስ', 'amba\'laansii', 'ambulaansii'],
  fire: ['fire brigade', 'fire service', 'firefighter', '939', 'እሳት አደጋ', 'ibsaa'],
};
const INTENT = ['contact', 'call', 'number', 'reach', 'need', 'want', 'send', 'bring', 'get ', 'talk to', 'phone', 'help me', 'ደውይ', 'መደወል', 'ቁጥር', 'እፈልጋለሁ', 'ልደውል', 'አስፈልጎኛል', 'bilbil', 'lakkoofsa', 'barbaada', 'barbaadha', 'qunnam'];

// Which emergency services she is asking to contact (empty when she is only asking about them).
export function contactsAsked(text: string): Contact[] {
  const s = text.toLowerCase();
  const found = (Object.keys(SERVICE_WORDS) as Contact[]).filter((c) => SERVICE_WORDS[c].some((w) => s.includes(w)));
  if (found.length === 0) return [];
  const wantsContact = INTENT.some((w) => s.includes(w));
  // "ambulance" on its own is almost always a request for one
  if (wantsContact || found.includes('ambulance')) return found;
  return [];
}

const NAME: Record<Lang, Record<Contact, string>> = {
  en: { police: 'Police', ambulance: 'Ambulance', fire: 'Fire service' },
  am: { police: 'ፖሊስ', ambulance: 'አምቡላንስ', fire: 'እሳት አደጋ' },
  om: { police: 'Poolisii', ambulance: 'Amba\'laansii', fire: 'Ibsaa' },
};

export function contactReply(lang: Lang, contacts: Contact[]): string {
  const list = contacts.map((c) => `${NAME[lang][c]} ${CONTACT_NUMBER[c]}`).join(', ');
  if (lang === 'am') {
    return `እዚህ ከአንቺ ጋር ነኝ፤ ጥሪ ስላቀረብሽ ደስ ብሎኛል። እርዳታ በፍጥነት ሊደርስ ይችላል። ደህና ከሆነ አሁን ደውይ፦ ${list}። ጥሪዎቹ ነፃ ናቸው። ሁሉንም ማስረዳት አያስፈልግም፤ የት እንዳለሽና እርዳታ እንደምትፈልጊ ብቻ ንገሪ። ብቻሽን አይደለሽም። ከታች ያሉትን ቁልፎች በመጫን መደወል ትችያለሽ።`;
  }
  if (lang === 'om') {
    return `Asuma si wajjin jira; na quunnamuu keetti gammadeera. Gargaarsi variitti dhufuu danda\'a. Yoo nageenya qabdu, amma bilbili: ${list}. Bilbilli kun bilisaa dha. Hunda ibsuun si hin barbaachisu; iddoo jirtuu fi gargaarsa akka barbaaddu qofa himi. Kophaa hin taane. Furtuuwwan armaan gaditti argaman tuquudhaan bilbiluu dandeessa.`;
  }
  return `I am here with you, and I am glad you reached out. Help can come quickly. If it is safe, call now: ${list}. These calls are free. You do not have to explain everything; just say where you are and that you need help. You are not alone. You can tap the buttons below to call.`;
}
