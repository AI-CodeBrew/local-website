/**
 * Cities and towns of Pakistan for the city pickers (CityCombobox).
 *
 * Sources (Wikipedia, December 2026): the 127 cities with over 100,000 people
 * in the 2023 census ("List of cities in Pakistan by population", listed first,
 * biggest first), then every district headquarters ("List of districts of
 * Pakistan") and some well-known smaller towns, A to Z. Members can still type
 * a place that isn't here.
 */

export const PROVINCES = {
  PB: "Punjab",
  SD: "Sindh",
  KP: "Khyber Pakhtunkhwa",
  BL: "Balochistan",
  ICT: "Islamabad Capital Territory",
  AJK: "Azad Kashmir",
  GB: "Gilgit-Baltistan",
} as const;

export type ProvinceCode = keyof typeof PROVINCES;

/** [city, province code] */
export const PAKISTAN_CITIES: readonly (readonly [string, ProvinceCode])[] = [
  ["Karachi", "SD"], ["Lahore", "PB"], ["Faisalabad", "PB"], ["Rawalpindi", "PB"],
  ["Gujranwala", "PB"], ["Multan", "PB"], ["Hyderabad", "SD"], ["Peshawar", "KP"],
  ["Quetta", "BL"], ["Islamabad", "ICT"], ["Sargodha", "PB"], ["Sialkot", "PB"],
  ["Bahawalpur", "PB"], ["Jhang", "PB"], ["Sheikhupura", "PB"], ["Gujrat", "PB"],
  ["Sukkur", "SD"], ["Larkana", "SD"], ["Sahiwal", "PB"], ["Okara", "PB"],
  ["Rahim Yar Khan", "PB"], ["Kasur", "PB"], ["Dera Ghazi Khan", "PB"], ["Wah Cantonment", "PB"],
  ["Mardan", "KP"], ["Nawabshah", "SD"], ["Burewala", "PB"], ["Mingora", "KP"],
  ["Hafizabad", "PB"], ["Chiniot", "PB"], ["Jhelum", "PB"], ["Kamoke", "PB"],
  ["Khanewal", "PB"], ["Sadiqabad", "PB"], ["Turbat", "BL"], ["Mirpur Khas", "SD"],
  ["Muridke", "PB"], ["Khanpur", "PB"], ["Bahawalnagar", "PB"], ["Kohat", "KP"],
  ["Muzaffargarh", "PB"], ["Abbottabad", "KP"], ["Mandi Bahauddin", "PB"], ["Daska", "PB"],
  ["Pakpattan", "PB"], ["Dera Ismail Khan", "KP"], ["Jacobabad", "SD"], ["Chakwal", "PB"],
  ["Khuzdar", "BL"], ["Gojra", "PB"], ["Vehari", "PB"], ["Shikarpur", "SD"],
  ["Ahmedpur East", "PB"], ["Hub", "BL"], ["Chishtian", "PB"], ["Khairpur", "SD"],
  ["Dadu", "SD"], ["Samundri", "PB"], ["Ferozwala", "PB"], ["Attock", "PB"],
  ["Tando Adam", "SD"], ["Tando Allahyar", "SD"], ["Jaranwala", "PB"], ["Bholari", "SD"],
  ["Muzaffarabad", "AJK"], ["Hasilpur", "PB"], ["Kamalia", "PB"], ["Kot Abdul Malik", "PB"],
  ["Panjgur", "BL"], ["Arif Wala", "PB"], ["Gujranwala Cantonment", "PB"], ["Swabi", "KP"],
  ["Jampur", "PB"], ["Jatoi", "PB"], ["Wazirabad", "PB"], ["Layyah", "PB"],
  ["Shujabad", "PB"], ["Haroonabad", "PB"], ["Jalalpur Jattan", "PB"], ["Umerkot", "SD"],
  ["Lodhran", "PB"], ["Moro", "SD"], ["Kot Addu", "PB"], ["Mian Channu", "PB"],
  ["Khushab", "PB"], ["Rajanpur", "PB"], ["Mansehra", "KP"], ["Taxila", "PB"],
  ["Mirpur", "AJK"], ["Kabal", "KP"], ["Bhakkar", "PB"], ["Narowal", "PB"],
  ["Chaman", "BL"], ["Mianwali", "PB"], ["Shakargarh", "PB"], ["Mailsi", "PB"],
  ["Nowshera", "KP"], ["Dipalpur", "PB"], ["Haveli Lakha", "PB"], ["Lala Musa", "PB"],
  ["Shahdadkot", "SD"], ["Charsadda", "KP"], ["Ghotki", "SD"], ["Sambrial", "PB"],
  ["Bhalwal", "PB"], ["Badin", "SD"], ["Taunsa", "PB"], ["Barikot", "KP"],
  ["Phool Nagar", "PB"], ["Tando Muhammad Khan", "SD"], ["Pattoki", "PB"], ["Shahdadpur", "SD"],
  ["Jauharabad", "PB"], ["Kamber Ali Khan", "SD"], ["Chichawatni", "PB"], ["Farooqabad", "PB"],
  ["Pishin", "BL"], ["Dera Murad Jamali", "BL"], ["Kotri", "SD"], ["Sangla Hill", "PB"],
  ["Gujar Khan", "PB"], ["Kharian", "PB"], ["Pasrur", "PB"], ["Shabqadar", "KP"],
  ["Kot Radha Kishan", "PB"], ["Ludhewala Waraich", "PB"], ["Renala Khurd", "PB"], ["Aliabad", "GB"],
  ["Allai Valley", "KP"], ["Alpuri", "KP"], ["Astore", "GB"], ["Athmuqam", "AJK"],
  ["Awaran", "BL"], ["Bagh", "AJK"], ["Baiker", "BL"], ["Bannu", "KP"],
  ["Barkhan", "BL"], ["Barshore", "BL"], ["Batkhela", "KP"], ["Battagram", "KP"],
  ["Bhimber", "AJK"], ["Booni", "KP"], ["Chilas", "GB"], ["Chitral", "KP"],
  ["Chunian", "PB"], ["Daggar", "KP"], ["Daharki", "SD"], ["Dalbandin", "BL"],
  ["Dasu", "KP"], ["Dera Allahyar", "BL"], ["Dera Bugti", "BL"], ["Dhadar", "BL"],
  ["Dhirkot", "AJK"], ["Dir", "KP"], ["Duki", "BL"], ["Fateh Jang", "PB"],
  ["Fort Abbas", "PB"], ["Forward Kahuta", "AJK"], ["Gahkuch", "GB"], ["Gandava", "BL"],
  ["Ghalanai", "KP"], ["Gilgit", "GB"], ["Gulshan e Iqbal", "SD"], ["Gupis", "GB"],
  ["Gwadar", "BL"], ["Hala", "SD"], ["Hangu", "KP"], ["Haripur", "KP"],
  ["Harnai", "BL"], ["Hasan Abdal", "PB"], ["Hattian Bala", "AJK"], ["Havelian", "KP"],
  ["Hunza", "GB"], ["Jamshoro", "SD"], ["Judba", "KP"], ["Jungle Pir Alizai", "BL"],
  ["Kaghan", "KP"], ["Kalam", "KP"], ["Kalat", "BL"], ["Kalaya", "KP"],
  ["Kandhkot", "SD"], ["Karak", "KP"], ["Keti Bandar", "SD"], ["Khaplu", "GB"],
  ["Khar", "KP"], ["Kharan", "BL"], ["Killa Saifullah", "BL"], ["Kohlu", "BL"],
  ["Kolai", "KP"], ["Korangi", "SD"], ["Kotli", "AJK"], ["Lakki Marwat", "KP"],
  ["Landi Kotal", "KP"], ["Lasbela", "BL"], ["Loralai", "BL"], ["Malir", "SD"],
  ["Mastung", "BL"], ["Matiari", "SD"], ["Matta", "KP"], ["Mehar", "SD"],
  ["Miranshah", "KP"], ["Mirpur Mathelo", "SD"], ["Mithi", "SD"], ["Moriro Mirbahar", "SD"],
  ["Murree", "PB"], ["Musakhel", "BL"], ["Nagar", "GB"], ["Nankana Sahib", "PB"],
  ["Naran", "KP"], ["Nathia Gali", "KP"], ["Naushahro Feroze", "SD"], ["Neelum", "AJK"],
  ["Nokkundi", "BL"], ["North Nazimabad", "SD"], ["Nowshera Cantt", "KP"], ["Nushki", "BL"],
  ["Orangi Town", "SD"], ["Ormara", "BL"], ["Paharpur", "KP"], ["Pallandari", "AJK"],
  ["Parachinar", "KP"], ["Pasni", "BL"], ["Pattan", "KP"], ["Pind Dadan Khan", "PB"],
  ["Qambar", "SD"], ["Raiwind", "PB"], ["Rawalakot", "AJK"], ["Risalpur", "KP"],
  ["Saddar Karachi", "SD"], ["Saidu Sharif", "KP"], ["Sanghar", "SD"], ["Sherani", "BL"],
  ["Shigar", "GB"], ["Sibi", "BL"], ["Skardu", "GB"], ["Sohbatpur", "BL"],
  ["Spinkai", "KP"], ["Sudhnoti", "AJK"], ["Sujawal", "SD"], ["Surab", "BL"],
  ["Talagang", "PB"], ["Tank", "KP"], ["Thatta", "SD"], ["Timergara", "KP"],
  ["Toba Tek Singh", "PB"], ["Tolti", "GB"], ["Tump", "BL"], ["Usta Muhammad", "BL"],
  ["Wadh", "BL"], ["Wana", "KP"], ["Wari", "KP"],
  ["Washuk", "BL"], ["Zhob", "BL"], ["Ziarat", "BL"],
];

/** Other names people type for a city (searched too, never shown as the value). */
export const CITY_ALIASES: Readonly<Record<string, readonly string[]>> = {
  "Karachi": ["KHI"],
  "Lahore": ["LHR"],
  "Islamabad": ["ISB"],
  "Rawalpindi": ["Pindi", "RWP"],
  "Faisalabad": ["Lyallpur", "FSD"],
  "Nawabshah": ["Shaheed Benazirabad", "Benazirabad"],
  "Mingora": ["Swat"],
  "Dera Ghazi Khan": ["DG Khan", "D.G. Khan"],
  "Dera Ismail Khan": ["DI Khan", "D.I. Khan"],
  "Mirpur Khas": ["Mirpurkhas"],
  "Tando Muhammad Khan": ["TM Khan"],
  "Rahim Yar Khan": ["RY Khan", "R.Y. Khan"],
  "Mandi Bahauddin": ["Mandi Bahaudin", "MB Din"],
  "Wah Cantonment": ["Wah Cantt", "Wah"],
  "Muzaffarabad": ["MZD"],
};

const byName = new Map(PAKISTAN_CITIES.map(([name, code]) => [name.toLowerCase(), { name, code }]));

/** The listed spelling of a city typed in any case ("karachi" -> "Karachi"), or undefined. */
export const canonicalCity = (city: string) => byName.get(city.trim().toLowerCase())?.name;

/** Province name for a listed city, or "" for a typed-in place we don't know. */
export const provinceOf = (city: string) => {
  const hit = byName.get(city.trim().toLowerCase());
  return hit ? PROVINCES[hit.code] : "";
};
