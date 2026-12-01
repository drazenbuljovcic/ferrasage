// German search-only head for /de. The page body stays English; only what
// search engines read from <head> is localized. Specs mirror src/data/founder.js.
// DRAFT translation — review before release.
export default {
  path: "/de",
  lang: "de",
  ogLocale: "de_DE",
  title: "Ferrasage | Planartransformator, Magnetik & Leistungselektronik",
  description:
    "Ferrasage entwickelt Leistungselektronik und Magnetik. Flaggschiff: 3,6-kW-Planartransformator mit externer Streuinduktivität für 48–800-V-SiC-DAB-Wandler.",
  jsonLd: {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": "https://ferrasage.com/#organization",
    name: "Ferrasage",
    url: "https://ferrasage.com/de",
    logo: "https://ferrasage.com/logo.png",
    description:
      "Ingenieurunternehmen für Leistungselektronik, Magnetik und Elektrifizierungsarchitektur. Flaggschiff: spulenkörperloser Planartransformator mit externer Streuinduktivität für Dual-Active-Bridge-(DAB)-DC/DC-Wandler – 3,6 kW, 48 V bis 800 V, 100 kHz SiC-Betrieb, N95-ER/PLT-Kern mit Luftspalt, 6-mm-/3-oz-Leiterplattenwicklungen.",
    knowsAbout: [
      "Planartransformator",
      "Planartransformator mit externer Streuinduktivität",
      "Leiterplattentransformator",
      "Dual-Active-Bridge-Wandler (DAB)",
      "Magnetikdesign",
      "SiC-Leistungselektronik",
      "Elektrifizierungsarchitektur",
    ],
  },
};
