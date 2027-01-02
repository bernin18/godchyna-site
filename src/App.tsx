import MaintenanceGate from "./MaintenanceGate";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeftRight,
  Check,
  Copy,
  Menu,
  ShoppingCart,
  Tag,
  TrendingUp,
  X,
} from "lucide-react";
import StoreServiceMotion from "./StoreServiceMotion";
import ReputationSection from "./ReputationSection";
import ConfigsPage from "./ConfigsPage";
import WheelPage from "./WheelPage";
import ProfilePage from "./ProfilePage";
import AdminRedemptionsPage from "./AdminRedemptionsPage";
import AdminUserProfilePage from "./AdminUserProfilePage";
import { getUserAvatar, getUserDisplayName, signInWithTwitch, useAuthSession } from "./auth";
import { supabase } from "./supabase";
import { useLanguage } from "./i18n";
import "./about.css";
import "./extra-pages.css";
import "./new-year.css";
import NewYearSides, { GoldRain } from "./NewYearSides";

const asset = (name: string) => `${import.meta.env.BASE_URL}${name}`;


const socials = {
  faceit: "https://www.faceit.com/pt/inv/bTYaKrg",
  twitch: "https://www.twitch.tv/godchyna",
  tiktok: "https://www.tiktok.com/@godchyna",
  instagram: "https://www.instagram.com/godchyna_/",
  discord: "https://discord.gg/mdXvwBj8rv",
  x: "https://x.com/GODChyna",
};

const socialIconUrls = {
  faceit: "https://cdn.simpleicons.org/faceit/FFFFFF",
  instagram: "https://cdn.simpleicons.org/instagram/FFFFFF",
  twitch: "https://cdn.simpleicons.org/twitch/FFFFFF",
  tiktok: "https://cdn.simpleicons.org/tiktok/FFFFFF",
  x: "https://cdn.simpleicons.org/x/FFFFFF",
  discord: "https://cdn.simpleicons.org/discord/FFFFFF",
} as const;

type SocialName = keyof typeof socialIconUrls;
type FaceitSnapshot = { level?: number; elo?: number; updatedAt?: string | null };

const profileLinks = {
  faceit: "https://www.faceit.com/pt/players/Chyna/cs2",
  steam: "https://steamcommunity.com/profiles/76561198018758818",
  x: "https://x.com/GODChyna",
  shanghaiMasters: "https://x.com/ShanghaiMasters",
};

const partners = [
  {
    name: "TOPSKIN",
    code: "godchyna",
    benefitPt: "15% de bónus em todos os depósitos",
    benefitEn: "15% bonus on every deposit",
    url: "https://topskin.net/utm/godchyna",
    tone: "orange",
    logo: "topskin-logo.png?v=3",
  },
  {
    name: "CSGO-SKINS",
    code: "GODCHYNA",
    benefitPt: "10% de bónus em todos os depósitos",
    benefitEn: "10% bonus on every deposit",
    url: "https://csgo-skins.com/?ref=GODCHYNA",
    tone: "blue",
    logo: "csgoskins-logo.png?v=3",
  },
] as const;

type Giveaway = {
  id:string;
  title:string;
  condition:string;
  price:string;
  minDeposit:string;
  image:string;
  imageAlt:string;
  provider:"topskin"|"csgoskins";
  providerName:string;
  providerLogo:string;
  url:string;
  requiresProof:boolean;
  notePt?:string;
  noteEn?:string;
  warningPt?:string;
  warningEn?:string;
  startDate?:string;
  drawDate?:string;
  deliveredDate?:string;
  winnerName?:string;
  drawEndOfDay?:boolean;
  partnerNotePt?:string;
  partnerNoteEn?:string;
  galleryImages?:Array<{src:string;alt:string;name?:string;condition?:string}>;
  deadlineTimestamp?:number;
  enabled?:boolean;
};

const januaryCsgoDrop = {
    enabled:true,
    condition:"Field-Tested / FT",
    provider:"csgoskins",
    providerName:"CSGO-SKINS",
    providerLogo:"csgoskins-logo.png?v=3",
    url:"https://csgo-skins.com/?ref=GODCHYNA",
    requiresProof:true,
    partnerNotePt:"A data do sorteio é determinada pelo parceiro. O giveaway será enviado automaticamente pelo CSGO-SKINS ao vencedor, de forma a permitir a verificação da legitimidade do sorteio.",
    partnerNoteEn:"The draw date is determined by the partner. The giveaway will be sent automatically by CSGO-SKINS to the winner, allowing the legitimacy of the draw to be verified.",
} as const;

const giveaways:Giveaway[] = [
  {
    ...januaryCsgoDrop,
    id:"sport-gloves-amphibious-ft",
    title:"Sport Gloves ★ Amphibious",
    price:"$350",
    minDeposit:"€5",
    image:"amphibious.png",
    imageAlt:"Sport Gloves ★ Amphibious Field-Tested",
    galleryImages:[
      {src:"amphibious.png",alt:"Sport Gloves ★ Amphibious Field-Tested"},
      {src:"fpv-1798897849712.webp",alt:"Sport Gloves ★ Amphibious Field-Tested with arms"},
    ],
    startDate:"02/01/2027 00:47",
  },
  {
    ...januaryCsgoDrop,
    id:"ak-47-vulcan-ft",
    title:"AK-47 | Vulcan",
    price:"$207",
    minDeposit:"€5",
    image:"ak vulcan.png",
    imageAlt:"AK-47 | Vulcan Field-Tested",
    galleryImages:[
      {src:"ak vulcan.png",alt:"AK-47 | Vulcan Field-Tested"},
      {src:"fpv-1798898294484.webp",alt:"AK-47 | Vulcan Field-Tested with arms"},
    ],
    startDate:"02/01/2027 00:47",
  },
  {
    ...januaryCsgoDrop,
    id:"shadow-daggers-urban-masked-ft",
    title:"Shadow Daggers ★ Urban Masked",
    price:"$47",
    minDeposit:"€2",
    image:"shadow daggers urban.webp",
    imageAlt:"Shadow Daggers ★ Urban Masked Field-Tested",
    galleryImages:[
      {src:"shadow daggers urban.webp",alt:"Shadow Daggers ★ Urban Masked Field-Tested"},
      {src:"fpv-1798897762300.webp",alt:"Shadow Daggers ★ Urban Masked Field-Tested with arms"},
    ],
    startDate:"02/01/2027 00:57",
  },
  {
    id:"awp-neo-noir-2026",
    enabled:true,
    title:"AWP | Neo-Noir",
    condition:"Factory New / FN",
    price:"$60",
    minDeposit:"€2",
    image:"awp neo noir.png",
    imageAlt:"AWP | Neo-Noir Factory New",
    galleryImages:[
      {src:"awp neo noir.png",alt:"AWP | Neo-Noir Factory New"},
      {src:"awp neo noir braços.webp",alt:"AWP | Neo-Noir Factory New with arms"},
    ],
    provider:"csgoskins",
    providerName:"CSGO-SKINS",
    providerLogo:"csgoskins-logo.png?v=3",
    url:"https://csgo-skins.com/?ref=GODCHYNA",
    requiresProof:true,
    startDate:"21/12/2026",
    partnerNotePt:"A data do sorteio é determinada pelo parceiro. O giveaway será enviado automaticamente pelo CSGO-SKINS ao vencedor, de forma a permitir a verificação da legitimidade do sorteio.",
    partnerNoteEn:"The draw date is determined by the partner. The giveaway will be sent automatically by CSGO-SKINS to the winner, allowing the legitimacy of the draw to be verified.",
  },
  {
    id:"karambit-lore-ft",
    enabled:true,
    title:"Karambit ★ Lore",
    condition:"Field-Tested / FT",
    price:"$638",
    minDeposit:"€10",
    image:"karambit lore.png",
    imageAlt:"Karambit ★ Lore Field-Tested",
    galleryImages:[
      {src:"karambit lore.png",alt:"Karambit ★ Lore Field-Tested"},
      {src:"karambit lore braços.webp",alt:"Karambit ★ Lore Field-Tested with arms"},
    ],
    provider:"csgoskins",
    providerName:"CSGO-SKINS",
    providerLogo:"csgoskins-logo.png?v=3",
    url:"https://csgo-skins.com/?ref=GODCHYNA",
    requiresProof:true,
    startDate:"21/12/2026",
    partnerNotePt:"A data do sorteio é determinada pelo parceiro. O giveaway será enviado automaticamente pelo CSGO-SKINS ao vencedor, de forma a permitir a verificação da legitimidade do sorteio.",
    partnerNoteEn:"The draw date is determined by the partner. The giveaway will be sent automatically by CSGO-SKINS to the winner, allowing the legitimacy of the draw to be verified.",
  },
  {
    id:"deagle-mulberry-mw",
    enabled:true,
    title:"Desert Eagle | Mulberry",
    condition:"Minimal Wear / MW",
    price:"$7",
    minDeposit:"$2",
    image:"deagle mulberry.png",
    imageAlt:"Desert Eagle Mulberry Minimal Wear",
    galleryImages:[
      {src:"deagle mulberry.png",alt:"Desert Eagle Mulberry Minimal Wear"},
    ],
    provider:"csgoskins",
    providerName:"CSGO-SKINS",
    providerLogo:"csgoskins-logo.png?v=3",
    url:"https://csgo-skins.com/?ref=GODCHYNA",
    requiresProof:true,
    startDate:"09/12/26",
    drawDate:"13/12/2026",
    deliveredDate:"13/12/2026",
    winnerName:"Bimlada SKINS",
    partnerNotePt:"A data do sorteio é determinada pelo parceiro. O giveaway será enviado automaticamente pelo CSGO-SKINS ao vencedor, de forma a permitir a verificação da legitimidade do sorteio.",
    partnerNoteEn:"The draw date is determined by the partner. The giveaway will be sent automatically by CSGO-SKINS to the winner, allowing the legitimacy of the draw to be verified.",
  },
  {
    id:"driver-gloves-wave-chaser-ft",
    enabled:true,
    title:"Driver Gloves ★ Wave Chaser",
    condition:"Field-Tested / FT",
    price:"$198",
    minDeposit:"$10",
    image:"Gloves drive chaser.png",
    imageAlt:"Driver Gloves Wave Chaser Field-Tested",
    galleryImages:[
      {src:"Gloves drive chaser.png",alt:"Driver Gloves Wave Chaser Field-Tested"},
      {src:"Wave chaser.webp",alt:"Driver Gloves Wave Chaser Field-Tested with arms"},
    ],
    provider:"csgoskins",
    providerName:"CSGO-SKINS",
    providerLogo:"csgoskins-logo.png?v=3",
    url:"https://csgo-skins.com/?ref=GODCHYNA",
    requiresProof:true,
    startDate:"09/12/26",
    partnerNotePt:"A data do sorteio é determinada pelo parceiro. O giveaway será enviado automaticamente pelo CSGO-SKINS ao vencedor, de forma a permitir a verificação da legitimidade do sorteio.",
    partnerNoteEn:"The draw date is determined by the partner. The giveaway will be sent automatically by CSGO-SKINS to the winner, allowing the legitimacy of the draw to be verified.",
  },
  {
    id:"m9-bayonet-doppler-phase-3-fn",
    enabled:true,
    title:"M9 Bayonet ★ Doppler (Phase 3)",
    condition:"Factory New / FN",
    price:"$795",
    minDeposit:"$20",
    image:"m9-bayonet-doppler.png",
    imageAlt:"M9 Bayonet Doppler Phase 3 Factory New",
    galleryImages:[
      {src:"m9-bayonet-doppler.png",alt:"M9 Bayonet Doppler Phase 3 Factory New"},
      {src:"bayonet doppler braços.webp",alt:"M9 Bayonet Doppler Phase 3 Factory New with arms"},
    ],
    provider:"csgoskins",
    providerName:"CSGO-SKINS",
    providerLogo:"csgoskins-logo.png?v=3",
    url:"https://csgo-skins.com/?ref=GODCHYNA",
    requiresProof:true,
    startDate:"09/12/26",
    partnerNotePt:"A data do sorteio é determinada pelo parceiro. O giveaway será enviado automaticamente pelo CSGO-SKINS ao vencedor, de forma a permitir a verificação da legitimidade do sorteio.",
    partnerNoteEn:"The draw date is determined by the partner. The giveaway will be sent automatically by CSGO-SKINS to the winner, allowing the legitimacy of the draw to be verified.",
  },
  {
    id:"ursus-doppler-phase-1",
    enabled:true,
    title:"Ursus Knife ★ Doppler (Phase 1)",
    condition:"Factory New / FN",
    price:"$240",
    minDeposit:"€10",
    image:"ursus-knife-doppler-factory-new-phase-1.webp",
    imageAlt:"Ursus Knife ★ Doppler (Phase 1) Factory New",
    galleryImages:[
      {src:"ursus-knife-doppler-factory-new-phase-1.webp",alt:"Ursus Knife ★ Doppler (Phase 1) Factory New"},
      {src:"braços ursus doppler.webp",alt:"Ursus Knife ★ Doppler (Phase 1) Factory New com braços"},
    ],
    provider:"csgoskins",
    providerName:"CSGO-SKINS",
    providerLogo:"csgoskins-logo.png?v=3",
    url:"https://csgo-skins.com/?ref=GODCHYNA",
    requiresProof:true,
    startDate:"22/11/26",
    partnerNotePt:"A data do sorteio é determinada pelo parceiro. O giveaway será enviado automaticamente pelo CSGO-SKINS ao vencedor, de forma a permitir a verificação da legitimidade do sorteio.",
    partnerNoteEn:"The draw date is determined by the partner. The giveaway will be sent automatically by CSGO-SKINS to the winner, allowing the legitimacy of the draw to be verified.",
  },
  {
    id:"christmas-loadout-2026",
    enabled:true,
    title:"Christmas 2026",
    condition:"",
    price:"$800",
    minDeposit:"€10",
    image:"godchyna_arsenal_natal_png_real.png",
    imageAlt:"Christmas 2026 — 9 skins CS2",
    galleryImages:[
      {src:"glock trace.png",alt:"Glock Trace Lock Factory New",name:"Glock | Trace Lock",condition:"Factory New (FN)"},
      {src:"usp print.webp",alt:"USP-S Printstream Field-Tested",name:"USP-S | Printstream",condition:"Field-Tested (FT)"},
      {src:"m4a1 printstream.webp",alt:"M4A1-S Printstream Field-Tested",name:"M4A1-S | Printstream",condition:"Field-Tested (FT)"},
      {src:"awp print.png",alt:"AWP Printstream Field-Tested",name:"AWP | Printstream",condition:"Field-Tested (FT)"},
      {src:"tec white.png",alt:"Tec-9 Whiteout Minimal Wear",name:"Tec-9 | Whiteout",condition:"Minimal Wear (MW)"},
      {src:"deagle print.png",alt:"Desert Eagle Printstream Field-Tested",name:"Desert Eagle | Printstream",condition:"Field-Tested (FT)"},
      {src:"Ak inheri.png",alt:"AK-47 Inheritance Field-Tested",name:"AK-47 | Inheritance",condition:"Field-Tested (FT)"},
      {src:"gloves snow.png",alt:"Driver Gloves ★ Snow Leopard Field-Tested",name:"Driver Gloves ★ Snow Leopard",condition:"Field-Tested (FT)"},
      {src:"talon damas.png",alt:"Talon Knife ★ Damascus Steel Factory New",name:"Talon Knife ★ Damascus Steel",condition:"Factory New (FN)"},
    ],
    provider:"topskin",
    providerName:"TOPSKIN",
    providerLogo:"topskin-logo.png?v=3",
    url:"https://topskin.net/utm/godchyna",
    requiresProof:true,
    startDate:"18/11/26",
    drawDate:"30/12/2026",
    deliveredDate:"30/12/2026",
    winnerName:"Bush(PT)",
    deadlineTimestamp:Date.parse("2026-12-30T14:27:20.205Z"),
  },
  {
    id:"bayonet-lore-gloves-omega",
    enabled:true,
    title:"Sport Gloves ★ Omega & Bayonet ★ Lore",
    condition:"Field-Tested / FT",
    price:"$400",
    minDeposit:"€10",
    image:"Combo omega lore braços.webp",
    imageAlt:"Bayonet ★ Lore and Sport Gloves ★ Omega giveaway",
    galleryImages:[
      {src:"Combo omega lore braços.webp",alt:"Bayonet ★ Lore FT and Sport Gloves ★ Omega FT combo"},
      {src:"bayo lore.png",alt:"Bayonet ★ Lore FT"},
      {src:"gloves omega.png",alt:"Sport Gloves ★ Omega FT"},
    ],
    provider:"topskin",
    providerName:"TOPSKIN",
    providerLogo:"topskin-logo.png?v=3",
    url:"https://topskin.net/utm/godchyna",
    requiresProof:true,
    startDate:"07/10/26",
    drawDate:"17/11/26",
    drawEndOfDay:true,
    notePt:"Faz um depósito mínimo de €10 e envia a prova do depósito por Discord ou Instagram.",
    noteEn:"Make a minimum €10 deposit and send proof of the deposit through Discord or Instagram.",
    warningPt:"ATENÇÃO: SEM PROVA DO DEPÓSITO, A PARTICIPAÇÃO NÃO SERÁ ACEITE NO GIVEAWAY.",
    warningEn:"IMPORTANT: WITHOUT PROOF OF DEPOSIT, YOUR ENTRY WILL NOT BE ACCEPTED FOR THE GIVEAWAY.",
  },
  {
    id:"awp-wildfire",
    enabled:false,
    title:"AWP | Wildfire",
    condition:"Field-Tested / FT",
    price:"$60.00",
    minDeposit:"€4",
    image:"wildfire braços.webp",
    imageAlt:"AWP Wildfire Field-Tested with gloves",
    galleryImages:[
      {src:"wildfire braços.webp",alt:"AWP Wildfire Field-Tested with gloves"},
      {src:"wildfire.png",alt:"AWP Wildfire Field-Tested"},
    ],
    provider:"csgoskins",
    providerName:"CSGO-SKINS",
    providerLogo:"csgoskins-logo.png?v=3",
    url:"https://csgo-skins.com/?ref=GODCHYNA",
    requiresProof:true,
    startDate:"07/10/26",
    partnerNotePt:"A data do sorteio é determinada pelo parceiro. O giveaway será enviado automaticamente pelo CSGO-SKINS ao vencedor, de forma a permitir a verificação da legitimidade do sorteio.",
    partnerNoteEn:"The draw date is determined by the partner. The giveaway will be sent automatically by CSGO-SKINS to the winner, allowing the legitimacy of the draw to be verified.",
  },
  {
    id:"survival-tiger-tooth",
    title:"Survival Knife ★ Tiger Tooth",
    condition:"Factory New / FN",
    price:"$123.45",
    minDeposit:"$6.00",
    image:"braços Survival Tiger 2.webp",
    imageAlt:"Survival Knife ★ Tiger Tooth Factory New with arms",
    galleryImages:[
      {src:"Survival Tiger.png",alt:"Survival Knife ★ Tiger Tooth Factory New"},
      {src:"braços Survival Tiger 2.webp",alt:"Survival Knife ★ Tiger Tooth Factory New with arms"},
    ],
    provider:"csgoskins",
    providerName:"CSGO-SKINS",
    providerLogo:"csgoskins-logo.png?v=3",
    url:"https://csgo-skins.com/?ref=GODCHYNA",
    requiresProof:true,
    startDate:"01/11/2026",
    drawDate:"23/12/2026",
    deliveredDate:"23/12/2026",
    winnerName:"AlleixaSilva",
    partnerNotePt:"A data do sorteio é determinada pelo parceiro. O giveaway será enviado automaticamente pelo CSGO-SKINS ao vencedor, de forma a permitir a verificação da legitimidade do sorteio.",
    partnerNoteEn:"The draw date is determined by the partner. The giveaway will be sent automatically by CSGO-SKINS to the winner, allowing the legitimacy of the draw to be verified.",
  },
  {
    id:"m4a1s-black-lotus",
    title:"M4A1-S | Black Lotus",
    condition:"StatTrak™ Field-Tested / FT",
    price:"$14",
    minDeposit:"€3",
    image:"black lotus braços.webp",
    imageAlt:"M4A1-S Black Lotus StatTrak Field-Tested with arms",
    galleryImages:[
      {src:"M4a1 black lotus.png",alt:"M4A1-S Black Lotus StatTrak Field-Tested"},
      {src:"black lotus braços.webp",alt:"M4A1-S Black Lotus StatTrak Field-Tested with arms"},
    ],
    provider:"csgoskins",
    providerName:"CSGO-SKINS",
    providerLogo:"csgoskins-logo.png?v=3",
    url:"https://csgo-skins.com/?ref=GODCHYNA",
    requiresProof:true,
    startDate:"10/10/26",
    drawDate:"25/11/2026",
    deliveredDate:"25/11/2026",
    winnerName:"Jesus",
    partnerNotePt:"A data do sorteio é determinada pelo parceiro. O giveaway será enviado automaticamente pelo CSGO-SKINS ao vencedor, de forma a permitir a verificação da legitimidade do sorteio.",
    partnerNoteEn:"The draw date is determined by the partner. The giveaway will be sent automatically by CSGO-SKINS to the winner, allowing the legitimacy of the draw to be verified.",
  },
  {
    id:"kukri-slaughter-ft",
    enabled:true,
    title:"Kukri Knife ★ Slaughter",
    condition:"Field-Tested / FT",
    price:"$140",
    minDeposit:"€6",
    image:"Kukri slaug.webp",
    imageAlt:"Kukri Knife ★ Slaughter Field-Tested",
    galleryImages:[
      {src:"Kukri slaug.webp",alt:"Kukri Knife ★ Slaughter Field-Tested"},
      {src:"braços kukri.webp",alt:"Kukri Knife ★ Slaughter Field-Tested with arms"},
    ],
    provider:"csgoskins",
    providerName:"CSGO-SKINS",
    providerLogo:"csgoskins-logo.png?v=3",
    url:"https://csgo-skins.com/?ref=GODCHYNA",
    requiresProof:true,
    startDate:"11/11/26",
    notePt:"Faz um depósito mínimo de €6 e envia a prova do depósito por Discord ou Instagram.",
    noteEn:"Make a minimum €6 deposit and send proof of the deposit through Discord or Instagram.",
    partnerNotePt:"O giveaway será enviado automaticamente pelo CSGO-SKINS ao vencedor.",
    partnerNoteEn:"The giveaway will be sent automatically by CSGO-SKINS to the winner.",
  },
  {
    id:"hydra-gloves-emerald",
    title:"Hydra Gloves ★ Emerald",
    condition:"Field-Tested / FT",
    price:"$40.00",
    minDeposit:"€4",
    image:"Gloves emerald braços.webp",
    imageAlt:"Hydra Gloves ★ Emerald with arms",
    galleryImages:[
      {src:"gloves hydra emerald.png",alt:"Hydra Gloves ★ Emerald"},
      {src:"Gloves emerald braços.webp",alt:"Hydra Gloves ★ Emerald with arms"},
    ],
    provider:"csgoskins",
    providerName:"CSGO-SKINS",
    providerLogo:"csgoskins-logo.png?v=3",
    url:"https://csgo-skins.com/?ref=GODCHYNA",
    requiresProof:true,
    startDate:"07/10/26",
    drawDate:"11/11/26",
    deliveredDate:"12/11/2026",
    drawEndOfDay:true,
    notePt:"Faz um depósito mínimo de €4 e envia a prova do depósito por Discord ou Instagram.",
    noteEn:"Make a minimum €4 deposit and send proof of the deposit through Discord or Instagram.",
    warningPt:"ATENÇÃO: SEM PROVA DO DEPÓSITO, A PARTICIPAÇÃO NÃO SERÁ ACEITE NO GIVEAWAY.",
    warningEn:"IMPORTANT: WITHOUT PROOF OF DEPOSIT, YOUR ENTRY WILL NOT BE ACCEPTED FOR THE GIVEAWAY.",
  },
]

const zurichDateTimeFormatter = new Intl.DateTimeFormat("en-CA",{
  timeZone:"Europe/Zurich",
  year:"numeric", month:"2-digit", day:"2-digit",
  hour:"2-digit", minute:"2-digit", second:"2-digit",
  hourCycle:"h23",
});

function parseGiveawayDate(date:string){
  const match=date.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/);
  if(!match) return null;
  const day=Number(match[1]);
  const month=Number(match[2]);
  const yearRaw=Number(match[3]);
  const year=yearRaw<100?2000+yearRaw:yearRaw;
  return {day,month,year};
}

function formatGiveawayPrice(price:string){
  const match=/^(\$|€)(\d+(?:[.,]\d+)?)$/.exec(price.trim());
  return match ? match[1]+Math.ceil(Number(match[2].replace(",","."))) : price;
}

function formatDeliveredDate(date?:string){
  if(!date) return "";
  const parsed=parseGiveawayDate(date);
  if(!parsed) return date;
  return `${String(parsed.day).padStart(2,"0")}/${String(parsed.month).padStart(2,"0")}/${parsed.year}`;
}

function getZurichMidnightTimestamp(date?:string){
  if(!date) return null;
  const parsed=parseGiveawayDate(date);
  if(!parsed) return null;
  const utcGuess=Date.UTC(parsed.year,parsed.month-1,parsed.day,0,0,0);
  const parts=zurichDateTimeFormatter.formatToParts(new Date(utcGuess));
  const values=Object.fromEntries(parts.map(part=>[part.type,part.value]));
  const representedAsUtc=Date.UTC(Number(values.year),Number(values.month)-1,Number(values.day),Number(values.hour),Number(values.minute),Number(values.second));
  const zurichOffset=representedAsUtc-utcGuess;
  return utcGuess-zurichOffset;
}

function getGiveawayDrawTimestamp(giveaway:Giveaway){
  if(giveaway.deadlineTimestamp !== undefined) return giveaway.deadlineTimestamp;
  if(!giveaway.drawDate) return null;
  if(!giveaway.drawEndOfDay) return getZurichMidnightTimestamp(giveaway.drawDate);

  const parsed=parseGiveawayDate(giveaway.drawDate);
  if(!parsed) return null;
  const nextDay=new Date(Date.UTC(parsed.year,parsed.month-1,parsed.day+1));
  const nextDate=`${String(nextDay.getUTCDate()).padStart(2,"0")}/${String(nextDay.getUTCMonth()+1).padStart(2,"0")}/${nextDay.getUTCFullYear()}`;
  return getZurichMidnightTimestamp(nextDate);
}

function isGiveawayDrawReached(giveaway:Giveaway,now=Date.now()){
  if(giveaway.deliveredDate) return true;
  const target=getGiveawayDrawTimestamp(giveaway);
  return target!==null && now>=target;
}

function useNowTick(){
  const [now,setNow]=useState(()=>Date.now());
  useEffect(()=>{
    const timer=window.setInterval(()=>setNow(Date.now()),1000);
    return ()=>window.clearInterval(timer);
  },[]);
  return now;
}

function GiveawayCountdown({giveaway}:{giveaway:Giveaway}){
  const { pick }=useLanguage();
  const now=useNowTick();
  const target=getGiveawayDrawTimestamp(giveaway);
  if(target===null) return null;
  const remaining=Math.max(0,target-now);
  const totalSeconds=Math.floor(remaining/1000);
  const days=Math.floor(totalSeconds/86400);
  const hours=Math.floor((totalSeconds%86400)/3600);
  const minutes=Math.floor((totalSeconds%3600)/60);
  const seconds=totalSeconds%60;
  if(remaining<=0) return <span className="giveaway-countdown expired"><b>{pick("ENCERRADO","ENDED")}</b></span>;
  const clock=[hours,minutes,seconds].map(value=>String(value).padStart(2,"0")).join(":");
  return <span className="giveaway-countdown"><b>{pick("TERMINA EM","ENDS IN")}</b><strong>{days>0?days+"d "+clock:clock}</strong></span>;
}

function Brand() {
  return (
    <a className="brand" href="./">
      CHYNA
    </a>
  );
}

function BrandGlyph({network,className=""}:{network:SocialName;className?:string}) {
  return <img className={`brand-glyph ${className}`.trim()} src={socialIconUrls[network]} alt="" aria-hidden="true" />;
}

function SocialIcons() {
  const { pick } = useLanguage();
  const faceitLabel = pick("Comunidade FACEIT", "FACEIT community");
  return (
    <div className="social-icons">
      <a className="social-icon instagram" href={socials.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><BrandGlyph network="instagram" /></a>
      <a className="social-icon twitch" href={socials.twitch} target="_blank" rel="noreferrer" aria-label="Twitch"><BrandGlyph network="twitch" /></a>
      <a className="social-icon tiktok" href={socials.tiktok} target="_blank" rel="noreferrer" aria-label="TikTok"><BrandGlyph network="tiktok" /></a>
      <a className="social-icon x" href={socials.x} target="_blank" rel="noreferrer" aria-label="X"><BrandGlyph network="x" /></a>
      <a className="social-icon discord" href={socials.discord} target="_blank" rel="noreferrer" aria-label="Discord"><BrandGlyph network="discord" /></a>
      <a className="social-icon faceit" href={socials.faceit} target="_blank" rel="noopener noreferrer" aria-label={faceitLabel} title={faceitLabel}><BrandGlyph network="faceit" /></a>
    </div>
  );
}

function LanguageSwitch() {
  const { lang, setLang, pick } = useLanguage();
  return (
    <div className="language-switch" role="group" aria-label={pick("Idioma do site", "Site language")}>
      <button type="button" className={lang==="pt"?"active":""} onClick={()=>setLang("pt")} aria-pressed={lang==="pt"}>PT</button>
      <span aria-hidden="true">/</span>
      <button type="button" className={lang==="en"?"active":""} onClick={()=>setLang("en")} aria-pressed={lang==="en"}>EN</button>
    </div>
  );
}

function StreamStatus() {
  const { pick } = useLanguage();
  const [status,setStatus]=useState<"checking"|"live"|"offline">("checking");

  useEffect(()=>{
    let cancelled=false;

    async function checkStream(){
      try{
        const response=await fetch(`https://decapi.me/twitch/uptime/godchyna?offline_msg=0&_=${Date.now()}`,{
          cache:"no-store",
        });
        if(!response.ok) throw new Error(`Twitch status request failed: ${response.status}`);
        const text=(await response.text()).trim().toLowerCase();
        if(cancelled) return;
        const isOffline=text==="0" || text.includes("offline") || text.includes("not live");
        setStatus(isOffline?"offline":"live");
      }catch(error){
        console.warn("Unable to refresh Twitch status",error);
      }
    }

    checkStream();
    const timer=window.setInterval(checkStream,60000);
    return ()=>{
      cancelled=true;
      window.clearInterval(timer);
    };
  },[]);

  const isLive=status==="live";
  const label=status==="checking"?pick("A VERIFICAR","CHECKING"):isLive?"LIVE":"OFFLINE";

  return (
    <a
      className={`stream-status ${isLive?"live":"offline"}`}
      href={socials.twitch}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${pick("Estado da stream na Twitch","Twitch stream status")}: ${label}`}
      aria-live="polite"
    >
      <span className="stream-dot" />
      <span className="stream-status-text">{label}</span>
    </a>
  );
}

function Header() {
  const { pick } = useLanguage();
  const { user, loading: authLoading } = useAuthSession();
  const [open,setOpen]=useState(false);
  const [profileName,setProfileName]=useState("");
  const [isAdmin,setIsAdmin]=useState(false);
  const [pendingRedemptions,setPendingRedemptions]=useState(0);
  const path=window.location.pathname.replace(/\/$/,"");
  const isHome=!path.endsWith("/sobre")&&!path.endsWith("/configs")&&!path.endsWith("/giveaways")&&!path.endsWith("/parcerias")&&!path.endsWith("/wheel")&&!path.endsWith("/loja")&&!path.endsWith("/perfil");
  const authAvatar=getUserAvatar(user);
  const authName=profileName || getUserDisplayName(user);

  useEffect(()=>{
    if(authLoading) return;

    if(!user){
      setProfileName("");
      setIsAdmin(false);
      setPendingRedemptions(0);
      return;
    }

    const currentUser=user;
    let cancelled=false;

    async function refreshAdminBadge(){
      const { data, error }=await supabase
        .from("profiles")
        .select("display_name,role")
        .eq("id",currentUser.id)
        .maybeSingle();

      if(cancelled) return;

      if(error){
        console.warn("Unable to load header profile",error);
        setProfileName(getUserDisplayName(currentUser));
        setIsAdmin(false);
        setPendingRedemptions(0);
        return;
      }

      setProfileName(data?.display_name || getUserDisplayName(currentUser));
      const admin=data?.role==="admin";
      setIsAdmin(admin);

      if(!admin){
        setPendingRedemptions(0);
        return;
      }

      const { count, error: countError }=await supabase
        .from("store_redemptions")
        .select("id",{count:"exact",head:true})
        .eq("status","pending");

      if(cancelled) return;

      if(countError){
        console.warn("Unable to load pending redemptions",countError);
        return;
      }

      setPendingRedemptions(count ?? 0);
    }

    void refreshAdminBadge();

    const timer=window.setInterval(()=>void refreshAdminBadge(),15000);
    const onRedemptionsChanged=()=>void refreshAdminBadge();
    window.addEventListener("godchyna:redemptions-changed",onRedemptionsChanged);

    return ()=>{
      cancelled=true;
      window.clearInterval(timer);
      window.removeEventListener("godchyna:redemptions-changed",onRedemptionsChanged);
    };
  },[authLoading,user]);

  async function handleHeaderTwitchLogin(){
    const { error }=await signInWithTwitch();
    if(error){
      console.warn("Unable to start Twitch login",error);
      window.alert(pick("O login Twitch ainda não está disponível. Tenta novamente mais tarde.","Twitch login is not available yet. Please try again later."));
    }
  }
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand-lockup">
          <Brand />
        </div>
        <nav className={open ? "nav open" : "nav"}>
          <a className={isHome?"active":""} href="./#inicio" onClick={()=>setOpen(false)}>{pick("INÍCIO","HOME")}</a>
          <a className={path.endsWith("/sobre")?"active":""} href="./sobre" onClick={()=>setOpen(false)}>{pick("SOBRE MIM","ABOUT")}</a>
          <a className={path.endsWith("/parcerias")?"active":""} href="./parcerias" onClick={()=>setOpen(false)}>{pick("PARCERIAS","PARTNERS")}</a>
          <a className={path.endsWith("/giveaways")?"active":""} href="./giveaways" onClick={()=>setOpen(false)}>GIVEAWAYS</a>
          <a className={path.endsWith("/configs")?"active":""} href="./configs" onClick={()=>setOpen(false)}>SETUP & CONFIGS</a>
          <a className={path.endsWith("/wheel")?"active wheel-nav-link": "wheel-nav-link"} href="./wheel" onClick={()=>setOpen(false)}>{pick("RODA DO CHYNAO","CHYNA WHEEL")}</a>
          <a className={path.endsWith("/loja")?"active":""} href="./loja" onClick={()=>setOpen(false)}>{pick("LOJA","SHOP")}</a>
        </nav>
        <div className="header-actions">
          <div className="header-auth">
            {authLoading ? null : user ? (
              <a className="header-profile-link" href="./perfil" aria-label={pick("Abrir perfil","Open profile")}>
                {authAvatar
                  ? <img src={authAvatar} alt="" aria-hidden="true"/>
                  : <span className="header-profile-fallback">{authName.slice(0,1).toUpperCase()}</span>}
                <span className="header-profile-name">{authName}</span>
                {isAdmin && pendingRedemptions>0 && (
                  <b
                    className="admin-pending-badge"
                    aria-label={pick(
                      `${pendingRedemptions} entregas pendentes`,
                      `${pendingRedemptions} pending deliveries`,
                    )}
                  >
                    {pendingRedemptions>99?"99+":pendingRedemptions}
                  </b>
                )}
              </a>
            ) : (
              <button className="header-twitch-login" type="button" onClick={handleHeaderTwitchLogin}>
                <img src="https://cdn.simpleicons.org/twitch/FFFFFF" alt="" aria-hidden="true"/>
                <span>LOGIN</span>
              </button>
            )}
          </div>
          <LanguageSwitch/>
          <div className="desktop-social"><SocialIcons /></div>
        </div>
        <button className="menu-btn" onClick={()=>setOpen(v=>!v)} aria-label={pick("Abrir menu","Open menu")}>
          {open ? <X/> : <Menu/>}
        </button>
      </div>
    </header>
  );
}

function ServiceCard({icon:Icon, children}:{icon:any; children:string}) {
  return <div className="service-card"><Icon/><strong>{children}</strong></div>;
}

function PartnerCard({partner}:{partner:typeof partners[number]}) {
  const { pick } = useLanguage();
  const [copied,setCopied]=useState(false);
  async function copy(){
    await navigator.clipboard.writeText(partner.code);
    setCopied(true);
    setTimeout(()=>setCopied(false),1600);
  }
  return (
    <article className={`partner-card ${partner.tone}`}>
      <div className="partner-name">
        <img className="partner-logo" src={asset(partner.logo)} alt={partner.name} />
      </div>
      <div className="partner-info">
        <div className="code-row">
          <div className="code-block">
            <span className="code-label">{pick("CÓDIGO","CODE")}</span>
            <b>{partner.code.toUpperCase()}</b>
          </div>
          <button onClick={copy} aria-label={pick("Copiar código","Copy code")}>{copied?<Check/>:<Copy/>}</button>
        </div>
        <p>{pick(partner.benefitPt,partner.benefitEn)}</p>
        <a className="partner-cta" href={partner.url} target="_blank" rel="noopener noreferrer sponsored">{pick("USAR CÓDIGO","USE CODE")}</a>
      </div>
    </article>
  );
}

function GiveawayCard({giveaway}:{giveaway:Giveaway}) {
  const { pick } = useLanguage();
  const isTopskin=giveaway.provider==="topskin";
  const isKitGiveaway=giveaway.id==="bayonet-lore-gloves-omega";
  const isWildfire=giveaway.id==="awp-wildfire";
  const isTiger=giveaway.id==="survival-tiger-tooth";
  const isUrsus=giveaway.id==="ursus-doppler-phase-1";
  const isLotus=giveaway.id==="m4a1s-black-lotus";
  const isEmerald=giveaway.id==="hydra-gloves-emerald";
  const isKukriSlaughter=giveaway.id==="kukri-slaughter-ft";
  const isNewCsgoDrop=["sport-gloves-amphibious-ft","ak-47-vulcan-ft","shadow-daggers-urban-masked-ft","deagle-mulberry-mw","driver-gloves-wave-chaser-ft","m9-bayonet-doppler-phase-3-fn","karambit-lore-ft","awp-neo-noir-2026"].includes(giveaway.id);
  const galleryImages:NonNullable<Giveaway["galleryImages"]>=giveaway.galleryImages?.length
    ? giveaway.galleryImages
    : [{src:giveaway.image,alt:giveaway.imageAlt}];
  const [galleryIndex,setGalleryIndex]=useState(0);
  const [previewOpen,setPreviewOpen]=useState(false);

  useEffect(()=>{
    setGalleryIndex(0);
    setPreviewOpen(false);
  },[giveaway.id]);

  useEffect(()=>{
    if(!previewOpen) return;
    const onKeyDown=(event:KeyboardEvent)=>{
      if(event.key==="Escape") setPreviewOpen(false);
    };
    window.addEventListener("keydown",onKeyDown);
    const previousOverflow=document.body.style.overflow;
    document.body.style.overflow="hidden";
    return ()=>{
      window.removeEventListener("keydown",onKeyDown);
      document.body.style.overflow=previousOverflow;
    };
  },[previewOpen]);

  const hasGallery=galleryImages.length>1;
  const activeGalleryImage=galleryImages[galleryIndex] ?? galleryImages[0];
  const galleryName=giveaway.title;
  const galleryCondition=giveaway.condition;
  const galleryPrice=formatGiveawayPrice(giveaway.price);

  const changeGallery=(direction:number)=>{
    setGalleryIndex(current=>(current+direction+galleryImages.length)%galleryImages.length);
  };

  return (
    <article className={`giveaway-card giveaway-${giveaway.provider} giveaway-${giveaway.id}`}>
      <div className={`knife-stage${isWildfire?" wildfire-stage":""}${isTiger?" tiger-stage":""}${isLotus?" lotus-stage":""}${isEmerald?" emerald-stage":""}${isKukriSlaughter?" kukri-slaughter-stage":""}${isNewCsgoDrop?" new-csgo-stage":""}${isKitGiveaway?" kit-stage rare-stage":""}`}>
        <div className="knife-ambient-glow" />
        <div className="knife-shine" />
        <div className="knife-sparkle sparkle-1" />
        <div className="knife-sparkle sparkle-2" />
        <div className="knife-sparkle sparkle-3" />
        {hasGallery && (
          <button
            type="button"
            className="stage-arrow stage-arrow-left"
            onClick={()=>changeGallery(-1)}
            aria-label={pick("Imagem anterior","Previous image")}
          >
            ‹
          </button>
        )}
        <img
          className={`giveaway-prize-image giveaway-preview-trigger${isKitGiveaway?` kit-gallery-image kit-gallery-image-${galleryIndex}`:""}${isWildfire && galleryIndex===0?" wildfire-arms-image stage-image-static":""}${isWildfire && galleryIndex>0?" stage-image-floating":""}${isTiger && galleryIndex===0?" tiger-single-image stage-image-floating":""}${isTiger && galleryIndex>0?" tiger-arms-image stage-image-static":""}${isUrsus && galleryIndex===0?" ursus-single-image stage-image-floating":""}${isUrsus && galleryIndex>0?" ursus-arms-image":""}${isLotus && galleryIndex===0?" lotus-single-image stage-image-floating":""}${isLotus && galleryIndex>0?" lotus-arms-image stage-image-static":""}${isEmerald && galleryIndex===0?" hydra-single-image stage-image-floating":""}${isEmerald && galleryIndex>0?" hydra-arms-image stage-image-static":""}${isKukriSlaughter && galleryIndex===0?" kukri-single-image stage-image-floating":""}${isKukriSlaughter && galleryIndex>0?" kukri-arms-image stage-image-static":""}${isNewCsgoDrop && galleryIndex===0?" new-csgo-single stage-image-floating":""}${isNewCsgoDrop && galleryIndex>0?" new-csgo-arms stage-image-static":""}${isKitGiveaway && galleryIndex===0?" stage-image-static":""}${isKitGiveaway && galleryIndex>0?" stage-image-floating":""}`}
          src={asset(activeGalleryImage.src)}
          alt={activeGalleryImage.alt}
          role="button"
          tabIndex={0}
          aria-label={pick("Abrir imagem em tamanho maior","Open larger image")}
          onClick={()=>setPreviewOpen(true)}
          onKeyDown={(event)=>{
            if(event.key==="Enter" || event.key===" "){
              event.preventDefault();
              setPreviewOpen(true);
            }
          }}
        />
        {hasGallery && (
          <button
            type="button"
            className="stage-arrow stage-arrow-right"
            onClick={()=>changeGallery(1)}
            aria-label={pick("Imagem seguinte","Next image")}
          >
            ›
          </button>
        )}
        {hasGallery && (
          <div className="stage-dots" aria-hidden="true">
            {galleryImages.map((_,index)=>(
              <span key={index} className={index===galleryIndex?"active":""} />
            ))}
          </div>
        )}
        <img
          className={`giveaway-stage-provider-logo ${giveaway.provider}`}
          src={asset(giveaway.providerLogo)}
          alt={giveaway.providerName}
        />
      </div>
      <div className="giveaway-info">
        <div className="giveaway-head">
          <div>
            <h3>{galleryName}</h3>
            {galleryCondition && <p>{galleryCondition}</p>}
            {galleryPrice && <strong className="price">{galleryPrice}</strong>}
          </div>
          <div className="giveaway-provider-status">
            <span className="active-pill">{pick("ATIVO","ACTIVE")}</span>
          </div>
        </div>
        <div className="divider"/>
        {giveaway.minDeposit && (
          <strong className="minimum">{pick("Depósito mínimo","Minimum deposit")}: {giveaway.minDeposit}</strong>
        )}
        {(giveaway.startDate || giveaway.drawDate) && (
          <div className="giveaway-dates">
            {giveaway.startDate && <span><b>{pick("INICIADO","STARTED")}</b> {giveaway.startDate}</span>}
            {giveaway.drawDate && <GiveawayCountdown giveaway={giveaway}/>}
          </div>
        )}
        {(giveaway.notePt || giveaway.noteEn) && <p className="giveaway-copy">{pick(giveaway.notePt ?? "",giveaway.noteEn ?? "")}</p>}
        {(giveaway.partnerNotePt || giveaway.partnerNoteEn) && <p className="giveaway-partner-note">{pick(giveaway.partnerNotePt ?? "",giveaway.partnerNoteEn ?? "")}</p>}
        <div className="giveaway-action-zone">
          {(giveaway.warningPt || giveaway.warningEn) && <p className="giveaway-warning">{pick(giveaway.warningPt ?? "",giveaway.warningEn ?? "")}</p>}
          <div className={`giveaway-actions ${giveaway.requiresProof?"":"single-action"}`}>
            <a className="participate" href={giveaway.url} target="_blank" rel="noopener noreferrer sponsored">{pick("PARTICIPAR","ENTER")}</a>
            {giveaway.requiresProof && <>
              <a className="discord-btn" href={socials.discord} target="_blank" rel="noopener noreferrer"><BrandGlyph network="discord" /> {pick("ENVIAR POR DISCORD","SEND ON DISCORD")}</a>
              <a className="instagram-btn" href={socials.instagram} target="_blank" rel="noopener noreferrer"><BrandGlyph network="instagram" /> {pick("ENVIAR POR INSTAGRAM","SEND ON INSTAGRAM")}</a>
            </>}
          </div>
        </div>
      </div>
      {previewOpen && (
        <div
          className="giveaway-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={pick("Pré-visualização da skin","Skin preview")}
          onMouseDown={(event)=>{
            if(event.currentTarget===event.target) setPreviewOpen(false);
          }}
        >
          <div className={`giveaway-lightbox-panel ${isKitGiveaway||isTiger?"rare":isLotus?"lotus":"wildfire"}`}>
            <button
              type="button"
              className="giveaway-lightbox-close"
              onClick={()=>setPreviewOpen(false)}
              aria-label={pick("Fechar","Close")}
            >
              ×
            </button>
            <img
              className={`giveaway-lightbox-image${isKitGiveaway && galleryIndex===0?" kit-combo-lightbox-image":""}${giveaway.id==="awp-wildfire" && galleryIndex===0?" wildfire-arms-lightbox-image":""}${giveaway.id==="survival-tiger-tooth" && galleryIndex>0?" tiger-arms-lightbox-image":""}${giveaway.id==="m4a1s-black-lotus" && galleryIndex>0?" lotus-arms-lightbox-image":""}${(giveaway.id==="awp-neo-noir-2026" || giveaway.id==="ak-47-vulcan-ft") && galleryIndex>0?" neo-noir-arms-lightbox-image":""}`}
              src={asset(activeGalleryImage.src)}
              alt={activeGalleryImage.alt}
            />
          </div>
        </div>
      )}
    </article>
  );
}

function sortActiveGiveawaysByValue(a:Giveaway,b:Giveaway){
  const amount=(giveaway:Giveaway)=>Number(giveaway.price.replace(/[^\d.]/g,""))||0;
  return amount(b)-amount(a);
}

function activeGiveawaysAt(now:number){
  return giveaways
    .filter(giveaway=>giveaway.enabled!==false && !isGiveawayDrawReached(giveaway,now))
    .sort(sortActiveGiveawaysByValue);
}

function campaignTotal(items:Giveaway[],lang:string){
  const amounts=new Map<string,number>();
  for(const item of items){
    const price=formatGiveawayPrice(item.price);
    const match=/^([$€])(\d+)$/.exec(price);
    if(!match) return "";
    amounts.set(match[1],(amounts.get(match[1]) ?? 0)+Number(match[2]));
  }
  return Array.from(amounts,([symbol,value])=>
    symbol+String(value).replace(/\B(?=(\d{3})+(?!\d))/g,lang==="pt"?".":",")
  ).join(" + ");
}

function NewYearBanner(){
  const {lang,pick}=useLanguage();
  const now=useNowTick();
  const active=activeGiveawaysAt(now);
  const count=active.length;
  if(!count) return null;
  const total=campaignTotal(active,lang);
  return (
    <section className="ny27" aria-labelledby="ny27-title">
      <img className="ny27-art" src={asset("new-year-2027.webp")} width="2172" height="724" alt="" />
      <div className="ny27-copy">
        <h2 id="ny27-title">{pick("NOVO ANO.","NEW YEAR.")}<br/><span>{pick("NOVAS SKINS.","NEW SKINS.")}</span></h2>
        <div className="ny27-stats">
          {total && <strong className={total.length>7?"ny27-long":undefined}>{total}</strong>}
          <span>{total && pick("EM ","IN ")}<span className="ny27-count">{count}</span> {count===1 ? pick("GIVEAWAY ATIVO","ACTIVE GIVEAWAY") : pick("GIVEAWAYS ATIVOS","ACTIVE GIVEAWAYS")}</span>
        </div>
        <a href="./giveaways#ativos">{pick("VER GIVEAWAYS","VIEW GIVEAWAYS")} <span aria-hidden="true">→</span></a>
        <small>18+ · {pick("Consulta as condições de participação","Check participation requirements")}</small>
      </div>
    </section>
  );
}

function HomeGiveawayRotator(){
  const { pick } = useLanguage();
  const now=useNowTick();
  const activeGiveaways=activeGiveawaysAt(now);
  const [activeIndex,setActiveIndex]=useState(0);

  useEffect(()=>{
    setActiveIndex(0);
  },[activeGiveaways.length]);

  useEffect(()=>{
    if(activeGiveaways.length<2) return;
    const timer=window.setInterval(()=>{
      setActiveIndex(current=>(current+1)%activeGiveaways.length);
    },5000);
    return ()=>window.clearInterval(timer);
  },[activeGiveaways.length]);

  const activeGiveaway=activeGiveaways[activeIndex] ?? activeGiveaways[0];
  if(!activeGiveaway) return null;

  return (
    <div className="home-giveaway-rotator">
      <div key={activeGiveaway.id} className="home-giveaway-slide">
        <GiveawayCard giveaway={activeGiveaway}/>
      </div>
      {activeGiveaways.length>1 && (
        <div className="giveaway-rotator-dots" aria-label={pick("Selecionar giveaway","Select giveaway")}>
          {activeGiveaways.map((giveaway,index)=>(
            <button
              key={giveaway.id}
              type="button"
              className={index===activeIndex?"active":""}
              onClick={()=>setActiveIndex(index)}
              aria-label={`${pick("Mostrar giveaway","Show giveaway")} ${giveaway.title}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

const ACTIVE_GIVEAWAY_POPUP_INDEX_KEY = "chyna-active-giveaway-popup-index";


function ActiveGiveawayPopup(){
  const { pick } = useLanguage();
  const [giveaway,setGiveaway]=useState<Giveaway|null>(null);
  const [copied,setCopied]=useState(false);
  const now=useNowTick();
  // Keep the launch decision across React StrictMode's effect cleanup/replay.
  const launchRef=useRef<{show:boolean;giveawayId:string|null}|null>(null);

  useEffect(()=>{
    if(launchRef.current===null){
      const active=giveaways.filter(item=>item.enabled!==false && !isGiveawayDrawReached(item,Date.now()));
      const navEntry=window.performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      const isRefresh=navEntry?.type==="reload";
      let isInternalNavigation=false;
      try{
        isInternalNavigation=Boolean(document.referrer && new URL(document.referrer).origin===window.location.origin);
      }catch{
        // A missing or malformed referrer does not prevent a first-visit popup.
      }
      // New visit or explicit refresh: show; links between site pages: stay silent.
      const shouldShow=active.length>0 && (isRefresh || !isInternalNavigation);
      let giveawayId:string|null=null;
      if(shouldShow){
        let nextIndex=0;
        try{
          const stored=window.localStorage.getItem(ACTIVE_GIVEAWAY_POPUP_INDEX_KEY);
          const previous=stored===null?-1:Number(stored);
          nextIndex=Number.isFinite(previous)?(previous+1)%active.length:0;
          window.localStorage.setItem(ACTIVE_GIVEAWAY_POPUP_INDEX_KEY,String(nextIndex));
        }catch{
          nextIndex=0;
        }
        giveawayId=(active[nextIndex] ?? active[0]).id;
      }
      launchRef.current={show:shouldShow,giveawayId};
    }
    if(!launchRef.current.show || !launchRef.current.giveawayId) return;
    const giveawayId=launchRef.current.giveawayId;
    const timer=window.setTimeout(()=>{
      const current=giveaways.find(item=>item.id===giveawayId);
      if(current && current.enabled!==false && !isGiveawayDrawReached(current,Date.now())) setGiveaway(current);
    },450);
    return ()=>window.clearTimeout(timer);
  },[]);

  useEffect(()=>{
    if(giveaway && (giveaway.enabled===false || isGiveawayDrawReached(giveaway,now))) setGiveaway(null);
  },[giveaway,now]);

  useEffect(()=>{
    if(!giveaway) return;
    const onKeyDown=(event:KeyboardEvent)=>{
      if(event.key==="Escape") setGiveaway(null);
    };
    window.addEventListener("keydown",onKeyDown);
    return ()=>window.removeEventListener("keydown",onKeyDown);
  },[giveaway]);

  async function copyGiveawayCode(){
    try{
      await navigator.clipboard.writeText("GODCHYNA");
      setCopied(true);
      window.setTimeout(()=>setCopied(false),1500);
    }catch(error){
      console.warn("Unable to copy giveaway code",error);
    }
  }

  if(!giveaway) return null;

  const isComboPopup=giveaway.id==="bayonet-lore-gloves-omega";

  const popupImage =
    giveaway.id==="hydra-gloves-emerald"
      ? "gloves hydra emerald.png"
      : giveaway.id==="awp-wildfire"
        ? "wildfire.png"
        : giveaway.id==="survival-tiger-tooth"
          ? "Survival Tiger.png"
          : giveaway.id==="m4a1s-black-lotus"
          ? "M4a1 black lotus.png"
          : giveaway.id==="bayonet-lore-gloves-omega"
            ? "omega lore pop up.png"
            : giveaway.galleryImages?.[0]?.src ?? giveaway.image;

  if(isComboPopup){
    return (
      <div
        className="active-giveaway-popup-backdrop"
        role="dialog"
        aria-modal="true"
        aria-label={pick("Giveaway ativo","Active giveaway")}
        onMouseDown={(event)=>{
          if(event.currentTarget===event.target) setGiveaway(null);
        }}
      >
        <article className="combo-image-popup">
          <img
            className="combo-image-popup-art"
            src={asset("Pop up combo.png")}
            alt={pick("Giveaway Bayonet ★ Lore e Sport Gloves ★ Omega","Bayonet ★ Lore and Sport Gloves ★ Omega giveaway")}
          />
          <span className="combo-popup-eye-glow" aria-hidden="true" />
          {giveaway.drawDate && (
            <div className="combo-popup-countdown">
              <GiveawayCountdown giveaway={giveaway}/>
            </div>
          )}

          <button
            type="button"
            className="combo-popup-hotspot combo-popup-close"
            onClick={()=>setGiveaway(null)}
            aria-label={pick("Fechar","Close")}
            title={pick("Fechar","Close")}
          />

          <button
            type="button"
            className={`combo-popup-hotspot combo-popup-copy${copied?" copied":""}`}
            onClick={copyGiveawayCode}
            aria-label={copied?pick("Código copiado","Code copied"):pick("Copiar código GODCHYNA","Copy GODCHYNA code")}
            title={copied?pick("Copiado!","Copied!"):pick("Copiar código","Copy code")}
          />

          <a
            className="combo-popup-hotspot combo-popup-enter"
            href={giveaway.url}
            target="_blank"
            rel="noopener noreferrer sponsored"
            aria-label={pick("Participar no giveaway","Enter giveaway")}
            title={pick("Participar","Enter")}
          />

          <a
            className="combo-popup-hotspot combo-popup-more"
            href="./giveaways"
            aria-label={pick("Ver outros giveaways","See other giveaways")}
            title={pick("Ver outros giveaways","See other giveaways")}
          />
        </article>
      </div>
    );
  }

  return (
    <div
      className="active-giveaway-popup-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={pick("Giveaway ativo","Active giveaway")}
      onMouseDown={(event)=>{
        if(event.currentTarget===event.target) setGiveaway(null);
      }}
    >
      <article className={`active-giveaway-popup popup-${giveaway.provider} popup-${giveaway.id}`}>
        <button
          type="button"
          className="active-giveaway-popup-close"
          onClick={()=>setGiveaway(null)}
          aria-label={pick("Fechar","Close")}
        >
          ×
        </button>

        <div className="active-giveaway-popup-visual">
          <img className="active-giveaway-popup-provider" src={asset(giveaway.providerLogo)} alt={giveaway.providerName}/>
          <img className="active-giveaway-popup-prize" src={asset(popupImage)} alt={giveaway.imageAlt}/>
        </div>

        <div className="active-giveaway-popup-copy">
          <span className="active-giveaway-popup-kicker">{pick("GIVEAWAY ATIVO","ACTIVE GIVEAWAY")}</span>
          <h2>{giveaway.title}</h2>
          {giveaway.condition && <p className="active-giveaway-popup-condition">{giveaway.condition}</p>}
          <strong className="active-giveaway-popup-price">{formatGiveawayPrice(giveaway.price)}</strong>

          {(giveaway.startDate || giveaway.drawDate) && (
            <div className="active-giveaway-popup-dates">
              {giveaway.startDate && <span>{pick("Iniciado","Started")}: <b>{giveaway.startDate}</b></span>}
              {giveaway.drawDate && <GiveawayCountdown giveaway={giveaway}/>} 
            </div>
          )}

          <div className="active-giveaway-popup-code">
            <div className="active-giveaway-popup-code-text">
              <span>{pick("UTILIZA O CÓDIGO","USE CODE")}</span>
              <b>GODCHYNA</b>
            </div>
            <button
              type="button"
              className={`active-giveaway-popup-copy-btn${copied?" copied":""}`}
              onClick={copyGiveawayCode}
              aria-label={pick("Copiar código","Copy code")}
              title={pick("Copiar código","Copy code")}
            >
              {copied?<Check/>:<Copy/>}
            </button>
          </div>

          {giveaway.minDeposit && (
            <p className="active-giveaway-popup-deposit">
              {pick("Faz um depósito mínimo de ","Make a minimum deposit of ")}
              <strong>{giveaway.minDeposit}</strong>
              {pick(" e participa no giveaway."," and enter the giveaway.")}
            </p>
          )}

          {(giveaway.warningPt || giveaway.warningEn) && (
            <p className="active-giveaway-popup-warning">
              {pick(giveaway.warningPt ?? "",giveaway.warningEn ?? "")}
            </p>
          )}

          <div className="active-giveaway-popup-actions">
            <a
              className="active-giveaway-popup-cta"
              href={giveaway.url}
              target="_blank"
              rel="noopener noreferrer sponsored"
            >
              {pick("PARTICIPAR","ENTER")}
            </a>
            <a className="active-giveaway-popup-more" href="./giveaways">
              {pick("VER OUTROS GIVEAWAYS","SEE OTHER GIVEAWAYS")}
            </a>
          </div>
        </div>
      </article>
    </div>
  );
}

function Footer() {
  const { pick } = useLanguage();
  return (
    <footer>
      <div className="footer-main">
        <Brand/>
        <div className="footer-center"><span>SKINS</span><i>•</i><span>GIVEAWAYS</span><i>•</i><span>{pick("COMUNIDADE","COMMUNITY")}</span></div>
        <SocialIcons/>
      </div>
      <div className="legal">
        <p>{pick("18+ | Joga com responsabilidade.","18+ | Play responsibly.")}</p>
      </div>
    </footer>
  );
}

function ProfileButton({kind,label,url}:{kind:"faceit"|"steam"|"x";label:string;url:string}){
  const iconUrl=kind==="faceit"
    ? "https://cdn.simpleicons.org/faceit/FF5500"
    : kind==="steam"
      ? "https://cdn.simpleicons.org/steam/FFFFFF"
      : "https://cdn.simpleicons.org/x/FFFFFF";
  return (
    <a className={`about-profile-btn ${kind}`} href={url} target="_blank" rel="noopener noreferrer">
      <img src={iconUrl} alt="" aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
}

function FaceitProfileButton(){
  const { pick } = useLanguage();
  const [stats,setStats]=useState<FaceitSnapshot>({level:10});

  useEffect(()=>{
    let cancelled=false;
    async function refresh(){
      try{
        const response=await fetch(`${asset("faceit.json")}?v=${Date.now()}`,{cache:"no-store"});
        if(!response.ok) throw new Error(`FACEIT snapshot request failed: ${response.status}`);
        const payload=(await response.json()) as FaceitSnapshot;
        if(!cancelled) setStats(payload);
      }catch(error){
        console.warn("Unable to refresh FACEIT profile snapshot",error);
      }
    }
    refresh();
    const timer=window.setInterval(refresh,60000);
    return ()=>{
      cancelled=true;
      window.clearInterval(timer);
    };
  },[]);

  return (
    <a className="about-profile-btn faceit faceit-profile-btn" href={profileLinks.faceit} target="_blank" rel="noopener noreferrer" aria-label={`FACEIT ${pick("nível","level")} ${stats.level ?? 10}, ${stats.elo ?? "—"} ELO`}>
      <span className="faceit-profile-main">
        <img src="https://cdn.simpleicons.org/faceit/FF5500" alt="" aria-hidden="true" />
        <span>FACEIT</span>
      </span>
      <span className="faceit-live-stats" aria-live="polite">
        <b className="faceit-level-badge">{stats.level ?? 10}</b>
        <span className="faceit-elo">{typeof stats.elo==="number"?stats.elo.toLocaleString("en-US"):"—"}<small>ELO</small></span>
      </span>
    </a>
  );
}

function AboutPage(){
  const { pick } = useLanguage();
  return (
    <>
      <Header/>
      <main className="about-page">
        <section className="about-hero">
          <img src={asset("foto sobre.png?v=1")} alt="Gonçalo Chyna Galveia" />
        </section>

        <section className="about-content">
          <div className="about-story">
            <span className="about-kicker">{pick("A HISTÓRIA","THE STORY")}</span>
            <h1>{pick("DO 1.6 ÀS STREAMS","FROM 1.6 TO STREAMING")}</h1>
            <p>{pick("A minha história no Counter-Strike começou em 2009, ainda no CS 1.6. Desde aí passei pelo CS:GO e, mais recentemente, pelo CS2, mantendo sempre o lado competitivo como uma parte importante da minha vida.","My Counter-Strike journey started in 2009 with CS 1.6. From there I moved through CS:GO and, more recently, CS2, always keeping competitive play as an important part of my life.")}</p>
            <p>{pick("Ao longo dos anos passei por várias equipas em Portugal e na Suíça e acabei também por criar os ","Over the years I played for several teams in Portugal and Switzerland and also created ")}<a href={profileLinks.shanghaiMasters} target="_blank" rel="noopener noreferrer">ShanghaiMasters</a>{pick(", um projeto que nasceu da mesma vontade de competir e evoluir dentro do jogo.",", a project born from the same drive to compete and keep improving in the game.")}</p>
            <p>{pick("Durante muito tempo tentei transformar o Counter-Strike numa carreira. As diferentes fases da vida acabaram por levar-me por outros caminhos, mas nunca deixei realmente o jogo para trás.","For a long time I tried to turn Counter-Strike into a career. Different stages of life eventually took me in other directions, but I never really left the game behind.")}</p>
            <p>{pick("Hoje estou mais focado nas ","Today I am more focused on ")}<strong>{pick("streams","streaming")}</strong>{pick(", em continuar a jogar CS a um bom nível e, desde 2024, também no ",", keeping a strong level in CS and, since 2024, also working in the ")}<strong>{pick("mercado de skins","skins market")}</strong>{pick(", área onde tenho vindo a ganhar cada vez mais experiência.",", where I have been building more and more experience.")}</p>
            <p className="about-closing">{pick("No fim, muita coisa mudou desde 2009 — mas a paixão pelo Counter-Strike continua exatamente a mesma.","A lot has changed since 2009 — but the passion for Counter-Strike is exactly the same.")}</p>
          </div>

          <aside className="about-side">
            <div className="about-profiles">
              <span className="about-kicker">{pick("PERFIS","PROFILES")}</span>
              <div className="about-profile-grid">
                <FaceitProfileButton/>
                <ProfileButton kind="steam" label="STEAM" url={profileLinks.steam}/>
                <ProfileButton kind="x" label="GODCHYNA" url={profileLinks.x}/>
                <ProfileButton kind="x" label="SHANGHAIMASTERS" url={profileLinks.shanghaiMasters}/>
              </div>
            </div>
          </aside>
        </section>
      </main>
      <Footer/>
    </>
  );
}

const GIVEAWAY_ANNOUNCEMENT_SESSION_KEY = "godchyna-topskin-ursus-2026-10-06-live-draw-seen";

function GiveawayAnnouncementPopup(){
  const { pick } = useLanguage();
  const [open, setOpen] = useState(() => {
    if(typeof window === "undefined") return false;

    try{
      if(window.sessionStorage.getItem(GIVEAWAY_ANNOUNCEMENT_SESSION_KEY) === "1") {
        return false;
      }

      window.sessionStorage.setItem(GIVEAWAY_ANNOUNCEMENT_SESSION_KEY, "1");
      return true;
    }catch{
      return true;
    }
  });

  if(!open) return null;

  return (
    <div
      className="giveaway-announcement-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="giveaway-announcement-title"
      onClick={()=>setOpen(false)}
    >
      <section
        className="giveaway-announcement-card"
        onClick={(event)=>event.stopPropagation()}
      >
        <button
          type="button"
          className="giveaway-announcement-close"
          onClick={()=>setOpen(false)}
          aria-label={pick("Fechar anúncio","Close announcement")}
        >
          <X />
        </button>

        <div className="giveaway-announcement-sponsor">
          <span>{pick("GIVEAWAY PATROCINADO PELA","GIVEAWAY SPONSORED BY")}</span>
          <strong>TOPSKIN</strong>
        </div>

        <div className="giveaway-announcement-knife">
          <img src={asset("ursus-marble-fade.png")} alt="Ursus Knife ★ Marble Fade" />
        </div>

        <span className="giveaway-announcement-date">
          {pick("HOJE · 06/10/2026","TODAY · 06/10/2026")}
        </span>

        <h2 id="giveaway-announcement-title">
          URSUS KNIFE <em>★ MARBLE FADE FN</em>
        </h2>

        <p>
          {pick(
            "Giveaway a ser sorteado! Aparece na live 🔥",
            "Giveaway being drawn today! Join the live stream 🔥",
          )}
        </p>
        <strong className="giveaway-announcement-callout">
          {pick("NÃO PERCAS O SORTEIO!","DON’T MISS THE DRAW!")}
        </strong>

        <a
          className="giveaway-announcement-cta"
          href={socials.twitch}
          target="_blank"
          rel="noopener noreferrer"
        >
          <BrandGlyph network="twitch" />
          {pick("VER LIVE NA TWITCH","WATCH ON TWITCH")}
        </a>
      </section>
    </div>
  );
}

function Home(){
  const { lang, pick } = useLanguage();
  return (
    <>
      <Header/>
      <NewYearSides/>
      <main id="inicio">
        <NewYearBanner/>
        <section
          className="hero"
          style={{
            backgroundImage: `linear-gradient(90deg,rgba(4,11,13,.98) 0%,rgba(4,12,14,.92) 31%,rgba(4,12,14,.62) 49%,rgba(3,8,10,.20) 72%,rgba(3,8,10,.44) 100%), url("${asset("hero-green-bg.png?v=3")}")`,
          }}
        >
          <div className="hero-glow"/>
          <div className="hero-copy">
            <p className="eyebrow">{pick("BEM-VINDO AO MUNDO DO","WELCOME TO THE WORLD OF")}</p>
            <h1>CHYNA</h1>
            <div className="hero-tags"><span>SKINS</span><i>•</i><span>GIVEAWAYS</span><i>•</i><span>{pick("COMUNIDADE","COMMUNITY")}</span></div>
            <p className="hero-text">{lang==="pt"?<>Acompanha as streams, participa nos giveaways,<br className="desktop-break"/> usa os meus códigos e faz parte desta comunidade!</>:<>Follow the streams, enter the giveaways,<br className="desktop-break"/> use my codes and become part of the community!</>}</p>
            <div className="hero-cta-row">
              <a
                className="hero-social-btn twitch-btn"
                href={socials.twitch}
                target="_blank"
                rel="noopener noreferrer"
              >
                <BrandGlyph network="twitch" />
                TWITCH
              </a>
              <a
                className="hero-social-btn tiktok-btn"
                href={socials.tiktok}
                target="_blank"
                rel="noopener noreferrer"
              >
                <BrandGlyph network="tiktok" />
                TIKTOK
              </a>
            </div>
            <StreamStatus />
          </div>
        </section>

        <section className="section skins-section">
          <div className="skins-copy">
            <h2>SKINS <span>CS2</span></h2>
            <h3>{pick("COMPRA, VENDA E TROCAS","BUYING, SELLING & TRADING")}</h3>
            <p>{pick("Compro inventários, vendo skins, faço upgrades e trocas.","I buy inventories, sell skins, do upgrades and trades.")}<br/>{pick("Se tiveres interesse, fala comigo por Discord ou Instagram.","If you are interested, contact me on Discord or Instagram.")}</p>
          </div>
          <div className="services-wrap">
            <div className="services-grid">
              <ServiceCard icon={ShoppingCart}>{pick("COMPRO INVENTÁRIOS","I BUY INVENTORIES")}</ServiceCard>
              <ServiceCard icon={Tag}>{pick("VENDO SKINS","I SELL SKINS")}</ServiceCard>
              <ServiceCard icon={TrendingUp}>{pick("FAÇO UPGRADES","I DO UPGRADES")}</ServiceCard>
              <ServiceCard icon={ArrowLeftRight}>{pick("FAÇO TROCAS","I DO TRADES")}</ServiceCard>
            </div>
            <div id="contacto" className="contact-row">
              <a className="discord-btn big" href={socials.discord} target="_blank" rel="noopener noreferrer"><BrandGlyph network="discord" /> {pick("FALAR NO DISCORD","CONTACT ON DISCORD")}</a>
              <a className="instagram-btn big" href={socials.instagram} target="_blank" rel="noopener noreferrer"><BrandGlyph network="instagram" /> {pick("FALAR NO INSTAGRAM","CONTACT ON INSTAGRAM")}</a>
            </div>
          </div>
        </section>

        <ReputationSection />

        <section id="parcerias" className="section">
          <header className="section-title"><h2>{pick("PARCERIAS","PARTNERS")}</h2><p>{pick("Usa os meus códigos e apoia o canal!","Use my codes and support the channel!")}</p></header>
          <div className="partners-grid">{partners.map(p=><PartnerCard key={p.name} partner={p}/>)}</div>
        </section>

        <section id="giveaway" className="section">
          <header className="section-title"><h2>{pick("GIVEAWAYS EM CURSO","ACTIVE GIVEAWAYS")}</h2><p>{pick("Participa e tem a oportunidade de ganhar!","Enter for a chance to win!")}</p></header>
          <HomeGiveawayRotator/>
        </section>
      </main>
      <Footer/>
    </>
  );
}

function PartnersPage(){
  const { pick } = useLanguage();
  return <><Header/><main className="subpage partners-page"><header className="section-title"><h1>{pick("PARCERIAS","PARTNERS")}</h1><p>{pick("Usa os meus códigos e apoia o canal!","Use my codes and support the channel!")}</p></header><div className="partners-grid">{partners.map(p=><PartnerCard key={p.name} partner={p}/>)}</div></main><Footer/></>;
}

function DeliveredGiveaways({now}:{now:number}){
  const { pick } = useLanguage();
  const [playingClip,setPlayingClip]=useState<string|null>(null);
  const clipDialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{if(playingClip && !clipDialog.current?.open) clipDialog.current?.showModal();},[playingClip]);
  const clipId="AggressiveAthleticCobblerDancingBanana-6fbd-lIcvCYjzRU6";
  const clipSrc="https://clips.twitch.tv/embed?clip="+clipId+"&parent=godchyna.com&parent=www.godchyna.com&autoplay=false";
  const autoDelivered=giveaways
    .filter(giveaway=>giveaway.enabled!==false && isGiveawayDrawReached(giveaway,now))
    .sort((a,b)=>(getGiveawayDrawTimestamp(a) ?? 0)-(getGiveawayDrawTimestamp(b) ?? 0));

  // One set of delivered skins, reused twice for a gapless infinite marquee.
  const deliveredCards = (
    <>
        <article className="delivered-giveaway-card">
          <div className="delivered-clip-wrap">
            <div className="delivered-clip-frame">
              <iframe
                src={clipSrc}
                title={pick("Clip do giveaway mensal entregue","Delivered monthly giveaway clip")}
                allowFullScreen
                loading="lazy"
                scrolling="no"
              />
            </div>
          </div>
          <div className="delivered-prize-panel">
            <img className="delivered-prize-provider-logo" src={asset("topskin-logo.png?v=3")} alt="TOPSKIN" />
            <div className="delivered-prize-badge">{pick("ENTREGUE","DELIVERED")}</div>
            <div className="delivered-prize-delivered-date">06/10/2026</div>
            <div className="delivered-prize-visual">
              <div className="delivered-prize-glow" />
              <img src={asset("ursus-marble-fade.png")} alt="Ursus Knife ★ Marble Fade Factory New" />
            </div>
            <div className="delivered-prize-copy">
              <h3>Ursus Knife ★ Marble Fade FN</h3>
              <p>Factory New</p>
              <strong>$150</strong>
            </div>
            <div className="delivered-winner">
              <span>{pick("VENCEDOR","WINNER")}</span>
              <b>Bush</b>
            </div>
          </div>
        </article>

        {autoDelivered.map(giveaway=>{
          const isLoadout=giveaway.id==="christmas-loadout-2026";
          const isEmeraldDelivered=giveaway.id==="hydra-gloves-emerald";
          const isComboDelivered=giveaway.id==="bayonet-lore-gloves-omega";
          const isLotusDelivered=giveaway.id==="m4a1s-black-lotus";
          const isTigerDelivered=giveaway.id==="survival-tiger-tooth";
          const deliveredWinner=isComboDelivered ? "Bush" : isEmeraldDelivered ? "Roman" : giveaway.winnerName;
          const deliveredImage=isTigerDelivered ? "Survival Tiger.png" : isEmeraldDelivered
            ? "gloves hydra emerald.png"
            : isLotusDelivered
              ? "M4a1 black lotus.png"
              : isComboDelivered
                ? "combo.png"
                : giveaway.galleryImages?.[1]?.src ?? giveaway.image;
          return (
            <article className="delivered-giveaway-card" key={"auto-delivered-"+giveaway.id}>
              <div className="delivered-clip-wrap">
                {isComboDelivered || isLoadout ? (
                  <div className="delivered-clip-frame delivered-clip-pending" style={{backgroundImage:`linear-gradient(#0005,#0005), url("${asset(isComboDelivered ? "Clips/clip-bayonet-omega.jpg" : "Clips/clip-loadout-branco.jpg")}")`,backgroundSize:"cover",backgroundPosition:"center"}}>
                    <button type="button" onClick={()=>setPlayingClip(isComboDelivered ? "Clips/clip-bayonet-omega.mp4" : "Clips/clip-loadout-branco.mp4")} style={{cursor:"pointer",padding:"12px 22px",border:"1px solid #eac45e",borderRadius:8,background:"#10251d",color:"#fff",fontWeight:800}}>▶ {pick("VER CLIP","WATCH CLIP")}</button>
                  </div>
                ) : deliveredWinner ? (
                  <div className={`delivered-history-preview${isLotusDelivered ? " delivered-history-lotus" : ""}`} aria-label={pick("Resumo do giveaway entregue","Delivered giveaway summary")}>
                    <div className="delivered-history-smoke" aria-hidden="true" />
                    <div className="delivered-history-art" aria-hidden="true">
                      <img src={asset(deliveredImage)} alt="" />
                    </div>
                    <span className="delivered-history-badge">
                      {isEmeraldDelivered ? pick("GIVEAWAY MENSAL","MONTHLY GIVEAWAY") : "GIVEAWAY"}
                    </span>
                    <div className="delivered-history-copy">
                      <em>{pick("OFERECIDO POR","OFFERED BY")} · <b>Chyna</b></em>
                      <strong><span>{pick("VENCEDOR","WINNER")}: </span><b>{deliveredWinner}</b></strong>
                      <span>{giveaway.title}{isLotusDelivered ? " · StatTrak™" : ""}</span>
                    </div>
                    <b className="delivered-history-value">{formatGiveawayPrice(giveaway.price)}</b>
                  </div>
                ) : (
                  <div className="delivered-clip-frame delivered-clip-pending">
                    <span>{pick("CLIP EM BREVE","CLIP COMING SOON")}</span>
                  </div>
                )}
              </div>
              <div className={"delivered-prize-panel delivered-"+giveaway.id}>
                <img className="delivered-prize-provider-logo" src={asset(giveaway.providerLogo)} alt={giveaway.providerName} />
                <div className="delivered-prize-badge">{pick("ENTREGUE","DELIVERED")}</div>
                {(giveaway.deliveredDate || giveaway.drawDate) && (
                  <div className="delivered-prize-delivered-date">
                    {formatDeliveredDate(giveaway.deliveredDate || giveaway.drawDate)}
                  </div>
                )}
                <div className="delivered-prize-visual">
                  <div className="delivered-prize-glow" />
                  {isLoadout ? (
                    <div className="delivered-loadout-grid" role="img" aria-label={giveaway.imageAlt}>
                      {giveaway.galleryImages?.map(skin=>(
                        <img key={skin.src} src={asset(skin.src)} alt="" loading="lazy" />
                      ))}
                    </div>
                  ) : <img src={asset(deliveredImage)} alt={giveaway.imageAlt} />}
                </div>
                <div className="delivered-prize-copy">
                  <h3>{isComboDelivered ? <>Sport Gloves ★ <span style={{color:"#f4bf2f"}}>Omega</span> &amp; Bayonet ★ <span style={{color:"#f4bf2f"}}>Lore</span></> : giveaway.title}</h3>
                  {giveaway.condition && <p>{giveaway.condition}</p>}
                  <strong>{formatGiveawayPrice(giveaway.price)}</strong>
                </div>
                {deliveredWinner ? (
                  <div className="delivered-winner">
                    <span>{pick("VENCEDOR","WINNER")}</span>
                    <b>{deliveredWinner}</b>
                  </div>
                ) : giveaway.drawDate ? (
                  <div className="delivered-winner delivered-date-row">
                    <span>{pick("ENCERRADO EM","ENDED ON")}</span>
                    <b>{giveaway.drawDate}</b>
                  </div>
                ) : null}
              </div>
            </article>
          );
        })}
    </>
  );

  return (
    <section id="entregues" className="delivered-giveaways" aria-labelledby="delivered-giveaways-title">
      <header className="delivered-giveaways-heading">
        <h2 id="delivered-giveaways-title">{pick("ENTREGUES","DELIVERED")}</h2>
      </header>
      <div className="delivered-giveaways-viewport">
        <div className="delivered-giveaways-track" style={{animationDuration:`${(autoDelivered.length+1)*3}s`}}>
          <div className="delivered-giveaways-grid">{deliveredCards}</div>
          <div className="delivered-giveaways-grid" aria-hidden="true" inert>{deliveredCards}</div>
        </div>
      </div>
      <dialog ref={clipDialog} onClose={()=>setPlayingClip(null)} style={{position:"fixed",inset:0,margin:"auto",width:"min(960px,94vw)",maxWidth:"94vw",maxHeight:"94vh",padding:12,background:"#07110e",color:"#fff",border:"1px solid #eac45e",borderRadius:12}}>
        <button type="button" onClick={()=>clipDialog.current?.close()} style={{display:"block",margin:"0 0 8px auto",cursor:"pointer",color:"#fff",background:"#24352e",border:0,borderRadius:6,padding:"8px 14px"}}>{pick("Fechar","Close")} ×</button>
        {playingClip && <video key={playingClip} src={asset(playingClip)} controls autoPlay playsInline style={{display:"block",width:"100%",maxHeight:"75vh"}} />}
      </dialog>
    </section>
  );
}

function GiveawaysPage(){
  const { pick } = useLanguage();
  const now=useNowTick();
  const activeGiveaways=activeGiveawaysAt(now);
  return (
    <>
      <Header/>
      <main className="subpage giveaways-page">
        <header className="section-title"><h1>GIVEAWAYS</h1></header>
        <div className="store-layout giveaways-layout">
          <aside className="store-sidebar" aria-label={pick("Categorias dos giveaways","Giveaway categories")}>
            <span className="store-sidebar-title">{pick("CATEGORIAS","CATEGORIES")}</span>
            <nav className="store-sidebar-nav">
              <a href="#ativos"><span className="store-sidebar-dot mbway" aria-hidden="true"/>{pick("ATIVOS","ACTIVE")}</a>
              <a href="#entregues"><span className="store-sidebar-dot skins" aria-hidden="true"/>{pick("ENTREGUES","DELIVERED")}</a>
            </nav>
          </aside>
          <div className="giveaways-content">
            <section id="ativos" className="giveaways-active-section" aria-labelledby="active-giveaways-title">
              <h2 id="active-giveaways-title" className="giveaways-subheading">{pick("ATIVOS","ACTIVE")}</h2>
              <div className="giveaways-page-list">
                {activeGiveaways.map(giveaway=><GiveawayCard key={giveaway.id} giveaway={giveaway}/>)}
              </div>
            </section>
            <DeliveredGiveaways now={now}/>
          </div>
        </div>
      </main>
      <Footer/>
    </>
  );
}

function DepositPage(){
  const { pick } = useLanguage();

  return (
    <>
      <Header/>
      <main className="store-page store-deposit-page">
        <section className="store-shell">
          <header className="store-hero">
            <h1>{pick("DEPOSITAR CHY","DEPOSIT CHY")}</h1>
            <p>
              {pick(
                "Adiciona CHY ao teu saldo para completares compras na loja.",
                "Add CHY to your balance to complete purchases in the shop.",
              )}
            </p>
          </header>

          <section className="store-deposit-card">
            <img src={asset("CHY coin.png")} alt="CHY"/>
            <div>
              <span>{pick("CONVERSÃO","CONVERSION")}</span>
              <strong>1 EUR = 1,20 CHY</strong>
              <p>{pick("O checkout de depósitos será ligado aqui.","The deposit checkout will be connected here.")}</p>
            </div>
            <a href={`${import.meta.env.BASE_URL}loja`}>{pick("VOLTAR À LOJA","BACK TO SHOP")}</a>
          </section>
        </section>
      </main>
      <Footer/>
    </>
  );
}

function StorePage(){
  const { pick } = useLanguage();
  const { user, loading: authLoading } = useAuthSession();
  const [storeAccess, setStoreAccess] = useState<"loading"|"admin"|"maintenance">("loading");
  const [storeWallet, setStoreWallet] = useState<{watch_points:number;chy_balance:number|string}>({
    watch_points: 0,
    chy_balance: 0,
  });
  const [storeWalletLoading, setStoreWalletLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) {
      setStoreWallet({ watch_points: 0, chy_balance: 0 });
      setStoreWalletLoading(false);
      return;
    }

    let cancelled = false;

    async function loadStoreWallet() {
      const { data, error } = await supabase
        .from("viewer_rewards")
        .select("watch_points,chy_balance")
        .eq("user_id", user!.id)
        .maybeSingle();

      if (cancelled) return;

      if (error) {
        console.warn("Unable to load store wallet", error);
        setStoreWalletLoading(false);
        return;
      }

      setStoreWallet({
        watch_points: Number(data?.watch_points ?? 0),
        chy_balance: data?.chy_balance ?? 0,
      });
      setStoreWalletLoading(false);
    }

    void loadStoreWallet();

    const channel = supabase
      .channel(`store-wallet-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "viewer_rewards",
          filter: `user_id=eq.${user.id}`,
        },
        payload => {
          const next = payload.new as {watch_points?:number;chy_balance?:number|string} | undefined;
          if (!next || typeof next !== "object") return;
          setStoreWallet(current => ({
            watch_points: Number(next.watch_points ?? current.watch_points ?? 0),
            chy_balance: next.chy_balance ?? current.chy_balance ?? 0,
          }));
          setStoreWalletLoading(false);
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      void supabase.removeChannel(channel);
    };
  }, [user?.id]);

  useEffect(() => {
    let cancelled = false;

    async function resolveStoreAccess() {
      if (authLoading) return;

      if (!user?.id) {
        if (!cancelled) setStoreAccess("maintenance");
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (cancelled) return;

      if (error) {
        console.warn("Unable to resolve store access", error);
        setStoreAccess("maintenance");
        return;
      }

      setStoreAccess(data?.role === "admin" ? "admin" : "maintenance");
    }

    void resolveStoreAccess();

    return () => {
      cancelled = true;
    };
  }, [authLoading, user?.id]);

  const storeWp = Number(storeWallet.watch_points ?? 0);
  const storeChy = Number(storeWallet.chy_balance ?? 0);
  const wpPerChy = 6000;
  const maxWpShare = 0.25;

  function formatStoreWp(value:number) {
    return Math.max(0, Math.ceil(value)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  function formatStoreChy(value:number) {
    if (Number.isInteger(value)) return String(value);
    return value.toFixed(2).replace(".", ",").replace(/0+$/, "").replace(/,$/, "");
  }

  function parseStoreWp(value:string) {
    return Number(value.replace(/\./g, ""));
  }

  type StoreAction = { mode:"redeem"|"deposit"|"locked"|"loading"; label:string };

  function getWpStoreAction(priceWp:number):StoreAction {
    if (storeWalletLoading) return { mode:"loading", label:pick("A CARREGAR…","LOADING…") };
    if (storeWp >= priceWp) return { mode:"redeem", label:pick("RESGATAR","REDEEM") };
    return {
      mode:"locked",
      label:`${pick("FALTAM","NEED")} ${formatStoreWp(priceWp - storeWp)} WP`,
    };
  }

  function getChyStoreAction(priceChy:number, fullWpPrice?:number):StoreAction {
    if (storeWalletLoading) return { mode:"loading", label:pick("A CARREGAR…","LOADING…") };

    if (storeChy >= priceChy || (fullWpPrice && storeWp >= fullWpPrice)) {
      return { mode:"redeem", label:pick("RESGATAR","REDEEM") };
    }

    const missingChy = Math.max(0, priceChy - storeChy);
    const wpNeeded = Math.ceil(missingChy * wpPerChy);
    const maxWpAllowed = Math.floor(priceChy * wpPerChy * maxWpShare);

    if (storeChy > 0 && wpNeeded > 0 && wpNeeded <= maxWpAllowed && storeWp >= wpNeeded) {
      return {
        mode:"redeem",
        label:`${pick("RESGATAR","REDEEM")} · ${formatStoreChy(storeChy)} CHY + ${formatStoreWp(wpNeeded)} WP`,
      };
    }

    return { mode:"deposit", label:pick("DEPOSITAR","DEPOSIT") };
  }

  function renderStoreAction(action:StoreAction) {
    if (action.mode === "deposit") {
      return (
        <a className="store-redeem-btn store-action-deposit" href={`${import.meta.env.BASE_URL}depositar`}>
          <ShoppingCart/>
          {action.label}
        </a>
      );
    }

    return (
      <button
        className={`store-redeem-btn store-action-${action.mode}`}
        type="button"
        disabled
      >
        <ShoppingCart/>
        {action.label}
      </button>
    );
  }

  if (storeAccess !== "admin") {
    return (
      <>
        <Header/>
        <main className="store-page store-maintenance-page">
          <section className="store-maintenance-card">
            <span className="store-maintenance-dot" aria-hidden="true"/>
            <span className="store-maintenance-kicker">{pick("LOJA","SHOP")}</span>
            <h1>{pick("EM MANUTENÇÃO","UNDER MAINTENANCE")}</h1>
            <p>
              {pick(
                "Estamos a preparar a loja. Volta em breve.",
                "We're preparing the shop. Check back soon.",
              )}
            </p>
          </section>
        </main>
        <Footer/>
      </>
    );
  }

  return (
    <>
      <Header/>
      <main className="store-page">
        <section className="store-shell">
          <header className="store-hero">
            <h1>{pick("LOJA","SHOP")}</h1>
            <p>
              {pick(
                "Resgata skins com CHY. Os Watch Points aparecem como valor equivalente e poderão complementar compras.",
                "Redeem skins with CHY. Watch Points are shown as an equivalent value and can complement purchases.",
              )}
            </p>
          </header>

          <div className="store-economy-reference" aria-label={pick("Conversão da moeda da loja","Store currency conversion")}>
            <span className="store-economy-label">{pick("REFERÊNCIA","REFERENCE")}</span>
            <div className="store-economy-values">
              <strong>1 EUR <span>=</span> 1,20 CHY</strong>
              <i aria-hidden="true"/>
              <strong>1 CHY <span>=</span> 6.000 WP</strong>
            </div>
          </div>

          <div className="store-layout">
            <aside className="store-sidebar" aria-label={pick("Categorias da loja","Shop categories")}>
              <span className="store-sidebar-title">{pick("CATEGORIAS","CATEGORIES")}</span>
              <nav className="store-sidebar-nav">
                <a href="#store-skins">
                  <span className="store-sidebar-dot skins" aria-hidden="true"/>
                  {pick("SKINS","SKINS")}
                </a>
                <a href="#store-mbway">
                  <span className="store-sidebar-dot mbway" aria-hidden="true"/>
                  MB WAY
                </a>
                <a href="#store-services">
                  <span className="store-sidebar-dot services" aria-hidden="true"/>
                  {pick("SERVIÇOS","SERVICES")}
                </a>
              </nav>
            </aside>

            <div className="store-content">
              <section id="store-skins" className="store-category-section">
                <header className="store-category-heading store-category-heading-wallet">
                  <div>
                    <h2>SKINS</h2>
                  </div>

                  <div className="store-category-heading-right">
                    <div className="store-wallet-mini" aria-label={pick("Saldo da loja","Store balance")}>
                      <span className="store-wallet-mini-label">{pick("SALDO","BALANCE")}</span>
                      <div className="store-wallet-mini-chy">
                        <img src={asset("CHY coin.png")} alt="" aria-hidden="true"/>
                        <strong>{storeWalletLoading ? "—" : formatStoreChy(storeChy)}</strong>
                        <b>CHY</b>
                      </div>
                      <div className="store-wallet-mini-wp">
                        <strong>{storeWalletLoading ? "—" : formatStoreWp(storeWp)}</strong>
                        <b>WP</b>
                      </div>
                    </div>
                  </div>
                </header>

                <section className="store-grid" aria-label={pick("Skins da loja","Shop skins")}>
                  {[
                    { id:"falchion-slaughter-ft", weapon:"FALCHION KNIFE", name:"★ Slaughter", wear:"FT", image:"falchion slau.png", eur:170, rarity:"gold" },
                    { id:"classic-slaughter-mw", weapon:"CLASSIC KNIFE", name:"★ Slaughter", wear:"MW", image:"classic slaug.png", eur:160, rarity:"gold" },
                    { id:"m4a1s-printstream-bs", weapon:"M4A1-S", name:"Printstream", wear:"BS", image:"m4a1 printstream.webp", eur:115, rarity:"covert" },
                    { id:"sport-gloves-big-game-ft", weapon:"SPORT GLOVES", name:"★ Big Game", wear:"FT", image:"big game.png", eur:105, rarity:"gold" },
                    { id:"ak-bloodsport-ft", weapon:"AK-47", name:"Bloodsport", wear:"FT", image:"ak blood.png", eur:100, rarity:"covert" },
                    { id:"specialist-gloves-fade-bs", weapon:"SPECIALIST GLOVES", name:"★ Fade", wear:"BS", image:"gloves fade.png", eur:95, rarity:"gold" },
                    { id:"awp-asiimov-ft", weapon:"AWP", name:"Asiimov", wear:"FT", image:"awp asiimov.png", eur:90, rarity:"covert" },
                    { id:"kukri-crimson-web-ft", weapon:"KUKRI KNIFE", name:"★ Crimson Web", wear:"FT", image:"Kukri FT.png", eur:75, rarity:"gold" },
                    { id:"kukri-blue-steel-ft", weapon:"KUKRI KNIFE", name:"★ Blue Steel", wear:"FT", image:"kukri blue.webp", eur:65, rarity:"gold" },
                    { id:"awp-queens-gambit-ft", weapon:"AWP", name:"Queen's Gambit", wear:"FT", image:"awp queen.png", eur:50, rarity:"covert" },
                    { id:"awp-printstream-ft", weapon:"AWP", name:"Printstream", wear:"FT", image:"awp print.png?v=2", eur:40, rarity:"covert" },
                    { id:"awp-redline-ft", weapon:"AWP", name:"Redline", wear:"FT", image:"awp redline.png", eur:35, rarity:"pink" },
                    { id:"usps-printstream-ft", weapon:"USP-S", name:"Printstream", wear:"FT", image:"usp print.webp", eur:35, rarity:"covert" },
                    { id:"glock-water-elemental-st-mw", weapon:"GLOCK-18", name:"Water Elemental", wear:"MW", image:"glock water.png", eur:32, rarity:"pink", stattrak:true },
                    { id:"ak-inheritance-ft", weapon:"AK-47", name:"Inheritance", wear:"FT", image:"Ak inheri.png", eur:30, rarity:"covert" },
                    { id:"hydra-gloves-emerald-ft", weapon:"HYDRA GLOVES", name:"★ Emerald", wear:"FT", image:"gloves hydra emerald.png", eur:30, rarity:"gold" },
                    { id:"deagle-printstream-ft", weapon:"DESERT EAGLE", name:"Printstream", wear:"FT", image:"deagle print.png", eur:30, rarity:"covert" },
                    { id:"glock-gold-toof-mw", weapon:"GLOCK-18", name:"Gold Toof", wear:"MW", image:"glock gold.png", eur:28, rarity:"covert" },
                    { id:"m4a4-falak-ft", weapon:"M4A4", name:"Falak", wear:"FT", image:"m4a4 falak.png", eur:25, rarity:"pink" },
                    { id:"glock-vogue-st-fn", weapon:"GLOCK-18", name:"Vogue", wear:"FN", image:"weapon_glock_cu_glock_eyecontact_light_large.fb7988d1d3d9ff159f81d3c0d9a2eacb976e2842.png", eur:22, rarity:"pink", stattrak:true },
                    { id:"awp-crakow-ft", weapon:"AWP", name:"Crakow!", wear:"FT", image:"awp crakow.png", eur:18, rarity:"pink" },
                    { id:"glock-shinobu-st-mw", weapon:"GLOCK-18", name:"Shinobu", wear:"MW", image:"glock shinobu.png", eur:16, rarity:"pink", stattrak:true },
                    { id:"deagle-kumicho-dragon-ft", weapon:"DESERT EAGLE", name:"Kumicho Dragon", wear:"FT", image:"deagle kumicho.png", eur:16, rarity:"pink" },
                    { id:"usps-cyrex-st-fn", weapon:"USP-S", name:"Cyrex", wear:"FN", image:"usp cyrex.png", eur:15, rarity:"classified", stattrak:true },
                    { id:"usps-cortex-st-mw", weapon:"USP-S", name:"Cortex", wear:"MW", image:"usp cortex.png", eur:15, rarity:"pink", stattrak:true },
                    { id:"ak-crane-flight-ft", weapon:"AK-47", name:"Crane Flight", wear:"FT", image:"ak crane.png", eur:15, rarity:"pink" },
                    { id:"m4a1s-party-animal-mw", weapon:"M4A1-S", name:"Party Animal", wear:"MW", image:"m4a1 party.png", eur:15, rarity:"pink" },
                    { id:"m4a4-hellish-ft", weapon:"M4A4", name:"Hellish", wear:"FT", image:"m4a4 hellish.png", eur:15, rarity:"pink" },
                    { id:"awp-black-nile-fn", weapon:"AWP", name:"Black Nile", wear:"FN", image:"Black Nile.png", eur:12, rarity:"blue" },
                    { id:"m4a4-desolate-space-ft", weapon:"M4A4", name:"Desolate Space", wear:"FT", image:"m4a4 desolate.png", eur:12, rarity:"pink" },
                    { id:"ak-outsiders-mw", weapon:"AK-47", name:"The Outsiders", wear:"MW", image:"ak outsiders.png", eur:10, rarity:"pink" },
                    { id:"m4a1s-black-lotus-fn", weapon:"M4A1-S", name:"Black Lotus", wear:"FN", image:"M4a1 black lotus.png", eur:10, rarity:"pink" },
                    { id:"ak-nouveau-rouge-ft", weapon:"AK-47", name:"Nouveau Rouge", wear:"FT", image:"ak nouveau.png", eur:10, rarity:"pink" },
                  ].map((skin)=>{
                    const priceChy = skin.eur * 1.2;
                    const priceWp = priceChy * wpPerChy;

                    return (
                      <article key={skin.id} className={`store-product-card store-product-${skin.rarity}`}>
                        <div className="store-product-visual">
                          <div className="store-product-glow"/>
                          <span className="store-sparkle store-sparkle-1" aria-hidden="true"/>
                          <span className="store-sparkle store-sparkle-2" aria-hidden="true"/>
                          <span className="store-sparkle store-sparkle-3" aria-hidden="true"/>
                          <img
                            src={asset(skin.image)}
                            alt={`${skin.weapon} ${skin.name} ${skin.wear}`}
                          />
                        </div>

                        <div className="store-product-body">
                          <div className="store-product-meta">
                            <span>{skin.weapon}</span>
                            {skin.stattrak && <span className="store-stattrak">STATTRAK™</span>}
                          </div>

                          <h2>
                            {skin.name}
                            <span className={`store-condition-inline store-condition-${skin.rarity}`}>{skin.wear}</span>
                          </h2>

                          <div className="store-stock-row" aria-label={pick("1 skin disponível","1 skin available")}>
                            <span className="store-stock-dot" aria-hidden="true"/>
                            <span>{pick("1 DISPONÍVEL","1 AVAILABLE")}</span>
                          </div>

                          <div className="store-product-divider"/>

                          <div className="store-price-row">
                            <div className="store-price-primary">
                              <span>{pick("PREÇO","PRICE")}</span>
                              <strong className="store-chy-value">
                                <img src={asset("CHY coin.png")} alt="" aria-hidden="true"/>
                                {formatStoreChy(priceChy)}
                              </strong>
                            </div>
                            <div className="store-price-secondary">
                              <span>{pick("VALOR EQUIVALENTE","EQUIVALENT VALUE")}</span>
                              <strong>{formatStoreWp(priceWp)} <b>WP</b></strong>
                            </div>
                          </div>

                          {renderStoreAction(getChyStoreAction(priceChy))}
                        </div>
                      </article>
                    );
                  })}

                </section>
              </section>

              <section id="store-mbway" className="store-category-section">
                <header className="store-category-heading">
                  <div>
                    <h2>MB WAY</h2>
                  </div>
                </header>

                <section className="store-grid" aria-label={pick("Resgates MB Way","MB Way rewards")}>
                  {[
                    { id: "mbway-5", value: "5€", price: "36.000" },
                    { id: "mbway-10", value: "10€", price: "75.000" },
                    { id: "mbway-20", value: "20€", price: "150.000" },
                  ].map(({id, value, price})=>(
                    <article key={id} className="store-product-card store-product-mbway">
                      <div className="store-product-visual store-mbway-visual">
                        <span className="store-demo-badge">DEMO</span>
                        <div className="store-product-glow"/>
                        <div className="store-mbway-card-art">
                          <img src={asset("mbway2.webp")} alt="MB Way"/>
                        </div>
                      </div>

                      <div className="store-product-body">
                        <h2>MB WAY <span className="store-condition-inline store-condition-mbway">{value}</span></h2>

                        <div className="store-stock-row" aria-label={pick("1 MB Way disponível","1 MB Way available")}>
                          <span className="store-stock-dot" aria-hidden="true"/>
                          <span>{pick("1 DISPONÍVEL","1 AVAILABLE")}</span>
                        </div>

                        <div className="store-product-divider"/>

                        <div className="store-price-row store-price-row-single">
                          <div className="store-price-primary">
                            <strong className="store-wp-only-value">{price} <b>WP</b></strong>
                          </div>
                        </div>

                        {renderStoreAction(getWpStoreAction(parseStoreWp(price)))}
                      </div>
                    </article>
                  ))}
                </section>
              </section>

              <section id="store-services" className="store-category-section">
                <header className="store-category-heading">
                  <div>
                    <h2>{pick("SERVIÇOS","SERVICES")}</h2>
                  </div>
                </header>
                <div className="store-grid" aria-label={pick("Serviços da loja","Shop services")}>
                  {[
                    {
                      id: "inventory-review",
                      title: pick("Avaliação de inventário","Inventory review"),
                      description: pick("Mostra-me o teu inventário e receberás a minha opinião sobre as tuas skins.","Show me your inventory and get my opinion on your skins."),
                      price: "500",
                    },
                    {
                      id: "demo-review",
                      title: pick("Análise de demo","Demo review"),
                      description: pick("Recebe o meu feedback sobre a tua demo de CS2 e descobre onde podes melhorar.","Get my feedback on your CS2 demo and discover where you can improve."),
                      price: "36.000",
                    },
                  ].map(({id, title, description, price})=>(
                    <article key={id} className="store-product-card store-service-card">
                      <div className="store-product-visual">
                        <span className="store-demo-badge">DEMO</span>
                        <StoreServiceMotion kind={id} asset={asset} label={title}/>
                      </div>
                      <div className="store-product-body">
                        <h2>{title}</h2>
                        <p className="store-service-description">{description}</p>
                        <div className="store-product-divider"/>
                        <div className={id === "demo-review" ? "store-price-row store-service-prices" : "store-price-row"}>
                          {id === "demo-review" && <div className="store-price-primary">
                            <strong className="store-chy-value"><img src={asset("CHY coin.png")} alt="" aria-hidden="true"/>6 <b>CHY</b></strong>
                          </div>}
                          <div className="store-price-secondary">
                            <strong className="store-wp-only-value">{price} <b>WP</b></strong>
                          </div>
                        </div>
                        {renderStoreAction(
                          id === "demo-review"
                            ? getChyStoreAction(6, parseStoreWp(price))
                            : getWpStoreAction(parseStoreWp(price))
                        )}
                      </div>
                    </article>
                  ))}

                  {[
                    { id: "steam-5", value: "5€", price: "36.000" },
                    { id: "steam-10", value: "10€", price: "75.000" },
                  ].map(({id, value, price})=>(
                    <article key={id} className="store-product-card store-product-steam">
                      <div className="store-product-visual store-steam-visual">
                        <span className="store-demo-badge">DEMO</span>
                        <div className="store-product-glow"/>
                        <div className="store-steam-card-art store-steam-card-art-clean">
                          <img
                            className="store-steam-logo"
                            src="https://store.steampowered.com/public/shared/images/header/logo_steam.svg"
                            alt="Steam"
                          />
                        </div>
                      </div>

                      <div className="store-product-body">
                        <h2>Steam Gift Card <span className="store-condition-inline store-condition-steam">{value}</span></h2>

                        <div className="store-stock-row" aria-label={pick("1 gift card disponível","1 gift card available")}>
                          <span className="store-stock-dot" aria-hidden="true"/>
                          <span>{pick("1 DISPONÍVEL","1 AVAILABLE")}</span>
                        </div>

                        <div className="store-product-divider"/>

                        <div className="store-price-row store-price-row-single">
                          <div className="store-price-primary">
                            <strong className="store-wp-only-value">{price} <b>WP</b></strong>
                          </div>
                        </div>

                        {renderStoreAction(getWpStoreAction(parseStoreWp(price)))}
                      </div>
                    </article>
                  ))}

                  {[
                    { id: "csgoskins-5", value: "5€", price: "36.000" },
                    { id: "csgoskins-10", value: "10€", price: "75.000" },
                  ].map(({id, value, price})=>(
                    <article key={id} className="store-product-card store-product-csgoskins">
                      <div className="store-product-visual store-csgoskins-visual">
                        <span className="store-demo-badge">DEMO</span>
                        <div className="store-product-glow"/>
                        <div className="store-csgoskins-card-art">
                          <img src={asset("csgoskins-logo.png")} alt="CSGOSKINS"/>
                        </div>
                      </div>

                      <div className="store-product-body">
                        <h2>CSGOSKINS Gift Card <span className="store-condition-inline store-condition-csgoskins">{value}</span></h2>

                        <div className="store-stock-row" aria-label={pick("1 gift card disponível","1 gift card available")}>
                          <span className="store-stock-dot" aria-hidden="true"/>
                          <span>{pick("1 DISPONÍVEL","1 AVAILABLE")}</span>
                        </div>

                        <p className="store-csgoskins-warning">
                          {pick(
                            "Só podes resgatar este gift card se já tiveres utilizado o meu código.",
                            "You can only redeem this gift card if you have already used my code.",
                          )}
                        </p>

                        <div className="store-product-divider"/>

                        <div className="store-price-row store-price-row-single">
                          <div className="store-price-primary">
                            <strong className="store-wp-only-value">{price} <b>WP</b></strong>
                          </div>
                        </div>

                        {renderStoreAction(getWpStoreAction(parseStoreWp(price)))}
                      </div>
                    </article>
                  ))}

                  {[
                    { id: "topskin-5", value: "5€", price: "36.000" },
                    { id: "topskin-10", value: "10€", price: "75.000" },
                  ].map(({id, value, price})=>(
                    <article key={id} className="store-product-card store-product-topskin">
                      <div className="store-product-visual store-topskin-visual">
                        <span className="store-demo-badge">DEMO</span>
                        <div className="store-product-glow"/>
                        <div className="store-topskin-card-art">
                          <img src={asset("topskin-logo.png")} alt="TOPSKIN"/>
                        </div>
                      </div>

                      <div className="store-product-body">
                        <h2>TOPSKIN Gift Card <span className="store-condition-inline store-condition-topskin">{value}</span></h2>

                        <div className="store-stock-row" aria-label={pick("1 gift card disponível","1 gift card available")}>
                          <span className="store-stock-dot" aria-hidden="true"/>
                          <span>{pick("1 DISPONÍVEL","1 AVAILABLE")}</span>
                        </div>

                        <p className="store-topskin-warning">
                          {pick(
                            "Só podes resgatar este gift card se já tiveres utilizado o meu código.",
                            "You can only redeem this gift card if you have already used my code.",
                          )}
                        </p>

                        <div className="store-product-divider"/>

                        <div className="store-price-row store-price-row-single">
                          <div className="store-price-primary">
                            <strong className="store-wp-only-value">{price} <b>WP</b></strong>
                          </div>
                        </div>

                        {renderStoreAction(getWpStoreAction(parseStoreWp(price)))}
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </section>
      </main>
      <Footer/>
    </>
  );
}

function RoutedSite(){
  const path = window.location.pathname.replace(/\/$/, "");

  if(path.endsWith("/wheel")) {
    return <WheelPage Header={Header} Footer={Footer}/>;
  }

  let page = <Home/>;
  if(path.endsWith("/sobre")) page = <AboutPage/>;
  else if(path.endsWith("/configs")) page = <ConfigsPage Header={Header} Footer={Footer}/>;
  else if(path.endsWith("/parcerias")) page = <PartnersPage/>;
  else if(path.endsWith("/giveaways")) page = <GiveawaysPage/>;
  else if(path.endsWith("/loja")) page = <StorePage/>;
  else if(path.endsWith("/depositar")) page = <DepositPage/>;
  else if(path.endsWith("/resgates")) page = <AdminRedemptionsPage Header={Header} Footer={Footer}/>;
  else if(path.endsWith("/cliente")) page = <AdminUserProfilePage Header={Header} Footer={Footer}/>;
  else if(path.endsWith("/perfil")) page = <ProfilePage Header={Header} Footer={Footer}/>;

  return <>{page}<GoldRain/><ActiveGiveawayPopup/></>;
}

export default function App(){
  return <MaintenanceGate><RoutedSite/></MaintenanceGate>;
}
