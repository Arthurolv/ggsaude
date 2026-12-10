export const appearanceOptions = {
  skin: [
    {id:"porcelain",name:"Porcelana"},
    {id:"honey",name:"Mel"},
    {id:"umber",name:"Âmbar"},
    {id:"deep",name:"Ébano"}
  ],
  hair: [
    {id:"crop",name:"Curto"},
    {id:"waves",name:"Ondulado"},
    {id:"bun",name:"Coque"}
  ],
  hairColor: [
    {id:"ink",name:"Preto"},
    {id:"brown",name:"Castanho"},
    {id:"copper",name:"Cobre"},
    {id:"silver",name:"Prata"}
  ]
};
export const slots = {head:"Cabeça",top:"Tronco",feet:"Pés"};
export const defaultAppearance = Object.freeze({skin:"honey",hair:"waves",hairColor:"ink"});
export const defaultEquipment = Object.freeze({head:null,top:"tee-01",feet:"sneakers-01"});

export const cosmetics = [
  {id:"tee-01",name:"Camiseta Recruta",slot:"top",level:1,rarity:"Comum",style:"tee",colors:["#211e31","#4a435f","#9686ba"]},
  {id:"sneakers-01",name:"Tênis Base",slot:"feet",level:1,rarity:"Comum",style:"sneakers",colors:["#202132","#54546a","#c3b5e7"]},
  {id:"headphones-01",name:"Fone Pulso",slot:"head",level:2,rarity:"Comum",style:"headphones",colors:["#341959","#8145c9","#d7afff"]},
  {id:"hoodie-01",name:"Moletom Nebulosa",slot:"top",level:3,rarity:"Rara",style:"hoodie",colors:["#2b1749","#6843a4","#c49bfd"]},
  {id:"cap-01",name:"Boné Vetor",slot:"head",level:5,rarity:"Rara",style:"cap",colors:["#112643","#29568c","#85c7ff"]},
  {id:"boots-01",name:"Botas Gravidade",slot:"feet",level:8,rarity:"Rara",style:"boots",colors:["#0a3540","#247589","#97ebee"]},
  {id:"jacket-01",name:"Jaqueta Eclipse",slot:"top",level:11,rarity:"Épica",style:"jacket",colors:["#411c37","#a23c6c","#fbadcf"]},
  {id:"visor-01",name:"Visor Prisma",slot:"head",level:14,rarity:"Épica",style:"visor",colors:["#311858","#a04fd0","#f4b4ff"]},
  {id:"hoodie-02",name:"Moletom Aurora",slot:"top",level:18,rarity:"Lendária",style:"hoodie",colors:["#103831","#39836e","#a3ffbf"]},
  {id:"boots-02",name:"Botas Fenda",slot:"feet",level:22,rarity:"Lendária",style:"boots",colors:["#3f244e","#b06a3c","#ffd88d"]}
];

export const cosmeticById = id => cosmetics.find(item=>item.id===id);
export const unlockedCosmetics = level => cosmetics.filter(item=>item.level<=level);
export const nextCosmetic = level => cosmetics.find(item=>item.level>level);

function normalizeAppearance(value,strict) {
  return Object.fromEntries(Object.entries(appearanceOptions).map(([key,options])=>{
    const id=value?.[key];
    if(options.some(option=>option.id===id))return [key,id];
    if(strict)throw new Error("Escolha um tom de pele, um cabelo e uma cor disponíveis.");
    return [key,defaultAppearance[key]];
  }));
}

export const validateAppearance = value => normalizeAppearance(value,true);

export function characterOf(profile) {
  const character=profile?.character;
  const equipment=Object.fromEntries(Object.keys(slots).map(slot=>{
    const item=cosmeticById(character?.equipment?.[slot]);
    return [slot,item?.slot===slot?item.id:defaultEquipment[slot]];
  }));
  return {appearance:normalizeAppearance(character?.appearance,false),equipment};
}
