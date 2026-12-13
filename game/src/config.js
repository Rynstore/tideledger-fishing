export const W=1280,H=720,SCENE_W=880;
export const SPECIES=[
 {name:'Ember Minnow',rarity:'Common',color:'#f2a65a',fin:'#c96f2e',min:.2,max:.8,base:14,strength:.35,weight:34},
 {name:'Dawn Perch',rarity:'Common',color:'#7fc8a9',fin:'#3f7d63',min:.5,max:1.8,base:26,strength:.5,weight:28},
 {name:'Lagoon Bream',rarity:'Uncommon',color:'#6fb7d6',fin:'#356f8c',min:.9,max:3.2,base:48,strength:.68,weight:18},
 {name:'Coral Trout',rarity:'Rare',color:'#ef7d9b',fin:'#b63a5e',min:1.4,max:4.6,base:95,strength:.85,weight:11},
 {name:'Moon Koi',rarity:'Epic',color:'#f4ead2',fin:'#d9a441',min:2,max:6.5,base:190,strength:1.05,weight:6},
 {name:'Gilded Sturgeon',rarity:'Legendary',color:'#e8c34a',fin:'#9a7414',min:4,max:11,base:420,strength:1.3,weight:3},
];
export const RARITY_COLOR={Common:'#b9d6c5',Uncommon:'#8fd0e8',Rare:'#ff9db8',Epic:'#ffe08a',Legendary:'#ffd23f'};
export function pickSpecies(depth,bait,rnd=Math.random){
  const pool=SPECIES.map((s,i)=>({...s,w:s.weight*(1+depth*(i*.55+bait*.22))*(i>=4?(.45+depth+bait*.35):1)}));
  let total=pool.reduce((a,s)=>a+s.w,0),r=rnd()*total;
  for(const s of pool){r-=s.w;if(r<=0)return s;}return pool[0];
}
