import type { HistoricalCharacterVisualSheet, ThinkerArchetypeId } from '../shared/types.ts';

export const HISTORICAL_CHARACTER_SHEETS: Record<
  ThinkerArchetypeId,
  HistoricalCharacterVisualSheet
> = {
  // Seat 01 — Ancient Greece: Plato
  architect: {
    characterId: 'architect',
    civilizationNumber: '03',
    civilization: 'Ancient Greece (Athens)',
    displayName: 'Plato',
    nativeName: 'Πλάτων (Plátōn)',
    dates: 'c. 428/427 – 348/347 BCE',
    eraContext: 'Classical Athenian Polis · Founder of the Academy',
    historicalRole: 'Athenian philosopher, dialectician, and founder of the Academy',
    facialProfile:
      'Mature Athenian citizen (~60s) with broad shoulders, high domed forehead, weathered Mediterranean olive-bronze skin, deep-set thoughtful eyes, and natural facial asymmetry.',
    groomingAndHair:
      'Receding silver-grey curled hair and neatly trimmed classical Greek full beard and mustache—distinct from Spartan unkempt beards or clean-shaven Roman imperial portraits.',
    costumeConstruction:
      'Natural undyed off-white wool chiton beneath a draped cream-ivory himation folded diagonally across the left shoulder and waist; leather Greek sandals (no Roman senator toga).',
    seatedPostureAndGesture:
      'Seated forward slightly on a carved stone bench, left hand resting on knee holding a rolled papyrus while the right hand sketches geometric proportions toward the tablet.',
    dedicatedEnvironmentItems: [
      'Pythagorean & Platonic geometry slate tablet',
      'Rolled Attic papyrus scrolls in cylindrical reed basket',
      'Bronze compass-divider & stylus',
    ],
    materials: ['Unbleached hand-loomed Greek wool', 'Aged vegetable-tanned leather', 'Pentelic limestone', 'Papyrus reed'],
    colorPalette: [
      { name: 'Athenian Indigo Himation', hex: '#1E324D' },
      { name: 'Pleated Cream Chiton', hex: '#E6DEC8' },
      { name: 'Woven Gold Border', hex: '#B5894A' },
      { name: 'Mediterranean Skin', hex: '#C69572' },
    ],
    museumAndScholarlySources: [
      'Roman marble copies after Silanion’s c. 370 BCE bronze portrait (Capitoline Museum & Altes Museum Berlin)',
      'British Museum Classical Greek Sculpture & Vase Costume Archive (chiton & himation draping)',
      'Diogenes Laertius, Lives of Eminent Philosophers, Book III',
    ],
    facialReferenceLimitation:
      'No life mask survives; appearance relies on Roman marble copies (Altes Museum / Capitoline type) believed to descend from Silanion’s 4th-century BCE Academy portrait.',
    designDecisions: [
      {
        aspect: 'Face & Likeness',
        decision: 'Broad-shouldered elder with high forehead, silver-grey curled hair, full grey beard, and natural wrinkles.',
        basis: 'Inscribed Roman copies of Silanion portrait type & uploaded Greek forum portrait reference.',
        confidence: 'Moderate',
        limitation: 'Roman copies transmit standardized 4th-century Greek philosopher idealization alongside likeness.',
      },
      {
        aspect: 'Costume Construction',
        decision: 'Natural cream pleated chiton + deep indigo gold-bordered himation draped diagonally; leather Greek sandals.',
        basis: 'Uploaded Greek scholar visual reference & Classical Attic reliefs.',
        confidence: 'High',
        limitation: 'Exact shade of everyday wool dye varied historically.',
      },
      {
        aspect: 'Hair & Grooming',
        decision: 'Silver-grey curled hair and trimmed classical beard.',
        basis: 'Capitoline & Munich herm portrait tradition.',
        confidence: 'Moderate',
        limitation: 'Beard length varied across copies.',
      },
      {
        aspect: 'Objects & Desk',
        decision: 'Geometry tablet, bronze divider, and papyrus scrolls.',
        basis: 'Academy mathematical curriculum documented by Aristotle and Proclus.',
        confidence: 'High',
        limitation: 'Reconstructed generic 4th-century BCE Athenian desk props.',
      },
    ],
    characterSummaryVoice:
      'Plato speaks with architectural Athenian precision—defining terms rigorously before testing whether transient shadows reflect enduring rational forms.',
    referencePortraitPath: '/assets/aistudio/Stoic_Philosopher_in_a_Marble_Forum_ad40e585.png',
  },

  // Seat 02 — Ancient China: Confucius
  poet: {
    characterId: 'poet',
    civilizationNumber: '06',
    civilization: 'Ancient China (Lu State)',
    displayName: 'Confucius (Kong Fuzi)',
    nativeName: '孔子 (Kǒng Fūzǐ)',
    dates: 'trad. 551 – 479 BCE',
    eraContext: 'Late Spring & Autumn Period · Zhou Ritual Tradition',
    historicalRole: 'Teacher, editor of classical Odes & ritual philosophy',
    facialProfile:
      'Dignified mature East Asian elder (~60s), prominent brow ridge, attentive calm eyes, weathered cheek lines, and subtle asymmetric smile of measured warmth.',
    groomingAndHair:
      'Gathered silver-streaked hair tied in a traditional topknot with hairpin and long flowing grey-streaked whiskers and beard—explicitly avoiding later Qing queues.',
    costumeConstruction:
      'Pre-imperial layered shenyi cross-collar robe wrapped right-over-left (youren) in deep slate-indigo with bronze-gold woven border over natural off-white inner collar and under-robe, plus wide woven waist sash.',
    seatedPostureAndGesture:
      'Seated with unhurried composure on a carved dark-lacquer Chinese scholar seat, holding a bound bamboo slip bundle while the right hand marks poetic cadence.',
    dedicatedEnvironmentItems: [
      'Bound bamboo manuscript slips (jiandu) tied with hemp cord',
      'Carved slate inkstone & wolf-hair calligraphy brush',
      'Bronze ritual cup & Odes scroll',
    ],
    materials: ['Woven hemp & raw silk (shenyi)', 'Split cured bamboo (jiandu)', 'Carved Duan/slate stone', 'Dark lacquered wood'],
    colorPalette: [
      { name: 'Slate Indigo Shenyi', hex: '#1D283A' },
      { name: 'Inner Collar Linen', hex: '#E5DEC9' },
      { name: 'Bronze Gold Border', hex: '#A47D44' },
      { name: 'East Asian Complexion', hex: '#D2A884' },
    ],
    museumAndScholarlySources: [
      'Mashan Chu Tomb No. 1 (Jianglin) & Mawangdui archaeological cross-collar shenyi robes',
      'Guodian & Shanghai Museum Warring States bamboo-slip manuscripts (jiandu)',
      'Analects (Lunyu) & Book of Rites (Liji, "Shenyi" chapter garment specifications)',
    ],
    facialReferenceLimitation:
      'No contemporary portraits exist; Tang (Wu Daozi) and Ming paintings are late idealizations. Presented as an interpretive late Spring & Autumn period scholar reconstruction.',
    designDecisions: [
      {
        aspect: 'Face & Likeness',
        decision: 'Mature, expressive Spring & Autumn scholar face free of Ming grotesque exaggerations.',
        basis: 'Uploaded elder scholar reference & realistic elder human anatomy.',
        confidence: 'Interpretive Reconstruction',
        limitation: 'Zero contemporary 6th–5th c. BCE portraiture survives.',
      },
      {
        aspect: 'Costume Construction',
        decision: 'Right-over-left (youren) cross-collar shenyi robe & woven gold-trimmed border over cream inner tunic; no Qing court clothes.',
        basis: 'Zhou/Warring States excavated textiles (Mashan Tomb) & Liji garment treatise.',
        confidence: 'High',
        limitation: 'Exact personal colors of Confucius’s everyday robes remain interpretive.',
      },
      {
        aspect: 'Hair & Grooming',
        decision: 'Traditional topknot with hairpin and natural greying beard.',
        basis: 'Uploaded reference & pre-Han funerary figurines.',
        confidence: 'Moderate',
        limitation: 'Topknot pin ornament varied regionally.',
      },
      {
        aspect: 'Objects & Desk',
        decision: 'Bound bamboo slips (jiandu), inkstone, and calligraphy brush—no paper books.',
        basis: 'Pre-paper Spring & Autumn and Warring States writing archaeology.',
        confidence: 'High',
        limitation: 'Standardized pre-Han scholarly desk layout.',
      },
    ],
    characterSummaryVoice:
      'Confucius illuminates human conduct through the cadence of the Odes, relational harmony (Li), and vivid everyday moral analogies.',
    referencePortraitPath: '/assets/aistudio/Elder_Scholar_with_Bamboo_Scrolls_21ceffb8.png',
  },

  // Seat 03 — Ethiopia / Africa: Zera Yacob
  questioner: {
    characterId: 'questioner',
    civilizationNumber: '07',
    civilization: 'Ethiopia (Axum & Enfraz Highlands)',
    displayName: 'Zera Yacob',
    nativeName: 'ዘርአ ያዕቆብ (Zärʾä Yaʿəqob)',
    dates: '1599 – 1692 CE',
    eraContext: '17th-Century Gondarine Era · Rationalist Hatata Tradition',
    historicalRole: 'Ethiopian philosopher, rationalist critic, and author of Hatata',
    facialProfile:
      'Mature 17th-century Highland Ethiopian scholar (~55–65) with rich deep umber-brown skin, finely etched thoughtful brow, alert questioning eyes, and natural facial asymmetry.',
    groomingAndHair:
      'Short closely textured dark curls touched with silver at temples and a neat rounded chin beard reflecting 17th-century Ethiopian ecclesiastical/scholarly grooming.',
    costumeConstruction:
      '17th-century Highland Ethiopian handspun cotton long tunic (kamis) draped with a layered woven cream cotton shemma/netela shawl beneath a deep burgundy-brown gold-bordered mantle.',
    seatedPostureAndGesture:
      'Seated slightly angled forward on a carved dark timber Ethiopian chair with subtle cross-inspired relief, holding an open Ge’ez leather-bound codex while the right hand invites rational inquiry.',
    dedicatedEnvironmentItems: [
      'Hand-stitched Ge’ez parchment codex in blind-tooled leather boards',
      'Split reed kalam pen & horn inkwell',
      'Woven reed manuscript satchel (mahdar)',
    ],
    materials: ['Handspun Ethiopian highland cotton (shemma)', 'Tanned goatskin leather', 'Vellum/parchment', 'Dark highland acacia wood'],
    colorPalette: [
      { name: 'Handspun Cream Shemma', hex: '#EDE4CF' },
      { name: 'Burgundy Mantle', hex: '#4A2422' },
      { name: 'Tibeb Ochre Gold', hex: '#BA8B3E' },
      { name: 'Ethiopian Complexion', hex: '#634130' },
    ],
    museumAndScholarlySources: [
      'British Library & Bibliothèque nationale de France (Abbadie Collection) 17th-century Ge’ez manuscripts',
      '17th-century Gondarine illuminated manuscript depictions of Ethiopian scholars & scribes',
      'Claude Sumner, Ethiopian Philosophy Vol. II: The Treatise of Zärʾä Yaʿəqob',
    ],
    facialReferenceLimitation:
      'No portrait from Zera Yacob’s lifetime survives; visual design is an interpretive historical reconstruction grounded in 17th-century Gondarine Ethiopian textile and manuscript culture.',
    designDecisions: [
      {
        aspect: 'Face & Likeness',
        decision: 'Distinct mature Highland Ethiopian scholar anatomy without generic pan-African stereotypes.',
        basis: 'Uploaded Ethiopian scholar portrait & 17th-century Highland manuscript traditions.',
        confidence: 'Interpretive Reconstruction',
        limitation: 'No direct lifetime likeness of Zera Yacob exists.',
      },
      {
        aspect: 'Costume Construction',
        decision: 'Handspun cream cotton tunic & shemma beneath burgundy-brown mantle with gold-ochre tibeb trim.',
        basis: 'Uploaded character reference & Gondarine-era mural attire.',
        confidence: 'Moderate',
        limitation: 'Exact weave pattern of Zera Yacob’s personal shemma is unknown.',
      },
      {
        aspect: 'Hair & Grooming',
        decision: 'Short natural curls and neatly trimmed beard without overstated monastic crowns.',
        basis: 'Consistent with lay/deacon scholarly figures in 17th-century Ethiopian illuminations.',
        confidence: 'Moderate',
        limitation: 'He lived in solitude for two years (1630–1632) and later as a teacher in Enfraz.',
      },
      {
        aspect: 'Objects & Desk',
        decision: 'Stitched Ge’ez parchment codex, reed pen, and leather mahdar satchel.',
        basis: 'Surviving 17th-century Ethiopian scribal tools (British Library / Mekelle collections).',
        confidence: 'High',
        limitation: 'The authorship debate around Hatata (17th c. vs 19th c. Conti Rossini thesis) is transparently noted.',
      },
    ],
    characterSummaryVoice:
      'Zera Yacob questions every inherited custom with calm rational light (hasaba), refusing blind authority where human reason detects contradiction.',
    referencePortraitPath: '/assets/aistudio/Scholar_of_the_Ancient_Monastery_ac5f713f.png',
  },

  // Seat 04 — Ancient Egypt: Ptahhotep
  storyteller: {
    characterId: 'storyteller',
    civilizationNumber: '05',
    civilization: 'Ancient Egypt (Old Kingdom, Fifth Dynasty)',
    displayName: 'Ptahhotep',
    nativeName: 'Ptḥ-ḥtp (Vizier under Djedkare Isesi)',
    dates: 'c. 24th Century BCE (Fifth Dynasty Tradition)',
    eraContext: 'Old Kingdom Memphis · Sebayt Moral Instruction Tradition',
    historicalRole: 'Fifth Dynasty vizier and traditional sage of The Maxims of Ptahhotep',
    facialProfile:
      'Venerable elderly Nile-valley official (~70s), warm reddish-brown sun-weathered bronze skin, dignified lined brow and high cheekbones reflecting lived administrative wisdom.',
    groomingAndHair:
      'Clean-shaven elder face with close-cropped silver-black hair reflecting Old Kingdom dignity (strictly avoiding anachronistic New Kingdom royal crowns).',
    costumeConstruction:
      'Crisp Old Kingdom bleached white natural linen pleated robe with wide sheer sleeves, ornate turquoise-blue-and-gold usekh broad collar, and matching blue-and-gold waist sash with front pendant tab.',
    seatedPostureAndGesture:
      'Seated upright in classic Old Kingdom dignity on a carved limestone seat, holding a rolled papyrus scroll and reed stylus beside his scribal palette.',
    dedicatedEnvironmentItems: [
      'Unrolled papyrus scroll with hieratic columns',
      'Slotted wooden scribal palette with red & black ochre ink cakes',
      'Alabaster water vessel & reed brushes',
    ],
    materials: ['Fine Old Kingdom flax linen', 'Faience/lapis-turquoise collar beads', 'Tura limestone', 'Nile papyrus reed'],
    colorPalette: [
      { name: 'Bleached Flax Linen', hex: '#EFE9D8' },
      { name: 'Usekh Lapis Turquoise', hex: '#286475' },
      { name: 'Egyptian Gold Trim', hex: '#C69244' },
      { name: 'Nile Bronze Skin', hex: '#9A6344' },
    ],
    museumAndScholarlySources: [
      'Mastaba Tomb of Ptahhotep (II) at Saqqara (Fifth Dynasty limestone reliefs)',
      'Metropolitan Museum of Art & Egyptian Museum Cairo Fifth Dynasty Official Statues',
      'Prisse Papyrus (Bibliothèque nationale de France, Middle Kingdom copy of Maxims of Ptahhotep)',
    ],
    facialReferenceLimitation:
      'His actual facial appearance is completely unknown; Fifth Dynasty tomb reliefs show idealized official types rather than realistic portraits. Explicitly presented as an interpretive reconstruction.',
    designDecisions: [
      {
        aspect: 'Face & Likeness',
        decision: 'Elder Egyptian official interpretive portrait showing authentic aging unlike idealized youth statues.',
        basis: 'Explicitly noted in The Maxims of Ptahhotep itself, where Ptahhotep speaks of old age.',
        confidence: 'Interpretive Reconstruction',
        limitation: 'No photographic or non-idealized Fifth Dynasty portrait exists.',
      },
      {
        aspect: 'Costume Construction',
        decision: 'Pleated white linen robe, turquoise-and-gold usekh collar & matching belt/tab; zero New Kingdom royal crowns.',
        basis: 'Uploaded Egyptian scribe visual reference & Saqqara mastaba reliefs.',
        confidence: 'High',
        limitation: 'Whether upper torso was bare or lightly draped in audience varied by ceremony.',
      },
      {
        aspect: 'Hair & Grooming',
        decision: 'Clean-shaven face and close-cropped silver-black hair.',
        basis: 'Uploaded portrait reference & Old Kingdom elite conventions.',
        confidence: 'High',
        limitation: 'Ceremonial wig vs. close-cropped natural hair in daily palace life.',
      },
      {
        aspect: 'Objects & Desk',
        decision: 'Papyrus roll, wooden scribal palette (black/red ink), reed brushes, alabaster jar.',
        basis: 'Old Kingdom "Seated Scribe" (Louvre) & Fifth Dynasty funerary scribal kits.',
        confidence: 'High',
        limitation: 'The Maxims survive via the later Middle Kingdom Prisse Papyrus rather than a Fifth Dynasty autograph.',
      },
    ],
    characterSummaryVoice:
      'Ptahhotep teaches through the cadence of Fifth Dynasty courtly counsel—turning abstract ethics into living human stories of speech, humility, and Ma’at.',
    referencePortraitPath: '/assets/aistudio/Egyptian_Scribe_in_Sunlit_Temple_54ac692d.png',
  },

  // Seat 05 — Persianate World: Ibn Sina (Avicenna)
  investigator: {
    characterId: 'investigator',
    civilizationNumber: '02',
    civilization: 'Persianate World (Bukhara & Isfahan)',
    displayName: 'Ibn Sina (Avicenna)',
    nativeName: 'ابوعلی سینا (Abū ʿAlī Sīnā)',
    dates: 'c. 980 – 1037 CE',
    eraContext: 'Medieval Samanid & Buyid Persianate Golden Age',
    historicalRole: 'Polymath physician, logician, and author of Al-Qanun fi al-Tibb',
    facialProfile:
      'Alert medieval Central Asian / Persianate physician (~45–52), warm olive complexion, keen dark empirical eyes, straight nose bridge, and subtle concentrated furrow of clinical scrutiny.',
    groomingAndHair:
      'Neatly trimmed dark brown-black beard and mustache beneath a finely wrapped medieval white/cream linen imamah turban wound around a low qalansuwa cap.',
    costumeConstruction:
      '10th–11th century Persianate/Central Asian layered scholarly dark emerald-teal gold-embroidered outer jubbah over deep navy qaba coat and crimson-gold waist sash (strictly avoiding anachronistic Achaemenid Persian attire).',
    seatedPostureAndGesture:
      'Seated upright on a carved timber-and-wool bench beside his geometric turquoise-accented desk, holding an open illuminated medical codex.',
    dedicatedEnvironmentItems: [
      'Open medical codex (Al-Qanun fi al-Tibb diagram style)',
      'Pierced brass planispheric astrolabe & brass mortar',
      'Reed qalam pen & ceramic inkwell',
    ],
    materials: ['Woven Khorasan wool & silk-blend jubbah', 'Fine bleached linen (imamah)', 'Hammered brass', 'Laid Samarkand paper'],
    colorPalette: [
      { name: 'Emerald Teal Jubbah', hex: '#1D3C34' },
      { name: 'Khorasan Navy Qaba', hex: '#1E2D44' },
      { name: 'Wrapped Cream Imamah', hex: '#ECE5D5' },
      { name: 'Crimson Gold Sash', hex: '#6E2424' },
    ],
    museumAndScholarlySources: [
      'Seljuk/early Islamic Nishapur ceramics & Samanid-era Central Asian figurative metalwork',
      'Metropolitan Museum of Art medieval Persian medical & astronomical manuscripts',
      'Dimitri Gutas, Avicenna and the Aristotelian Tradition',
    ],
    facialReferenceLimitation:
      'No contemporary 11th-century portrait exists; later Persian/European engravings (and modern Soviet/Iranian busts) are speculative. Reconstructed from Samanid/Buyid scholarly dress.',
    designDecisions: [
      {
        aspect: 'Face & Likeness',
        decision: 'Realistic 45–50-year-old Bukharan-Persian scholar without modern romanticized busts.',
        basis: 'Uploaded medieval scholar visual reference & Iranian/Central Asian features.',
        confidence: 'Interpretive Reconstruction',
        limitation: 'Zero contemporary likeness of Ibn Sina survives.',
      },
      {
        aspect: 'Costume Construction',
        decision: 'Deep emerald-teal jubbah over navy qaba coat, crimson-gold sash & wrapped cream imamah; no Achaemenid royal robes.',
        basis: 'Uploaded reference & 10th–12th century Khorasan dress traditions.',
        confidence: 'Moderate',
        limitation: 'Specific robe embroidery patterns varied by court patron.',
      },
      {
        aspect: 'Hair & Grooming',
        decision: 'Wrapped cream turban (imamah) with trimmed scholarly beard.',
        basis: 'Standard ulama & hakīm (physician-scholar) dress in 10th–11th century Buyid courts.',
        confidence: 'High',
        limitation: 'Exact tail-fold (taylasan) length varied regionally.',
      },
      {
        aspect: 'Objects & Desk',
        decision: 'Paper codex (Samarkand paper), brass astrolabe, apothecary mortar, reed qalam.',
        basis: '11th-century Islamicate scientific instruments (Met Museum) & paper manuscript culture.',
        confidence: 'High',
        limitation: 'Props represent authentic type-objects from medieval Persianate medicine and astronomy.',
      },
    ],
    characterSummaryVoice:
      'Ibn Sina separates clinical observation and logical demonstration from vague assertion—testing hypotheses against medical experience and rational proof.',
    referencePortraitPath: '/assets/aistudio/Medieval_Scholar_in_a_Golden_Library_0b2a66e7.png',
  },

  // Seat 06 — India: Adi Shankaracharya
  systems: {
    characterId: 'systems',
    civilizationNumber: '01',
    civilization: 'India (Kalady / Pan-Indian Advaita Tradition)',
    displayName: 'Adi Shankaracharya',
    nativeName: 'आदि शङ्कराचार्य (Ādi Śaṅkarācārya)',
    dates: 'approx. 8th Century CE (trad. c. 788–820 CE or early 8th c.)',
    eraContext: 'Early Medieval India · Advaita Vedanta Consolidation',
    historicalRole: 'Philosopher-ascetic, commentator on Upanishads, Brahma Sutras & Gita',
    facialProfile:
      'Focused, luminous yet restrained South Indian ascetic in his early 30s (reflecting traditional lifespan), lean refined facial structure, warm medium-deep South Asian bronze skin, composed eyes, and faint forehead vibhuti/chandan tripundra.',
    groomingAndHair:
      'Shaved monastic crown with clean ascetic brow and understated traditional three-line ash vibhuti mark (no exaggerated theatrical halos or royal gold crowns).',
    costumeConstruction:
      'Simple draped saffron-ochre handloom cotton kashaya robe with traditional shoulder-hood drape, double-strand wooden rudraksha mala, wooden danda staff held upright, and copper kamandalu vessel.',
    seatedPostureAndGesture:
      'Seated calmly in dignified Indian scholarly poise on a carved sandstone & lotus-accented seat, holding wooden danda staff in right hand and palm-leaf pothi manuscript beside his stand.',
    dedicatedEnvironmentItems: [
      'Bound palm-leaf manuscripts (tala-patra pothi) in wooden covers',
      'Carved wooden ascetic staff (danda) & water vessel (kamandalu)',
      'Engraved geometric Upanishadic / Advaita relationship diagram plate',
    ],
    materials: ['Handspun saffron-ochre cotton (kashaya)', 'Seasoned bamboo/rosewood (danda)', 'Dried palm leaf (tala-patra)', 'Burnished copper'],
    colorPalette: [
      { name: 'Ascetic Saffron Kashaya', hex: '#D47224' },
      { name: 'Deep Ochre Fold', hex: '#B44D1E' },
      { name: 'Palm-Leaf Manuscript', hex: '#CAB486' },
      { name: 'South Indian Complexion', hex: '#8A5A3E' },
    ],
    museumAndScholarlySources: [
      'Early medieval South Indian Pallava/Chola stone ascetics & monastic bronzes (Government Museum Chennai)',
      'Traditional Sanskrit Sannyasa danda & kashaya prescriptions (Sannyasa Upanishads)',
      'Sringeri / Kanchi palm-leaf manuscript preservation traditions (tala-patra pothi)',
    ],
    facialReferenceLimitation:
      'No portrait from the 8th century CE survives; all devotional paintings and calendar art date centuries later. Explicitly presented as a restrained ascetic historical reconstruction.',
    designDecisions: [
      {
        aspect: 'Face & Likeness',
        decision: 'Young-adult South Indian ascetic (~32 years old) avoiding modern calendar-art idealizations.',
        basis: 'Uploaded saffron scholar portrait & biographical lifespan tradition.',
        confidence: 'Interpretive Reconstruction',
        limitation: 'Zero 8th-century visual depictions exist.',
      },
      {
        aspect: 'Costume Construction',
        decision: 'Saffron-ochre cotton dhoti & hooded shoulder drape with double rudraksha strand; no ceremonial gold jewelry.',
        basis: 'Uploaded reference & classical Indian monastic garment rules.',
        confidence: 'Moderate',
        limitation: 'Shades of ochre/gerua dye varied naturally across regions.',
      },
      {
        aspect: 'Hair & Grooming',
        decision: 'Shaved monastic head and restrained matte ash tripundra with tilak mark.',
        basis: 'Dashanami monastic tradition.',
        confidence: 'Moderate',
        limitation: 'Exact sectarian forehead marking conventions evolved further after the 8th century.',
      },
      {
        aspect: 'Objects & Desk',
        decision: 'Wooden danda staff, kamandalu vessel, palm-leaf pothi bundle (not modern paper codex).',
        basis: 'Pre-modern South Indian monastic travel and palm-leaf writing culture.',
        confidence: 'High',
        limitation: 'Palm-leaf text layout follows enduring early medieval South Indian proportions.',
      },
    ],
    characterSummaryVoice:
      'Adi Shankaracharya maps systematic interconnections across epistemology, cosmology, and non-dual awareness—resolving apparent contradictions through careful levels of reality.',
    referencePortraitPath: '/assets/aistudio/Saffron_Scholar_in_an_Ancient_Temple_Courtyard_434bc019.png',
  },

  // Seat 07 — Ancient Rome: Seneca
  challenger: {
    characterId: 'challenger',
    civilizationNumber: '04',
    civilization: 'Ancient Rome (Corduba & Rome)',
    displayName: 'Seneca (Lucius Annaeus Seneca)',
    nativeName: 'Lucius Annaeus Seneca Minor',
    dates: 'c. 4 BCE – 65 CE',
    eraContext: 'Early Roman Empire (Julio-Claudian Court) · Roman Stoicism',
    historicalRole: 'Roman Stoic philosopher, dramatist, and imperial statesman',
    facialProfile:
      'Lean, keen-eyed mature Roman statesman (~60s) with weathered Mediterranean features, sharper jawline, furrowed brow of Stoic self-scrutiny, and realistic age lines around mouth and eyes.',
    groomingAndHair:
      'Short wavy silver-grey Roman hair and neatly trimmed short beard reflecting the uploaded Roman scholar reference, balancing Julio-Claudian court poise with mature Stoic dignity.',
    costumeConstruction:
      'Crisp natural cream Roman wool tunica beneath a deep imperial crimson gold-bordered Roman toga draped over the shoulder and fastened with an antique bronze fibula brooch, paired with leather Roman sandals.',
    seatedPostureAndGesture:
      'Seated with upright senatorial poise on a stone-and-bronze bench, holding a rolled epistle in left hand while right hand challenges an assumption crisply.',
    dedicatedEnvironmentItems: [
      'Hinged Roman wooden wax writing tablets (tabulae ceratae)',
      'Bronze Roman stylus & sealed scroll case (capsa)',
      'Rolled Moral Epistles (Epistulae Morales)',
    ],
    materials: ['Fine off-white Roman wool (tunica)', 'Deep crimson gold-bordered wool toga', 'Waxed beechwood', 'Cast bronze & leather'],
    colorPalette: [
      { name: 'Imperial Crimson Toga', hex: '#751D1D' },
      { name: 'Roman Cream Tunica', hex: '#E8E0CE' },
      { name: 'Bronze Gold Border', hex: '#B48844' },
      { name: 'Roman Skin Tone', hex: '#C99B79' },
    ],
    museumAndScholarlySources: [
      'Inscribed Socrates–Seneca Double Herm (Antikensammlung, Altes Museum, Berlin — only confirmed inscribed likeness)',
      'Ara Pacis Augustae & Museo Nazionale Romano toga draping reliefs',
      'Vindolanda & Pompeii wooden wax writing tablets (British Museum / Naples Archaeological Museum)',
    ],
    facialReferenceLimitation:
      'The famous disheveled bronze once called "Pseudo-Seneca" is now recognized as Hesiod/an unknown poet. The inscribed Berlin Double Herm (3rd c. CE copy after a 1st-c. portrait) provides our sole reliable facial tradition.',
    designDecisions: [
      {
        aspect: 'Face & Likeness',
        decision: 'Lean mature Roman face with short wavy silver hair and neatly trimmed beard matching the uploaded reference.',
        basis: 'Uploaded Roman scholar visual reference & Roman court portraiture.',
        confidence: 'Moderate',
        limitation: 'No contemporary 1st-century lifetime bust of Seneca survives intact.',
      },
      {
        aspect: 'Costume Construction',
        decision: 'Deep crimson gold-bordered Roman toga pinned with bronze brooch over cream wool tunica.',
        basis: 'Uploaded Roman portrait reference & Imperial Roman drapery studies.',
        confidence: 'High',
        limitation: 'In private letters (Epistles) Seneca often wore a simpler tunic; crimson toga reflects imperial court assembly.',
      },
      {
        aspect: 'Hair & Grooming',
        decision: 'Short wavy silver-grey Roman crop and neat beard.',
        basis: 'Uploaded visual reference.',
        confidence: 'Moderate',
        limitation: 'Berlin Herm portrays him clean-shaven; neatly trimmed beard follows uploaded portrait reference.',
      },
      {
        aspect: 'Objects & Desk',
        decision: 'Hinged wax tabulae, bronze stylus, and capsa scroll bundle.',
        basis: 'Herculaneum/Pompeii wax tablets and Roman scribal kits.',
        confidence: 'High',
        limitation: 'Generic 1st-century Roman statesman writing desk setup.',
      },
    ],
    characterSummaryVoice:
      'Seneca cross-examines comfort, fear, and ambition like a sharp Roman advocate—stress-testing every belief against mortality and practical Stoic character.',
    referencePortraitPath: '/assets/aistudio/Roman_Scholar_in_a_Sunlit_Courtyard_e87966aa.png',
  },

  // Seat 08 — Japan: Dōgen
  synthesizer: {
    characterId: 'synthesizer',
    civilizationNumber: '08',
    civilization: 'Japan (Kamakura Period, Kyoto & Eihei-ji)',
    displayName: 'Dōgen (Eihei Dōgen)',
    nativeName: '道元 (Eihei Dōgen)',
    dates: '1200 – 1253 CE',
    eraContext: 'Kamakura Period · Sōtō Zen Monastic Tradition',
    historicalRole: 'Zen philosopher-monk, founder of Eihei-ji, author of Shōbōgenzō',
    facialProfile:
      'Calm, composed Kamakura-era Japanese monastic (~48–52), warm pale-ivory East Asian complexion, serene half-lowered attentive gaze, subtle laugh lines of quiet stillness, and balanced posture.',
    groomingAndHair:
      'Cleanly shaved monastic head (no hair, no beard) consistent with Kamakura monastic discipline.',
    costumeConstruction:
      'Kamakura Buddhist monastic layers: dark charcoal-slate kimono-like koromo robe beneath a rectangular paneled woven brown-ochre kesa (okese) draped over the left shoulder and fastened with an understated wooden/silk ring, plus woven straw zori sandals (zero samurai armor or Edo theatrical ornament).',
    seatedPostureAndGesture:
      'Seated in upright, grounded contemplative composure on a dark cedar monastic seat, hands resting calmly together near lap in quiet meditation/synthesis.',
    dedicatedEnvironmentItems: [
      'Folded Kamakura-era Japanese woodblock/ink fascicle (Shōbōgenzō)',
      'Dark wooden juzu prayer beads & simple stoneware tea/incense bowl',
      'Lacquer monastic book stand',
    ],
    materials: ['Woven dark linen/ramie (koromo)', 'Panel-stitched ochre-brown kesa silk/hemp', 'Japanese cedar (sugi)', 'Ash-glazed stoneware'],
    colorPalette: [
      { name: 'Monastic Charcoal Koromo', hex: '#282C34' },
      { name: 'Warm Kesa Ochre', hex: '#8E622A' },
      { name: 'Celadon Stoneware', hex: '#7D9287' },
      { name: 'Japanese Complexion', hex: '#DBB79A' },
    ],
    museumAndScholarlySources: [
      'Hōkyō-ji & Eihei-ji Kamakura/early Muromachi commemorative monk chinsō portraits',
      'Kyoto National Museum Kamakura-period Buddhist monastic kesa & koromo textile archives',
      'Dōgen, Shōbōgenzō & Eihei Shingi monastic regulations',
    ],
    facialReferenceLimitation:
      'While Hōkyō-ji preserves a venerated early portrait tradition ("Looking at the Moon"), Kamakura chinsō portraits mix individual traits with idealized Zen teacher iconography.',
    designDecisions: [
      {
        aspect: 'Face & Likeness',
        decision: 'Serene, mature Kamakura Zen monk with authentic calm focus and composed gaze.',
        basis: 'Uploaded monastic portrait reference & early chinsō conventions at Hōkyō-ji.',
        confidence: 'Moderate',
        limitation: 'Chinsō portraits are devotional commemorations painted from memory or later.',
      },
      {
        aspect: 'Costume Construction',
        decision: 'Charcoal koromo + panel-stitched warm ochre kesa over left shoulder with wooden ring & white tabi; zero samurai elements.',
        basis: 'Uploaded visual reference & Kamakura Buddhist monastic textile survivals.',
        confidence: 'High',
        limitation: 'Exact shade of personal patchwork kesa varied.',
      },
      {
        aspect: 'Hair & Grooming',
        decision: 'Cleanly shaved monastic head.',
        basis: 'Universal Zen monastic ordination observance.',
        confidence: 'High',
        limitation: 'None.',
      },
      {
        aspect: 'Objects & Desk',
        decision: 'Folded bound fascicle, juzu beads, stoneware vessel on low dark-wood stand.',
        basis: 'Kamakura Zen monastic study and tea/incense practice.',
        confidence: 'High',
        limitation: 'Streamlined desk props within shared royal assembly scale.',
      },
    ],
    characterSummaryVoice:
      'Dōgen dissolves false oppositions between practice and realization, gathering fractured perspectives into grounded, attentive living wisdom.',
    referencePortraitPath: '/assets/aistudio/Contemplative_Monk_at_the_Temple_Veranda_18a328e0.png',
  },
};

export interface RoyalCourtConceptPlate {
  id: string;
  title: string;
  caption: string;
  imagePath: string;
  category: 'Rotunda' | 'Tree & Throne' | 'Assembly';
}

export const ROYAL_COURT_CONCEPT_GALLERY: RoyalCourtConceptPlate[] = [
  {
    id: 'rotunda-establishing',
    title: 'Grand Circular Rotunda & Glass Dome',
    caption: 'Monumental entrance establishing vista uniting the eight civilizational banners, sunlit dome, inlaid floor medallion, and unoccupied Royal Throne.',
    imagePath: '/assets/aistudio/Opulent_Royal_Hall_of_the_Golden_Throne_f1c3dc7c.png',
    category: 'Rotunda',
  },
  {
    id: 'tree-throne',
    title: 'Central Tree of Knowledge & Royal Throne',
    caption: 'Monumental golden Tree of Knowledge architectural medallion directly behind the crimson velvet and antique gold Sovereign Throne.',
    imagePath: '/assets/aistudio/Golden_Tree_of_Life_Throne_Hall_4e1671e3.png',
    category: 'Tree & Throne',
  },
  {
    id: 'council-eight',
    title: 'The Eight Thinkers in Symmetrical Assembly',
    caption: 'Four thinkers flanking the left and four flanking the right on carved seats around the polished geometric assembly floor.',
    imagePath: '/assets/aistudio/Grand_Hall_of_Philosophers__Assembly_83c06c5e.png',
    category: 'Assembly',
  },
  {
    id: 'dome-oculus',
    title: 'Glass Dome Oculus, Galleries & Sunbeams',
    caption: 'Radial golden dome architecture pouring late-afternoon sunlight across two-tier galleries, marble columns, and suspended chandeliers.',
    imagePath: '/assets/aistudio/Grand_Golden_Tree_Rotunda_be90ceb7.png',
    category: 'Rotunda',
  },
];

