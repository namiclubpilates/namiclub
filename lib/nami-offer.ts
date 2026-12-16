export type Offer = {id:string;name:string;category:"reformer"|"mata"|"indywidualne";entries:number;price:number;description:string;badge?:string};
export const OFFERS:Offer[] = [
  {id:"reformer-start",name:"Reformer START",category:"reformer",entries:1,price:60,description:"Jednorazowe wejście na zajęcia na reformerze."},
  {id:"reformer-basic",name:"Reformer BASIC",category:"reformer",entries:4,price:400,description:"Karnet na 4 zajęcia na reformerze."},
  {id:"reformer-plus",name:"Reformer PLUS",category:"reformer",entries:8,price:700,description:"Karnet na 8 zajęć na reformerze."},
  {id:"reformer-premium",name:"Reformer PREMIUM",category:"reformer",entries:12,price:1000,description:"Karnet na 12 zajęć na reformerze."},
  {id:"mata-start",name:"Mata START",category:"mata",entries:1,price:30,description:"Jednorazowe wejście na zajęcia na macie."},
  {id:"mata-basic",name:"Mata BASIC",category:"mata",entries:4,price:200,description:"Karnet na 4 zajęcia na macie."},
  {id:"mata-plus",name:"Mata PLUS",category:"mata",entries:8,price:350,description:"Karnet na 8 zajęć na macie."},
  {id:"indywidualne",name:"Zajęcia indywidualne",category:"indywidualne",entries:1,price:160,description:"Indywidualne spotkanie — termin do ustalenia bezpośrednio ze studiem."}
];
export const NAMI_RULES = {durationMinutes:55,reformerCapacity:6,mataCapacity:10,cancellationHours:6,reminderHours:24} as const;
export const QUESTIONS = [
  {question:"Ile trwają zajęcia?",answer:"Standardowe zajęcia trwają 55 minut."},
  {question:"Ile osób jest w grupie?",answer:"Na reformerach ćwiczy maksymalnie 6 osób, a na macie maksymalnie 10 osób."},
  {question:"Do kiedy można odwołać rezerwację?",answer:"Planowany limit bezkosztowego odwołania to 6 godzin przed zajęciami. Szczegóły potwierdzi regulamin studia."},
  {question:"Jak zapisać się na zajęcia indywidualne?",answer:"Termin zajęć indywidualnych jest ustalany bezpośrednio ze studiem."},
  {question:"Jak kupić karnet?",answer:"Zakup internetowy będzie dostępny po uruchomieniu systemu płatności. Przed zakupem klient zaakceptuje regulamin."}
];