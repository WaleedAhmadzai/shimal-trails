import type { Photo } from "@/types";

const DIR = "/images/destinations";

// All photos are from Wikimedia Commons under free licences, cropped to 16:9.
const BY_SA_4 = "CC BY-SA 4.0";

export const photos = {
  fairyMeadows: {
    src: `${DIR}/fairy-meadows.jpg`,
    alt: "Nanga Parbat's snow face rising above the pine forest at Fairy Meadows",
    author: "Zaki Khan89",
    licence: BY_SA_4,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Nanga_Parbat_(Fairy_Meadows).jpg",
  },
  hunza: {
    src: `${DIR}/hunza-khunjerab.jpg`,
    alt: "Hunza Valley terraces and peaks seen from Eagle's Nest above Karimabad",
    author: "Alllexxxis",
    licence: BY_SA_4,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Hunza_Valley,_view_from_Eagle%27s_Nest.jpg",
  },
  kumrat: {
    src: `${DIR}/kumrat-valley-camp.jpg`,
    alt: "Pine forest and meadow beside the Panjkora River in Kumrat Valley",
    author: "Salman Shah",
    licence: "CC BY-SA 3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Kumrat_Valley.jpg",
  },
  margalla: {
    src: `${DIR}/margalla-sunrise-hike.jpg`,
    alt: "Green Margalla Hills sloping down towards Islamabad",
    author: "Zain.3nov",
    licence: BY_SA_4,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Islamabad_from_Margalla_Hills.jpg",
  },
  saifulMalook: {
    src: `${DIR}/naran-saiful-malook.jpg`,
    alt: "Lake Saif-ul-Malook in June with snow-streaked mountains around it",
    author: "Almazi at English Wikipedia",
    licence: "Public domain",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Saiful_muluk_during_June.JPG",
  },
  nathiagali: {
    src: `${DIR}/nathiagali-weekend.jpg`,
    alt: "Pine-covered hills around a summer retreat in Nathiagali",
    author: "Ymblanter",
    licence: BY_SA_4,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Nathiagali_Hotel_Summer_Retreat_07.jpg",
  },
  arangKel: {
    src: `${DIR}/neelum-arang-kel.jpg`,
    alt: "Morning light on the wooden houses and meadows of Arang Kel",
    author: "Kashifrehan1805",
    licence: BY_SA_4,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Arang_Kel_Morning.jpg",
  },
  rattiGali: {
    src: `${DIR}/ratti-gali-lake-trek.jpg`,
    alt: "Blue water of Ratti Gali Lake below rocky, snow-patched slopes",
    author: "Shahzeb Baig",
    licence: BY_SA_4,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Ratti_Gali_Lake_.jpg",
  },
  deosai: {
    src: `${DIR}/skardu-shangrila-deosai.jpg`,
    alt: "Rolling green plateau of Deosai under a wide sky",
    author: "Qammer Wazir",
    licence: BY_SA_4,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:The_Land_of_Giants,_Deosai.jpg",
  },
  kalam: {
    src: `${DIR}/swat-kalam.jpg`,
    alt: "Swat River running through Kalam town between forested hills",
    author: "Shahzaib Damn Cruze",
    licence: BY_SA_4,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Swat_River_in_Kalam_town,_Swat.jpg",
  },
  attabad: {
    src: `${DIR}/attabad-lake.jpg`,
    alt: "Turquoise Attabad Lake with two boats below bare grey mountains",
    author: "Peracha1",
    licence: BY_SA_4,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Attabad.jpg",
  },
  passu: {
    src: `${DIR}/passu-gulmit.jpg`,
    alt: "The jagged Passu Cones above the Hunza River bed in upper Hunza",
    author: "Mehrunisa Reimoo",
    licence: BY_SA_4,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Pasu_cones.jpg",
  },
  khunjerab: {
    src: `${DIR}/khunjerab-pass.jpg`,
    alt: "The Karakoram Highway near Khunjerab Pass under a road sign to Kashgar and Tashkurgan",
    author: "Muneeb Qazi",
    licence: BY_SA_4,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Khunjerab_Pass_Road.jpg",
  },
  naltar: {
    src: `${DIR}/naltar-valley.jpg`,
    alt: "Bright blue lake among rocky slopes and pines in Naltar Valley",
    author: "Thealimir",
    licence: "CC BY-SA 3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Blue_Lake_2,_Naltar,_Gilgit_Baltistan.jpg",
  },
  skardu: {
    src: `${DIR}/skardu.jpg`,
    alt: "Skardu town and the braided Indus River in autumn below snowy peaks",
    author: "Vasiq Eqbal",
    licence: BY_SA_4,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:An_autumnal_view_of_Skardu%27s_skyline.jpg",
  },
  shigar: {
    src: `${DIR}/shigar-valley.jpg`,
    alt: "Wooden balconies of Shigar Fort lit up at night",
    author: "Sanaullah Khan",
    licence: "CC BY-SA 3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Shigar_Fort_LHR_0991.jpg",
  },
  naran: {
    src: `${DIR}/naran-kaghan.jpg`,
    alt: "Lulusar Lake at the head of a green valley with snow on the ridges above Naran",
    author: "irfan muhammad",
    licence: "CC BY-SA 3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Lulusar_Lake,_Naran,_KPK,_Pakistan.JPG",
  },
  siriPaye: {
    src: `${DIR}/shogran-siri-paye.jpg`,
    alt: "Green meadows and a small pond at Siri Paye above Shogran, with snowy peaks behind",
    author: "Adeel ur Rehman Mughal",
    licence: BY_SA_4,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Siri_Paye,_Shogran,_Kaghan_Valley.jpg",
  },
  kalash: {
    src: `${DIR}/chitral-kalash.jpg`,
    alt: "A wooden house and forested slopes in the Kalash valleys",
    author: "Akhtar Hassan",
    licence: BY_SA_4,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Kalasha_Valleys_Pakistan.jpg",
  },
} satisfies Record<string, Photo>;
