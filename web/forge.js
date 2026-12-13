export const shopItems=[
  {id:"lamina-obsidiana",name:"Lâmina de Obsidiana",description:"Acabamento escuro com guarda de cobre.",rarity:"Rara",cost:45,slot:"sword",style:"obsidian"},
  {id:"lamina-luar",name:"Lâmina do Luar",description:"Aço azulado com incrustações de prata.",rarity:"Épica",cost:95,slot:"sword",style:"moonsteel"},
  {id:"brasas-forja",name:"Brasas da Forja",description:"Brasas discretas na moldura da espada.",rarity:"Rara",cost:35,slot:"aura",style:"ember"},
  {id:"runa-guardia",name:"Runa da Guarda",description:"Marcas violetas na moldura da espada.",rarity:"Épica",cost:80,slot:"aura",style:"runic"}
];
export const forgeItem=id=>shopItems.find(item=>item.id===id);
export const walletBalance=state=>state.coins??Math.floor(state.xp/10);
