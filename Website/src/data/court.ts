// The court's content: its laws and its punishments, in both languages.
// Punishment names follow the hells of the Garuda Purana; the descriptions are this site's own
// fantasy retelling. Keywords (lower case, English and Tamil) steer which punishment a complaint gets.

import type { Lang } from '../i18n/strings';

type Bi = Record<Lang, string>;

export interface Law { title: Bi; text: Bi }

export interface Punishment {
  id: string;
  name: Bi;
  sin: Bi;
  torment: Bi;
  keywords: string[];
}

export const laws: Law[] = [
  {
    title: { en: 'No wrong is small', ta: 'எந்தத் தவறும் சிறியதல்ல' },
    text: {
      en: 'A wrong that is forgiven because it is small teaches the wrongdoer to grow it. Every sin is written down.',
      ta: 'சிறியது என்று மன்னிக்கப்படும் தவறு, அதைப் பெரிதாக்கவே கற்றுக்கொடுக்கிறது. ஒவ்வொரு பாவமும் எழுதப்படுகிறது.',
    },
  },
  {
    title: { en: 'Power is a debt', ta: 'அதிகாரம் ஒரு கடன்' },
    text: {
      en: 'The higher the seat, the heavier the sentence. Those trusted to protect others are judged twice.',
      ta: 'இருக்கை உயர உயர, தண்டனை கனக்கும். பிறரைக் காக்க நம்பப்பட்டவர்கள் இருமுறை தீர்ப்பிடப்படுவார்கள்.',
    },
  },
  {
    title: { en: 'Delay is its own sin', ta: 'தாமதமும் ஒரு பாவம்' },
    text: {
      en: 'Duty left undone is a wound left open. The one who makes the helpless wait is not innocent.',
      ta: 'செய்யாமல் விட்ட கடமை, திறந்தே கிடக்கும் காயம். ஆதரவற்றவரைக் காத்திருக்க வைப்பவர் குற்றமற்றவர் அல்ல.',
    },
  },
  {
    title: { en: 'The truth, in full', ta: 'முழு உண்மை' },
    text: {
      en: 'The court hears only the truth. A false complaint returns, with its punishment, to the one who made it.',
      ta: 'நீதிமன்றம் உண்மையை மட்டுமே கேட்கும். பொய்யான புகார், அதன் தண்டனையோடு, அதைச் சொன்னவரிடமே திரும்பும்.',
    },
  },
  {
    title: { en: 'Silence is consent', ta: 'மௌனம் சம்மதம்' },
    text: {
      en: 'Whoever watches a wrong and says nothing lends it strength. Speaking is the first act of justice.',
      ta: 'தவறைப் பார்த்தும் பேசாதவர் அதற்கு வலிமை தருகிறார். பேசுவதே நீதியின் முதல் செயல்.',
    },
  },
  {
    title: { en: 'Each sin, its own hell', ta: 'ஒவ்வொரு பாவத்திற்கும் தனி நரகம்' },
    text: {
      en: 'The punishment is shaped by the crime. The cruel meet cruelty; the greedy are fed what they hoarded.',
      ta: 'குற்றமே தண்டனையை வடிவமைக்கிறது. கொடியவர் கொடுமையைச் சந்திப்பர்; பேராசைக்காரர் பதுக்கியதையே உண்பர்.',
    },
  },
  {
    title: { en: 'No one is above the court', ta: 'நீதிமன்றத்திற்கு மேல் யாரும் இல்லை' },
    text: {
      en: 'Not wealth, not rank, not name. Before the horned idol every soul weighs the same.',
      ta: 'செல்வமோ, பதவியோ, பெயரோ அல்ல. கொம்புச் சிலையின் முன் ஒவ்வொரு ஆன்மாவும் ஒரே எடைதான்.',
    },
  },
];

export const punishments: Punishment[] = [
  {
    id: 'kumbhipakam',
    name: { en: 'Kumbhipakam', ta: 'கும்பிபாகம்' },
    sin: { en: 'Cruelty to the helpless and to animals', ta: 'ஆதரவற்றவர்களுக்கும் விலங்குகளுக்கும் இழைக்கும் கொடுமை' },
    torment: {
      en: 'Lowered slowly into a great cauldron of boiling oil, again and again, until the cruelty is cooked out of the soul.',
      ta: 'கொதிக்கும் எண்ணெய் நிறைந்த பெரும் கொப்பரையில், ஆன்மாவிலிருந்து கொடுமை வெந்து போகும் வரை, மீண்டும் மீண்டும் மெல்ல இறக்கப்படுவார்கள்.',
    },
    keywords: ['cruel', 'beat', 'abuse', 'hurt', 'animal', 'dog', 'cat', 'torture', 'violen', 'harass', 'assault', 'கொடுமை', 'அடித்', 'துன்புறு', 'விலங்கு'],
  },
  {
    id: 'sukaramukham',
    name: { en: 'Sukaramukham', ta: 'சூகரமுகம்' },
    sin: { en: 'Bribery, and the abuse of power over the innocent', ta: 'லஞ்சமும், அப்பாவிகள் மீதான அதிகார துஷ்பிரயோகமும்' },
    torment: {
      en: 'Crushed between the stones of the Reaper\'s mill, as they once ground the innocent to take their coins.',
      ta: 'அப்பாவிகளை நசுக்கிக் காசு பறித்ததைப் போலவே, எமனின் அரவைக் கற்களுக்கு இடையில் நசுக்கப்படுவார்கள்.',
    },
    keywords: ['bribe', 'corrupt', 'lanjam', 'police', 'politic', 'minister', 'official', 'power', 'kickback', 'லஞ்ச', 'ஊழல்', 'காவல்', 'அரசியல்'],
  },
  {
    id: 'andhakoopam',
    name: { en: 'Andhakoopam', ta: 'அந்தகூபம்' },
    sin: { en: 'Neglect of duty, and making the helpless wait', ta: 'கடமை தவறுதலும், ஆதரவற்றவர்களைக் காக்க வைத்தலும்' },
    torment: {
      en: 'Thrown into a lightless well where every forgotten file and unanswered plea returns as a creature that bites.',
      ta: 'ஒளியில்லாக் கிணற்றில் வீசப்படுவார்கள்; அங்கே மறக்கப்பட்ட ஒவ்வொரு கோப்பும் பதிலளிக்கப்படாத ஒவ்வொரு வேண்டுகோளும் கடிக்கும் உயிரினமாகத் திரும்பி வரும்.',
    },
    keywords: ['neglect', 'ignore', 'duty', 'officer', 'office', 'government', 'delay', 'late', 'lazy', 'wait', 'hospital', 'doctor', 'கடமை', 'அதிகாரி', 'தாமத', 'அலுவலக', 'மருத்துவ'],
  },
  {
    id: 'tamisram',
    name: { en: 'Tamisram', ta: 'தாமிஸ்ரம்' },
    sin: { en: 'Theft, fraud and seizing what belongs to others', ta: 'திருட்டு, மோசடி, பிறர் உடைமையைப் பறித்தல்' },
    torment: {
      en: 'Bound in a darkness so complete that they cannot find even themselves, beaten by the shadows of what they stole.',
      ta: 'தங்களைக் கூடக் காண முடியாத முழு இருளில் கட்டப்பட்டு, தாங்கள் திருடியவற்றின் நிழல்களால் அடிக்கப்படுவார்கள்.',
    },
    keywords: ['steal', 'stole', 'theft', 'thief', 'rob', 'fraud', 'scam', 'money', 'loan', 'land', 'property', 'திருட', 'மோசடி', 'பணம்', 'கொள்ளை', 'நிலம்'],
  },
  {
    id: 'asipatravanam',
    name: { en: 'Asipatravanam', ta: 'அசிபத்ரவனம்' },
    sin: { en: 'Betrayal, lies and broken promises', ta: 'துரோகம், பொய், மீறிய வாக்குறுதிகள்' },
    torment: {
      en: 'Chased through a forest whose leaves are blades, every leaf a promise they broke.',
      ta: 'இலைகள் எல்லாம் கத்திகளாக இருக்கும் காட்டில் துரத்தப்படுவார்கள்; ஒவ்வொரு இலையும் அவர்கள் மீறிய ஒரு வாக்குறுதி.',
    },
    keywords: ['betray', 'promise', 'lie', 'liar', 'lied', 'cheat', 'traitor', 'fake', 'ஏமாற்', 'பொய்', 'துரோக', 'வாக்கு'],
  },
  {
    id: 'krimibhojanam',
    name: { en: 'Krimibhojanam', ta: 'கிருமிபோஜனம்' },
    sin: { en: 'Greed, hoarding and poisoning what others eat', ta: 'பேராசை, பதுக்கல், பிறர் உணவில் கலப்படம்' },
    torment: {
      en: 'Cast into a pit of worms and made to eat as they ate, while the worms feast on them in turn.',
      ta: 'புழுக்கள் நிறைந்த குழியில் தள்ளப்பட்டு, அவர்கள் உண்டதைப் போலவே உண்ண வைக்கப்படுவார்கள்; புழுக்களோ அவர்களை உண்ணும்.',
    },
    keywords: ['food', 'adulter', 'hoard', 'greed', 'selfish', 'price', 'black market', 'ration', 'hotel', 'restaurant', 'உணவு', 'கலப்பட', 'பதுக்க', 'பேராசை', 'விலை'],
  },
  {
    id: 'dandasookam',
    name: { en: 'Dandasookam', ta: 'தந்தசூகம்' },
    sin: { en: 'Tormenting, bullying and stalking others', ta: 'பிறரைத் துன்புறுத்துதல், மிரட்டுதல், பின்தொடர்தல்' },
    torment: {
      en: 'Coiled by five-headed serpents that hiss every cruel word back at them, one bite for each.',
      ta: 'ஐந்து தலை நாகங்களால் சுற்றப்படுவார்கள்; அவர்கள் பேசிய ஒவ்வொரு கொடுஞ்சொல்லுக்கும் ஒரு கடி.',
    },
    keywords: ['bully', 'stalk', 'tease', 'ragging', 'threat', 'troll', 'insult', 'mock', 'blackmail', 'மிரட்ட', 'கேலி', 'பின்தொடர', 'அவமான'],
  },
  {
    id: 'kalasutram',
    name: { en: 'Kalasutram', ta: 'காலசூத்திரம்' },
    sin: { en: 'Disrespect and abandonment of parents and elders', ta: 'பெற்றோரையும் முதியோரையும் அவமதித்தல், கைவிடுதல்' },
    torment: {
      en: 'Left on a plain of burning copper under two suns, with no shade, as they left their elders without care.',
      ta: 'முதியோரைக் கவனிப்பின்றி விட்டதைப் போலவே, நிழலில்லாமல் இரு சூரியன்களின் கீழ் எரியும் செப்புச் சமவெளியில் விடப்படுவார்கள்.',
    },
    keywords: ['parent', 'mother', 'father', 'elder', 'old age', 'grandmother', 'grandfather', 'abandon', 'அம்மா', 'அப்பா', 'பெற்றோர்', 'முதிய', 'தாத்தா', 'பாட்டி'],
  },
  {
    id: 'vaitarani',
    name: { en: 'Vaitarani', ta: 'வைதரணி' },
    sin: { en: 'Fouling the land, the water and the air that all share', ta: 'அனைவருக்கும் பொதுவான நிலம், நீர், காற்றை மாசுபடுத்துதல்' },
    torment: {
      en: 'Made to cross the river Vaitarani, thick with everything they dumped, with no ferry and no far shore in sight.',
      ta: 'அவர்கள் கொட்டிய அனைத்தும் நிறைந்த வைதரணி நதியை, படகும் எதிர்க்கரையும் இன்றிக் கடக்க வைக்கப்படுவார்கள்.',
    },
    keywords: ['pollut', 'garbage', 'litter', 'spit', 'river', 'waste', 'plastic', 'dump', 'smoke', 'noise', 'traffic', 'குப்பை', 'மாசு', 'நதி', 'எச்சில்', 'சாலை'],
  },
];
