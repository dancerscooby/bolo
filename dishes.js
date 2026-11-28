/*
 * Bolo - dish vocabulary.
 *
 * WHAT THIS IS
 *   Everyday Indian foods someone would actually say out loud after a meal,
 *   each with the spellings speech recognition tends to produce (Devanagari
 *   and Roman), a coarse carbohydrate CLASS, and - for the heavy ones - one
 *   concrete swap to suggest.
 *
 * WHY A CLASS AND NOT A NUMBER
 *   There is no authoritative gram-level carbohydrate figure for a cooked,
 *   home-made Indian dish. IFCT 2017 catalogues raw ingredients; a "katori of
 *   aloo sabzi" is a different food in two kitchens - different oil, different
 *   potato, different katori. Publishing a precise-looking number here would
 *   be inventing it, and a diabetic acting on an invented number is worse off
 *   than one acting on none.
 *
 *   So every dish carries one of three classes:
 *       high   - staple starch or sugar; the thing that moves blood glucose
 *       medium - meaningful carbohydrate, usually with protein or fibre
 *       low    - vegetables, dairy, protein; little carbohydrate load
 *
 *   A class is a category judgement, not a measurement, and the interface
 *   never shows it as grams. The user hears a verdict.
 *
 * MATCHING
 *   `say` holds every form worth matching, lowercased. Hindi speech
 *   recognition returns Devanagari for Hindi words but frequently returns
 *   Roman for borrowed English ones, so both go in. Longer entries are
 *   matched first so "aloo paratha" wins over "aloo".
 */

const DISHES = [
  // ---- staple starches: the ones that actually matter ----
  { id: 'roti',     hi: 'रोटी',        en: 'Roti',          carb: 'high',   unit: 'piece',
    say: ['रोटी', 'रोटियां', 'रोटियाँ', 'चपाती', 'फुल्का', 'roti', 'rotti', 'rotis', 'chapati', 'chapathi', 'phulka'],
    swap: 'एक रोटी कम कर दीजिए' },

  { id: 'rice',     hi: 'चावल',        en: 'Rice',          carb: 'high',   unit: 'katori',
    say: ['चावल', 'भात', 'राइस', 'rice', 'chawal', 'chaval', 'bhaat', 'bhat'],
    swap: 'चावल थोड़ा कम, सब्ज़ी थोड़ी ज़्यादा' },

  { id: 'paratha',  hi: 'पराठा',       en: 'Paratha',       carb: 'high',   unit: 'piece',
    say: ['पराठा', 'पराठे', 'परांठा', 'paratha', 'parantha', 'parauntha', 'aloo paratha', 'आलू पराठा'],
    swap: 'तेल कम, और एक की जगह आधा पराठा' },

  { id: 'puri',     hi: 'पूरी',        en: 'Puri',          carb: 'high',   unit: 'piece',
    say: ['पूरी', 'पुरी', 'puri', 'poori'],
    swap: 'पूरी तली होती है - रोटी बेहतर रहेगी' },

  { id: 'bread',    hi: 'ब्रेड',       en: 'Bread',         carb: 'high',   unit: 'piece',
    say: ['ब्रेड', 'डबल रोटी', 'bread', 'double roti', 'toast', 'टोस्ट'],
    swap: 'सफ़ेद ब्रेड की जगह ब्राउन ब्रेड' },

  { id: 'poha',     hi: 'पोहा',        en: 'Poha',          carb: 'high',   unit: 'plate',
    say: ['पोहा', 'पोहे', 'चिवड़ा', 'poha', 'pohe', 'chivda', 'chira'],
    swap: 'ऊपर से मूंगफली और थोड़ी सब्ज़ी डाल लीजिए' },

  { id: 'upma',     hi: 'उपमा',        en: 'Upma',          carb: 'high',   unit: 'plate',
    say: ['उपमा', 'upma', 'uppma'],
    swap: 'सूजी भारी है - साथ में दही लीजिए' },

  { id: 'idli',     hi: 'इडली',        en: 'Idli',          carb: 'high',   unit: 'piece',
    say: ['इडली', 'इडलियां', 'idli', 'idly', 'idlis'],
    swap: 'चार की जगह दो इडली, सांभर ज़्यादा' },

  { id: 'dosa',     hi: 'डोसा',        en: 'Dosa',          carb: 'high',   unit: 'piece',
    say: ['डोसा', 'दोसा', 'मसाला डोसा', 'dosa', 'dose', 'masala dosa'],
    swap: 'आलू की भरावन कम रखिए' },

  { id: 'biryani',  hi: 'बिरयानी',     en: 'Biryani',       carb: 'high',   unit: 'plate',
    say: ['बिरयानी', 'बिरियानी', 'पुलाव', 'biryani', 'biriyani', 'pulao', 'pulav'],
    swap: 'आधी प्लेट, और साथ में रायता' },

  { id: 'khichdi',  hi: 'खिचड़ी',      en: 'Khichdi',       carb: 'high',   unit: 'katori',
    say: ['खिचड़ी', 'खिचडी', 'khichdi', 'khichadi', 'khichri'],
    swap: 'दाल ज़्यादा, चावल कम रखिए' },

  { id: 'potato',   hi: 'आलू',         en: 'Potato',        carb: 'high',   unit: 'katori',
    say: ['आलू', 'आलु', 'आलू की सब्ज़ी', 'aloo', 'alu', 'potato', 'aloo sabzi', 'aloo ki sabzi'],
    swap: 'आलू की जगह कोई हरी सब्ज़ी' },

  { id: 'jalebi',   hi: 'जलेबी',       en: 'Jalebi',        carb: 'high',   unit: 'piece',
    say: ['जलेबी', 'jalebi', 'jilebi'],
    swap: 'मीठा आज रहने दीजिए' },

  { id: 'halwa',    hi: 'हलवा',        en: 'Halwa',         carb: 'high',   unit: 'katori',
    say: ['हलवा', 'halwa', 'halua'],
    swap: 'मीठा आज रहने दीजिए' },

  { id: 'sweet',    hi: 'मिठाई',       en: 'Sweet',         carb: 'high',   unit: 'piece',
    say: ['मिठाई', 'लड्डू', 'बर्फी', 'गुलाब जामुन', 'रसगुल्ला', 'mithai', 'laddu', 'ladoo', 'barfi', 'burfi', 'gulab jamun', 'rasgulla'],
    swap: 'मीठा आज रहने दीजिए' },

  { id: 'chai_sugar', hi: 'चाय',       en: 'Tea with sugar', carb: 'high',  unit: 'cup',
    say: ['चाय', 'मीठी चाय', 'chai', 'chay', 'tea', 'sweet tea'],
    swap: 'चाय बिना चीनी के लीजिए' },

  { id: 'banana',   hi: 'केला',        en: 'Banana',        carb: 'high',   unit: 'piece',
    say: ['केला', 'केले', 'banana', 'kela'],
    swap: 'केले की जगह अमरूद या सेब' },

  { id: 'mango',    hi: 'आम',          en: 'Mango',         carb: 'high',   unit: 'piece',
    say: ['आम', 'mango', 'aam'],
    swap: 'आम मीठा है - आधा ही लीजिए' },

  { id: 'sewai',    hi: 'सेवई',        en: 'Sewai',         carb: 'high',   unit: 'katori',
    say: ['सेवई', 'सिवई', 'खीर', 'sewai', 'seviyan', 'kheer'],
    swap: 'मीठा आज रहने दीजिए' },

  { id: 'litti',    hi: 'लिट्टी',      en: 'Litti',         carb: 'high',   unit: 'piece',
    say: ['लिट्टी', 'litti', 'litti chokha'],
    swap: 'घी कम डलवाइए' },

  // ---- millet rotis: still starch, but better than wheat/rice ----
  { id: 'bajra_roti', hi: 'बाजरे की रोटी', en: 'Bajra roti', carb: 'medium', unit: 'piece',
    say: ['बाजरे की रोटी', 'बाजरा रोटी', 'बाजरा', 'bajra roti', 'bajra', 'bajre ki roti'],
    swap: null },

  { id: 'jowar_roti', hi: 'ज्वार की रोटी', en: 'Jowar roti', carb: 'medium', unit: 'piece',
    say: ['ज्वार की रोटी', 'ज्वार', 'भाकरी', 'jowar roti', 'jowar', 'bhakri', 'jwari'],
    swap: null },

  { id: 'makka_roti', hi: 'मक्के की रोटी', en: 'Makka roti', carb: 'medium', unit: 'piece',
    say: ['मक्के की रोटी', 'मक्का', 'makka roti', 'makki roti', 'makka', 'makki di roti'],
    swap: null },

  { id: 'daliya',   hi: 'दलिया',       en: 'Daliya',        carb: 'medium', unit: 'katori',
    say: ['दलिया', 'daliya', 'dalia', 'broken wheat'],
    swap: null },

  { id: 'oats',     hi: 'ओट्स',        en: 'Oats',          carb: 'medium', unit: 'katori',
    say: ['ओट्स', 'oats', 'oat'],
    swap: null },

  // ---- pulses and protein-bearing carbs ----
  { id: 'dal',      hi: 'दाल',         en: 'Dal',           carb: 'medium', unit: 'katori',
    say: ['दाल', 'अरहर दाल', 'मूंग दाल', 'मसूर दाल', 'चना दाल', 'तूर दाल', 'dal', 'daal', 'arhar dal', 'moong dal', 'masoor dal', 'chana dal', 'toor dal', 'tur dal'],
    swap: null },

  { id: 'rajma',    hi: 'राजमा',       en: 'Rajma',         carb: 'medium', unit: 'katori',
    say: ['राजमा', 'रामजा', 'rajma', 'kidney beans'],
    swap: null },

  { id: 'chole',    hi: 'छोले',        en: 'Chole',         carb: 'medium', unit: 'katori',
    say: ['छोले', 'चना', 'चना मसाला', 'काबुली चना', 'chole', 'chhole', 'chana', 'chana masala', 'chole masala'],
    swap: null },

  { id: 'sambar',   hi: 'सांभर',       en: 'Sambar',        carb: 'medium', unit: 'katori',
    say: ['सांभर', 'सांबर', 'sambar', 'sambhar'],
    swap: null },

  { id: 'kadhi',    hi: 'कढ़ी',        en: 'Kadhi',         carb: 'medium', unit: 'katori',
    say: ['कढ़ी', 'कडी', 'kadhi', 'kadi'],
    swap: null },

  { id: 'chilla',   hi: 'बेसन चीला',   en: 'Besan chilla',  carb: 'medium', unit: 'piece',
    say: ['बेसन चीला', 'चीला', 'besan chilla', 'chilla', 'cheela'],
    swap: null },

  { id: 'dhokla',   hi: 'ढोकला',       en: 'Dhokla',        carb: 'medium', unit: 'piece',
    say: ['ढोकला', 'dhokla', 'dhokhla'],
    swap: null },

  { id: 'sprouts',  hi: 'अंकुरित',     en: 'Sprouts',       carb: 'medium', unit: 'katori',
    say: ['अंकुरित', 'स्प्राउट्स', 'मटकी', 'उसल', 'sprouts', 'ankurit', 'matki', 'usal'],
    swap: null },

  { id: 'peanuts',  hi: 'मूंगफली',     en: 'Peanuts',       carb: 'medium', unit: 'katori',
    say: ['मूंगफली', 'moongfali', 'mungfali', 'peanuts', 'groundnut'],
    swap: null },

  { id: 'makhana',  hi: 'मखाना',       en: 'Makhana',       carb: 'medium', unit: 'katori',
    say: ['मखाना', 'मखाने', 'makhana', 'makhane', 'fox nuts'],
    swap: null },

  // ---- vegetables ----
  { id: 'sabzi',    hi: 'सब्ज़ी',      en: 'Sabzi',         carb: 'low',    unit: 'katori',
    say: ['सब्ज़ी', 'सब्जी', 'सब्ज़ियां', 'sabzi', 'sabji', 'subzi', 'vegetable'],
    swap: null },

  { id: 'bhindi',   hi: 'भिंडी',       en: 'Bhindi',        carb: 'low',    unit: 'katori',
    say: ['भिंडी', 'भिन्डी', 'bhindi', 'okra', 'ladyfinger'],
    swap: null },

  { id: 'palak',    hi: 'पालक',        en: 'Palak',         carb: 'low',    unit: 'katori',
    say: ['पालक', 'साग', 'palak', 'saag', 'spinach'],
    swap: null },

  /* No Devanagari "दूधी" here: once vowel signs are stripped for fuzzy
   * matching it collapses to the same skeleton as दूध (milk), and logging a
   * glass of milk as a bowl of gourd is worse than missing a rarer synonym.
   * लौकी and घीया are what people actually say; the Roman "dudhi" is
   * unaffected and stays. */
  { id: 'lauki',    hi: 'लौकी',        en: 'Lauki',         carb: 'low',    unit: 'katori',
    say: ['लौकी', 'घीया', 'lauki', 'dudhi', 'ghiya', 'bottle gourd'],
    swap: null },

  { id: 'baingan',  hi: 'बैंगन',       en: 'Baingan',       carb: 'low',    unit: 'katori',
    say: ['बैंगन', 'भरता', 'बैंगन भरता', 'baingan', 'bhurta', 'bharta', 'brinjal', 'eggplant'],
    swap: null },

  { id: 'gobi',     hi: 'गोभी',        en: 'Gobi',          carb: 'low',    unit: 'katori',
    say: ['गोभी', 'फूलगोभी', 'पत्तागोभी', 'gobi', 'gobhi', 'cauliflower', 'cabbage', 'patta gobi'],
    swap: null },

  { id: 'methi',    hi: 'मेथी',        en: 'Methi',         carb: 'low',    unit: 'katori',
    say: ['मेथी', 'methi', 'fenugreek'],
    swap: null },

  { id: 'karela',   hi: 'करेला',       en: 'Karela',        carb: 'low',    unit: 'katori',
    say: ['करेला', 'karela', 'bitter gourd'],
    swap: null },

  { id: 'salad',    hi: 'सलाद',        en: 'Salad',         carb: 'low',    unit: 'plate',
    say: ['सलाद', 'कच्ची सब्ज़ी', 'salad', 'kachumber'],
    swap: null },

  // ---- dairy and protein ----
  { id: 'curd',     hi: 'दही',         en: 'Curd',          carb: 'low',    unit: 'katori',
    say: ['दही', 'योगर्ट', 'dahi', 'curd', 'yogurt', 'yoghurt'],
    swap: null },

  { id: 'chaas',    hi: 'छाछ',         en: 'Buttermilk',    carb: 'low',    unit: 'glass',
    say: ['छाछ', 'मट्ठा', 'chaas', 'chaach', 'buttermilk', 'mattha'],
    swap: null },

  { id: 'lassi',    hi: 'लस्सी',       en: 'Lassi',         carb: 'high',   unit: 'glass',
    say: ['लस्सी', 'lassi', 'sweet lassi'],
    swap: 'मीठी लस्सी की जगह नमकीन छाछ' },

  { id: 'milk',     hi: 'दूध',         en: 'Milk',          carb: 'medium', unit: 'glass',
    say: ['दूध', 'doodh', 'milk', 'dudh'],
    swap: null },

  { id: 'paneer',   hi: 'पनीर',        en: 'Paneer',        carb: 'low',    unit: 'katori',
    say: ['पनीर', 'paneer', 'panir', 'cottage cheese'],
    swap: null },

  { id: 'egg',      hi: 'अंडा',        en: 'Egg',           carb: 'low',    unit: 'piece',
    say: ['अंडा', 'अंडे', 'आमलेट', 'भुर्जी', 'anda', 'ande', 'egg', 'eggs', 'omelette', 'omlet', 'bhurji'],
    swap: null },

  { id: 'chicken',  hi: 'चिकन',        en: 'Chicken',       carb: 'low',    unit: 'katori',
    say: ['चिकन', 'मुर्गा', 'chicken', 'murga', 'murgh'],
    swap: null },

  { id: 'fish',     hi: 'मछली',        en: 'Fish',          carb: 'low',    unit: 'katori',
    say: ['मछली', 'machli', 'machhli', 'fish'],
    swap: null },

  { id: 'mutton',   hi: 'मटन',         en: 'Mutton',        carb: 'low',    unit: 'katori',
    say: ['मटन', 'गोश्त', 'mutton', 'gosht', 'meat'],
    swap: null },

  // ---- fried snacks ----
  { id: 'samosa',   hi: 'समोसा',       en: 'Samosa',        carb: 'high',   unit: 'piece',
    say: ['समोसा', 'समोसे', 'कचौड़ी', 'samosa', 'samose', 'kachori', 'kachauri'],
    swap: 'तली चीज़ है - आज एक ही' },

  { id: 'pakora',   hi: 'पकौड़ा',      en: 'Pakora',        carb: 'high',   unit: 'piece',
    say: ['पकौड़ा', 'पकौड़े', 'भजिया', 'pakora', 'pakoda', 'bhajiya', 'bhaji'],
    swap: 'तली चीज़ है - आज एक ही' },

  { id: 'namkeen',  hi: 'नमकीन',       en: 'Namkeen',       carb: 'high',   unit: 'katori',
    say: ['नमकीन', 'सेव', 'मिक्सचर', 'namkeen', 'sev', 'mixture', 'bhujia'],
    swap: 'नमकीन की जगह मूंगफली या मखाना' },

  { id: 'biscuit',  hi: 'बिस्किट',     en: 'Biscuit',       carb: 'high',   unit: 'piece',
    say: ['बिस्किट', 'बिस्कुट', 'biscuit', 'biskut', 'cookie'],
    swap: 'बिस्किट की जगह मुट्ठी भर मूंगफली' },

  { id: 'maggi',    hi: 'मैगी',        en: 'Noodles',       carb: 'high',   unit: 'plate',
    say: ['मैगी', 'मेगी', 'नूडल्स', 'maggi', 'maggie', 'noodles'],
    swap: 'साथ में सब्ज़ी और अंडा डाल लीजिए' },

  { id: 'bhature',  hi: 'छोले भटूरे',  en: 'Chole bhature', carb: 'high',   unit: 'plate',
    say: ['छोले भटूरे', 'भटूरे', 'भटूरा', 'chole bhature', 'bhature', 'bhatura'],
    swap: 'भटूरे की जगह रोटी, छोले वैसे ही ठीक हैं' },

  { id: 'pavbhaji', hi: 'पाव भाजी',    en: 'Pav bhaji',     carb: 'high',   unit: 'plate',
    /* No bare "पाव"/"pav": it collides with the quantity word paav (quarter). */
    say: ['पाव भाजी', 'पावभाजी', 'pav bhaji', 'pavbhaji'],
    swap: 'भाजी ज़्यादा, पाव एक ही' },

  { id: 'vada',     hi: 'वड़ा',        en: 'Vada',          carb: 'high',   unit: 'piece',
    say: ['वड़ा', 'वडा', 'मेदू वड़ा', 'vada', 'wada', 'medu vada'],
    swap: 'तली चीज़ है - आज एक ही' },

  { id: 'uttapam',  hi: 'उत्तपम',      en: 'Uttapam',       carb: 'high',   unit: 'piece',
    say: ['उत्तपम', 'उथपम', 'uttapam', 'uthappam'],
    swap: 'ऊपर से सब्ज़ी ज़्यादा डलवाइए' },

  { id: 'sabudana', hi: 'साबूदाना',    en: 'Sabudana',      carb: 'high',   unit: 'plate',
    say: ['साबूदाना', 'साबुदाना', 'खिचड़ी साबूदाना', 'sabudana', 'sabudhana', 'sago'],
    swap: 'साबूदाना भारी है - मूंगफली और दही के साथ लीजिए' },

  { id: 'murmura',  hi: 'मुरमुरा',     en: 'Murmura',       carb: 'high',   unit: 'katori',
    say: ['मुरमुरा', 'मुरमुरे', 'भेल', 'लाई', 'murmura', 'bhel', 'bhel puri', 'puffed rice'],
    swap: null },

  { id: 'rusk',     hi: 'रस्क',        en: 'Rusk',          carb: 'high',   unit: 'piece',
    say: ['रस्क', 'टोस्ट रस्क', 'rusk', 'toast rusk'],
    swap: 'रस्क की जगह मुट्ठी भर भुने चने' },

  { id: 'coffee',   hi: 'कॉफ़ी',       en: 'Coffee',        carb: 'medium', unit: 'cup',
    say: ['कॉफ़ी', 'कॉफी', 'coffee', 'kaafi'],
    swap: null },

  /* Listed separately from sweet chai, and with a longer phrase, so the
   * matcher reaches it first - this is the swap the app keeps suggesting, so
   * it has to be loggable when the user actually takes it. */
  { id: 'chai_plain', hi: 'बिना चीनी की चाय', en: 'Tea, no sugar', carb: 'low', unit: 'cup',
    say: ['बिना चीनी की चाय', 'बिना चीनी चाय', 'फीकी चाय', 'फीकी वाली चाय', 'chai bina chini', 'phiki chai', 'fiki chai', 'tea without sugar', 'black tea'],
    swap: null },

  { id: 'sattu',    hi: 'सत्तू',       en: 'Sattu',         carb: 'medium', unit: 'glass',
    say: ['सत्तू', 'सतू', 'sattu', 'satu'],
    swap: null },

  { id: 'thepla',   hi: 'थेपला',       en: 'Thepla',        carb: 'medium', unit: 'piece',
    say: ['थेपला', 'थेपले', 'मेथी थेपला', 'thepla', 'thepla methi', 'methi thepla'],
    swap: null },

  { id: 'khakhra',  hi: 'खाखरा',       en: 'Khakhra',       carb: 'medium', unit: 'piece',
    say: ['खाखरा', 'खाकरा', 'khakhra', 'khakra'],
    swap: null },

  { id: 'soup',     hi: 'सूप',         en: 'Soup',          carb: 'low',    unit: 'katori',
    say: ['सूप', 'soup', 'shorba', 'शोरबा'],
    swap: null },

  { id: 'chutney',  hi: 'चटनी',        en: 'Chutney',       carb: 'low',    unit: 'chammach',
    say: ['चटनी', 'chutney', 'chatni'],
    swap: null },

  { id: 'guava',    hi: 'अमरूद',       en: 'Guava',         carb: 'low',    unit: 'piece',
    say: ['अमरूद', 'अमरुद', 'amrood', 'amrud', 'guava'],
    swap: null },

  { id: 'apple',    hi: 'सेब',         en: 'Apple',         carb: 'medium', unit: 'piece',
    say: ['सेब', 'seb', 'apple'],
    swap: null },

  { id: 'papaya',   hi: 'पपीता',       en: 'Papaya',        carb: 'medium', unit: 'katori',
    say: ['पपीता', 'पपीते', 'papita', 'papaya'],
    swap: null },

  { id: 'orange',   hi: 'संतरा',       en: 'Orange',        carb: 'medium', unit: 'piece',
    say: ['संतरा', 'संतरे', 'मौसमी', 'santra', 'santara', 'orange', 'mausambi'],
    swap: null },

  { id: 'coconut_water', hi: 'नारियल पानी', en: 'Coconut water', carb: 'medium', unit: 'glass',
    say: ['नारियल पानी', 'नारियल का पानी', 'nariyal pani', 'coconut water'],
    swap: null },
];

/* Extra spellings for dishes already listed above, folded in at load time.
 * Hindi speech recognition is inconsistent about the final ी / ि and about
 * which borrowed words come back in Roman, and every one of these is a
 * one-line fix rather than a change to any logic. Tomorrow's voice test will
 * add more; this is just the set worth predicting from a desk. */
const EXTRA_SPELLINGS = {
  roti:    ['रोटि', 'रोटियों', 'रोटीयां', 'rotiyan', 'rotti'],
  rice:    ['चाँवल', 'चावाल', 'bhaat', 'rais'],
  /* Confirmed from a real device: hi-IN returns "दल" for dal, dropping the
   * आ matra entirely. Same class of thing for the rest of these. */
  /* Confirmed on a real device: hi-IN returns "दल" for dal, dropping the आ
   * matra. The ढ/ध forms are the other way it comes back, and a different
   * consonant, so the skeleton fallback cannot rescue those on its own. */
  dal:     ['दल', 'ढल', 'ढाल', 'धल', 'धाल', 'दालें', 'दाल्', 'daal', 'dhal'],
  sabzi:   ['सब्जि', 'सब्ज़ि', 'सब्जियां', 'sabzee', 'subji'],
  curd:    ['दहि', 'dahee', 'dhai'],
  paratha: ['पराँठा', 'पराठे', 'prantha'],
  potato:  ['आलु', 'आलू की सब्जी', 'alu sabzi'],
  chai_sugar: ['चाइ', 'chaai'],
  egg:     ['अंडे', 'आंडा', 'anda', 'omlette'],
  chole:   ['छोले', 'चने', 'chana masala', 'chhole'],
};

for (const dish of DISHES) {
  const extra = EXTRA_SPELLINGS[dish.id];
  if (extra) for (const s of extra) if (!dish.say.includes(s)) dish.say.push(s);
}

/* Portion words. Spoken counts in Hindi plus the containers people actually
 * use. `n` is the multiplier applied to the dish's own serving. */
const QUANTITIES = [
  { say: ['आधा', 'आधी', 'अाधा', 'aadha', 'aadhi', 'adha', 'half'],            n: 0.5 },
  { say: ['पौन', 'paun', 'paav', 'पाव', 'quarter'],                           n: 0.25 },
  { say: ['डेढ़', 'dedh', 'derh', 'one and half'],                            n: 1.5 },
  { say: ['एक', 'ek', 'ik', 'one', '1'],                                      n: 1 },
  { say: ['दो', 'do', 'two', '2'],                                            n: 2 },
  { say: ['तीन', 'teen', 'tin', 'three', '3'],                                n: 3 },
  { say: ['चार', 'char', 'chaar', 'four', '4'],                               n: 4 },
  { say: ['पांच', 'पाँच', 'paanch', 'panch', 'five', '5'],                     n: 5 },
  { say: ['छह', 'छः', 'chhah', 'chhe', 'six', '6'],                           n: 6 },
];

/* Container words. Recognised so they can be stripped from the text and shown
 * back to the user, but they do not change the multiplier: a katori is a
 * katori. */
const CONTAINERS = [
  /* "कटोरे" is what hi-IN actually returned on a real device for katori -
   * the oblique form, which is also what people say before a noun. */
  { say: ['कटोरी', 'कटोरे', 'कटोरा', 'katori', 'katore', 'katora', 'katori bhar', 'bowl'], unit: 'katori' },
  { say: ['चम्मच', 'चमच', 'chammach', 'chamach', 'spoon', 'tablespoon'],   unit: 'chammach' },
  { say: ['प्लेट', 'plate', 'thali', 'थाली'],                unit: 'plate' },
  { say: ['गिलास', 'ग्लास', 'glass', 'cup', 'कप'],           unit: 'glass' },
  { say: ['पीस', 'piece', 'टुकड़ा', 'tukda'],                unit: 'piece' },
];

if (typeof module !== 'undefined') { module.exports = { DISHES, QUANTITIES, CONTAINERS }; }
