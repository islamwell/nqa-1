// Featured lectures shown in the home page hero slideshow (and at the start of the
// category slider on other pages). `image` is the small cover used by the player and
// history; `background` is the scenic photo behind the hero slide.
//
// Backgrounds are Unsplash photos (Unsplash License: free to use, no attribution
// required), resized to 1440x630 and bundled so the hero also works offline.
import sunrise from "../assets/hero/quran-is-my-life-sunrise.jpg";
import mountains from "../assets/hero/fatiha-mountains.jpg";
import seaDusk from "../assets/hero/baqarah-sea-dusk.jpg";
import mistyHills from "../assets/hero/luqman-misty-hills.jpg";
import waterfall from "../assets/hero/luqman-waterfall.jpg";
import mountainLake from "../assets/hero/rum-mountain-lake.jpg";

const SERIES = "Quran Ki Kirnain";
const BASE = "https://nqapp.nurulquran.com/audios/Short-Series/Quran-Ki-Kirnain";

export const featuredLectures = [
  {
    id: "mock-1",
    name: "Quran is My Life",
    series: SERIES,
    image: "/images/lectures/sunrise_lecture_1780557206616.png",
    background: sunrise,
    backgroundSource: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4",
    isLecture: true,
    link: `${BASE}/01-Quran-is-my-Life-Edited-complete-Lec.mp3`,
    categoryId: 613,
  },
  {
    id: "mock-2",
    name: "Sura Fatiha",
    series: SERIES,
    image: "/images/lectures/clouds_lecture_1780557218371.png",
    background: mountains,
    backgroundSource: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b",
    isLecture: true,
    link: `${BASE}/02-Fatiha-QKK-2017-Shukr-kasy-May-24-2017.mp3`,
    categoryId: 614,
  },
  {
    id: "mock-3",
    name: "Sura Al-Baqarah 1-20",
    series: SERIES,
    image: "/images/lectures/sunset_lecture_1780557229208.png",
    background: seaDusk,
    backgroundSource: "https://images.unsplash.com/photo-1475924156734-496f6cac6ec1",
    isLecture: true,
    link: `${BASE}/04-Baqrah-1-20-Prt1-QKK-2017-May-25-2017.mp3`,
    categoryId: 616,
  },
  {
    id: "mock-4",
    name: "Sura Luqman 12-19",
    series: SERIES,
    image: "/images/lectures/nature_forest_lecture_1780557240864.png",
    background: mistyHills,
    backgroundSource: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05",
    isLecture: true,
    link: `${BASE}/29-Luqman-12-19-Prt1-QKK-nice-for-CD.mp3`,
    categoryId: 725,
  },
  {
    id: "mock-5",
    name: "Sura Luqman 12-24",
    series: SERIES,
    image: "/images/lectures/nature_waterfall_1780557254460.png",
    background: waterfall,
    backgroundSource: "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9",
    isLecture: true,
    link: `${BASE}/30-Luqman-12-19-Prt2-QKK-nice-for-CD.mp3`,
    categoryId: 725,
  },
  {
    id: "mock-6",
    name: "Sura Rum 20-27",
    series: SERIES,
    image: "/images/lectures/nature_stars_1780557265043.png",
    background: mountainLake,
    backgroundSource: "https://images.unsplash.com/photo-1501785888041-af3ef285b470",
    isLecture: true,
    link: `${BASE}/31-Rum-20-27-Prt1-QKK-nice-for-CD-August7-17.mp3`,
    categoryId: 726,
  },
];

export default featuredLectures;
