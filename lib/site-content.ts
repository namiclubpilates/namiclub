import {OFFERS,QUESTIONS, type Offer} from "./nami-offer";

export type TextPair={title:string;description:string};
export type PageContent={
 brand:{logoUrl:string;tagline:string};
 hero:{eyebrow:string;title:string;description:string;imageUrl:string;buttonText:string;secondaryText:string;visualTitle:string;visualCaption:string};
 highlights:TextPair[];
 schedule:{eyebrow:string;title:string;description:string;footer:string};
 pricing:{eyebrow:string;title:string;description:string;note:string};
 offers:Offer[];
 team:{eyebrow:string;title:string};
 about:{eyebrow:string;title:string;description:string;imageUrl:string;visualTitle:string;visualSubtitle:string;buttonText:string};
 faq:{eyebrow:string;title:string;items:{question:string;answer:string}[]};
 contact:{email:string;phone:string;instagram:string;address:string;footerText:string};
};

export const DEFAULT_PAGE:PageContent={
 brand:{logoUrl:"/nami-logo.svg",tagline:"Ruch w twoim rytmie."},
 hero:{
  eyebrow:"REFORMER · MATA · ZAJĘCIA INDYWIDUALNE",
  title:"Ruch w twoim rytmie.",
  description:"Kameralne zajęcia pilates. Czas na ruch, oddech i chwilę tylko dla siebie.",
  imageUrl:"",buttonText:"Zobacz grafik",secondaryText:"Poznaj nasze studio",
  visualTitle:"Move with ease.",visualCaption:"ODKRYJ SWÓJ RYTM"
 },
 highlights:[{title:"Kameralne zajęcia",description:"Reformer: do 6 osób · mata: do 10 osób"},{title:"Dogodne terminy",description:"Wybierz dzień i godzinę"}],
 schedule:{eyebrow:"TWÓJ CZAS DLA SIEBIE",title:"Zajęcia i terminy.",description:"Sprawdź najbliższe zajęcia i dostępne terminy.",footer:"Grafik aktualizuje się na bieżąco. Aby zarezerwować miejsce, zaloguj się."},
 pricing:{eyebrow:"NASZA OFERTA",title:"Wybierz swój rytm.",description:"Reformer, mata lub trening indywidualny. Wszystkie zajęcia trwają 55 minut.",note:"Cennik informacyjny. Płatności internetowe i zakup karnetów zostaną uruchomione po wdrożeniu systemu płatności."},
 offers:OFFERS.map(o=>({...o})),
 team:{eyebrow:"NASZ ZESPÓŁ",title:"Poznaj instruktorów."},
 about:{eyebrow:"POZNAJ NAMI",title:"Ruch w twoim rytmie.",description:"Nami to przestrzeń na oddech, uważny ruch i chwilę dla siebie. Kameralna atmosfera, indywidualne podejście i przyjemność z każdego treningu.",imageUrl:"",visualTitle:"Ruch w",visualSubtitle:"twoim rytmie.",buttonText:"Wybierz swoje zajęcia"},
 faq:{eyebrow:"DOBRZE WIEDZIEĆ",title:"Najczęstsze pytania.",items:QUESTIONS.map(q=>({...q}))},
 contact:{email:"",phone:"",instagram:"",address:"",footerText:"Nami Pilates Club"}
};

export function parsePageContent(value:unknown):PageContent{
 const p=(value&&typeof value==="object"&&!Array.isArray(value)?value:{}) as Partial<PageContent>;
 return {
  brand:{...DEFAULT_PAGE.brand,...p.brand},
  hero:{...DEFAULT_PAGE.hero,...p.hero},
  highlights:Array.isArray(p.highlights)?p.highlights:DEFAULT_PAGE.highlights,
  schedule:{...DEFAULT_PAGE.schedule,...p.schedule},
  pricing:{...DEFAULT_PAGE.pricing,...p.pricing},
  offers:Array.isArray(p.offers)?p.offers:DEFAULT_PAGE.offers,
  team:{...DEFAULT_PAGE.team,...p.team},
  about:{...DEFAULT_PAGE.about,...p.about},
  faq:{...DEFAULT_PAGE.faq,...p.faq,items:Array.isArray(p.faq?.items)?p.faq.items:DEFAULT_PAGE.faq.items},
  contact:{...DEFAULT_PAGE.contact,...p.contact}
 };
}
