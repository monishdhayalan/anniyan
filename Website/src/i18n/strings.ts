// Every word the user reads, in both languages. Keys are used by data-i18n attributes
// and by t() in code. Tamil copy should be proofread by a native speaker before launch.

export type Lang = 'en' | 'ta';

export const strings = {
  en: {
    'lang.switch': 'தமிழ்',
    'meta.description': 'ANNIYAN.COM: a fantasy court beneath the ruins, where the Reaper hears every complaint and passes judgement.',
    'sound.label': 'Sound',

    'wait.enter': 'Touch the stone to enter the court',
    'wait.hint': 'The Reaper is listening',

    'loading.title': 'Summoning the Reaper',
    'loading.lines': 'Opening the gates of judgement|Waking the buffalo|Lighting the green fire|Unrolling the scrolls of sin',

    'nav.label': 'Court chambers',
    'nav.welcome': 'Welcome',
    'nav.laws': 'Vithera Needhi',
    'nav.punishments': 'Punishments',
    'nav.complaints': 'Complaints',

    'talk.heading': 'What is the crime?',
    'talk.box': 'Talk box',
    'talk.who': 'Who did wrong?',
    'talk.whoPlaceholder': 'A name, a role or a description',
    'talk.what': 'What did they do?',
    'talk.whatPlaceholder': 'Tell the Reaper everything. No wrong is too small…',
    'talk.submit': 'Deliver to judgement',
    'talk.needWho': 'Name the wrongdoer first.',
    'talk.needWhat': 'Describe the wrong in a few more words.',
    'talk.reaper': 'Speak. I am listening.',

    'verdict.title': 'The verdict',
    'verdict.case': 'Case',
    'verdict.accused': 'The accused',
    'verdict.crime': 'The crime',
    'verdict.sentence': 'Sentenced to',
    'verdict.sealed': 'The sentence is sealed. The Reaper rides tonight.',
    'verdict.again': 'File another complaint',
    'verdict.all': 'See every punishment',
    'verdict.share': 'Share the verdict',
    'verdict.sharing': 'Carving the stone…',
    'verdict.saved': 'Saved to your device',
    'verdict.shared': 'The verdict is shared',
    'verdict.shareHint': 'Makes an image of this verdict, with the name and crime you wrote.',
    'verdict.fantasy': 'A fantasy court. No real person is judged.',
    'verdict.shareFailed': 'The stone cracked. Try again.',
    'verdict.shareText': 'The Reaper of ANNIYAN.COM has sentenced {accused} to {punishment}.',
    'verdict.judging': 'The idol is weighing the sin…',

    'panel.close': 'Close',
    'welcome.title': 'Welcome to the court of Anniyan',
    'welcome.body': 'Beneath the ruined stone lies the realm of the Reaper. Every wrong done in the world above, every bribe, every lie, every cruelty, is written here and weighed by the horned idol. Tell the Reaper what was done, and he will choose the punishment the scriptures reserve for it.',
    'welcome.how1': 'Open the talk box and name the wrongdoer.',
    'welcome.how2': 'Describe the crime in your own words.',
    'welcome.how3': 'Deliver it to judgement and witness the sentence in the realm below.',
    'welcome.note': 'This is a fantasy court. No real person is judged or harmed, and complaints stay in this browser.',
    'welcome.gate': 'Return to the gate',
    'welcome.start': 'File a complaint',

    'laws.title': 'Vithera Needhi: the laws of judgement',
    'laws.intro': 'The Reaper judges by an old code. These are its laws, carved into the walls of the court.',

    'punishments.title': 'The punishments',
    'punishments.intro': 'Each sin has its own hell. These are the sentences the Reaper may pass.',
    'punishments.for': 'For',

    'complaints.title': 'Complaints filed',
    'complaints.intro': 'Every complaint you have delivered to the court from this browser.',
    'complaints.empty': 'No complaint has been filed yet. The court waits.',
    'complaints.new': 'File a complaint',
    'complaints.clear': 'Erase the records',
    'complaints.clearConfirm': 'Yes, erase them all',
    'complaints.clearWarn': 'Every complaint filed from this browser will be erased. This cannot be undone.',
  },

  ta: {
    'lang.switch': 'English',
    'meta.description': 'ANNIYAN.COM: இடிபாடுகளுக்குக் கீழே ஒரு கற்பனை நீதிமன்றம்; காலன் ஒவ்வொரு புகாரையும் கேட்டுத் தீர்ப்பு வழங்குகிறான்.',
    'sound.label': 'ஒலி',

    'wait.enter': 'நீதிமன்றத்தில் நுழைய கல்லைத் தொடுங்கள்',
    'wait.hint': 'எமன் கேட்டுக்கொண்டிருக்கிறான்',

    'loading.title': 'எமனை அழைக்கிறோம்',
    'loading.lines': 'தீர்ப்பின் வாயில்கள் திறக்கின்றன|எருமை விழிக்கிறது|பச்சை நெருப்பு எரிகிறது|பாவச் சுவடிகள் விரிகின்றன',

    'nav.label': 'நீதிமன்ற அறைகள்',
    'nav.welcome': 'வரவேற்பு',
    'nav.laws': 'விதுர நீதி',
    'nav.punishments': 'தண்டனைகள்',
    'nav.complaints': 'புகார்கள்',

    'talk.heading': 'குற்றம் ?',
    'talk.box': 'பேசும் பெட்டி',
    'talk.who': 'தவறு செய்தவர் யார்?',
    'talk.whoPlaceholder': 'பெயர், பதவி அல்லது அடையாளம்',
    'talk.what': 'அவர்கள் என்ன செய்தார்கள்?',
    'talk.whatPlaceholder': 'எமனிடம் அனைத்தையும் சொல்லுங்கள். எந்தத் தவறும் சிறியதல்ல…',
    'talk.submit': 'தீர்ப்புக்கு அனுப்பு',
    'talk.needWho': 'முதலில் தவறு செய்தவரைக் குறிப்பிடுங்கள்.',
    'talk.needWhat': 'தவறை இன்னும் சில வார்த்தைகளில் விவரியுங்கள்.',
    'talk.reaper': 'சொல். நான் கேட்கிறேன்.',

    'verdict.title': 'தீர்ப்பு',
    'verdict.case': 'வழக்கு',
    'verdict.accused': 'குற்றம் சாட்டப்பட்டவர்',
    'verdict.crime': 'குற்றம்',
    'verdict.sentence': 'விதிக்கப்பட்ட தண்டனை',
    'verdict.sealed': 'தண்டனை முத்திரையிடப்பட்டது. இன்றிரவு எமன் புறப்படுகிறான்.',
    'verdict.again': 'மற்றொரு புகார் அளி',
    'verdict.all': 'அனைத்து தண்டனைகளையும் காண்க',
    'verdict.share': 'தீர்ப்பைப் பகிர்',
    'verdict.sharing': 'கல்லில் செதுக்குகிறது…',
    'verdict.saved': 'உங்கள் சாதனத்தில் சேமிக்கப்பட்டது',
    'verdict.shared': 'தீர்ப்பு பகிரப்பட்டது',
    'verdict.shareHint': 'நீங்கள் எழுதிய பெயர் மற்றும் குற்றத்துடன் இந்தத் தீர்ப்பின் படத்தை உருவாக்கும்.',
    'verdict.fantasy': 'ஒரு கற்பனை நீதிமன்றம். எந்த உண்மையான நபரும் தீர்ப்பிடப்படுவதில்லை.',
    'verdict.shareFailed': 'கல் உடைந்தது. மீண்டும் முயலவும்.',
    'verdict.shareText': 'ANNIYAN.COM-இன் எமன் {accused} என்பவருக்கு {punishment} தண்டனை விதித்துள்ளான்.',
    'verdict.judging': 'சிலை பாவத்தை எடைபோடுகிறது…',

    'panel.close': 'மூடு',
    'welcome.title': 'அந்நியன் நீதிமன்றத்திற்கு வரவேற்கிறோம்',
    'welcome.body': 'சிதைந்த கற்களுக்கு அடியில் எமனின் உலகம் இருக்கிறது. மேலுலகில் நடக்கும் ஒவ்வொரு தவறும், ஒவ்வொரு லஞ்சமும், ஒவ்வொரு பொய்யும், ஒவ்வொரு கொடுமையும் இங்கே எழுதப்பட்டு, கொம்புச் சிலையால் எடைபோடப்படுகிறது. நடந்ததை எமனிடம் சொல்லுங்கள்; அந்தப் பாவத்திற்கு வேதங்கள் வகுத்த தண்டனையை அவன் தேர்ந்தெடுப்பான்.',
    'welcome.how1': 'பேசும் பெட்டியைத் திறந்து தவறு செய்தவரைக் குறிப்பிடுங்கள்.',
    'welcome.how2': 'குற்றத்தை உங்கள் சொந்த வார்த்தைகளில் விவரியுங்கள்.',
    'welcome.how3': 'அதைத் தீர்ப்புக்கு அனுப்பி, கீழுலகில் தண்டனையைக் காணுங்கள்.',
    'welcome.note': 'இது ஒரு கற்பனை நீதிமன்றம். எந்த உண்மையான நபரும் தீர்ப்பிடப்படுவதில்லை; புகார்கள் இந்த உலாவியிலேயே இருக்கும்.',
    'welcome.gate': 'வாயிலுக்குத் திரும்பு',
    'welcome.start': 'புகார் அளி',

    'laws.title': 'விதுர நீதி: தீர்ப்பின் சட்டங்கள்',
    'laws.intro': 'எமன் ஒரு பழைய நெறியின்படி தீர்ப்பளிக்கிறான். நீதிமன்றச் சுவர்களில் செதுக்கப்பட்ட அதன் சட்டங்கள் இவை.',

    'punishments.title': 'தண்டனைகள்',
    'punishments.intro': 'ஒவ்வொரு பாவத்திற்கும் தனி நரகம் உண்டு. எமன் விதிக்கக்கூடிய தண்டனைகள் இவை.',
    'punishments.for': 'யாருக்கு',

    'complaints.title': 'அளிக்கப்பட்ட புகார்கள்',
    'complaints.intro': 'இந்த உலாவியிலிருந்து நீங்கள் நீதிமன்றத்திற்கு அனுப்பிய ஒவ்வொரு புகாரும்.',
    'complaints.empty': 'இதுவரை எந்தப் புகாரும் அளிக்கப்படவில்லை. நீதிமன்றம் காத்திருக்கிறது.',
    'complaints.new': 'புகார் அளி',
    'complaints.clear': 'பதிவுகளை அழி',
    'complaints.clearConfirm': 'ஆம், அனைத்தையும் அழி',
    'complaints.clearWarn': 'இந்த உலாவியிலிருந்து அளித்த அனைத்து புகார்களும் அழிக்கப்படும். இதைத் திரும்பப் பெற முடியாது.',
  },
} as const satisfies Record<Lang, Record<string, string>>;

export type StringKey = keyof typeof strings.en;
