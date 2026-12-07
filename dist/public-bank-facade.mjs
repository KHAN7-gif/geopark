import {BANK_SIGNS} from './public-bank-sign-data.mjs?v=publicbank-20261206';
export const PUBLIC_BANK={osm:'way/221227686',floors:5,storeyHeight:3.6,height:18,facade:'#e7e9e6',glass:'#36434b'};
export const isPublicBank=p=>p?.osm===PUBLIC_BANK.osm;
// Photo-derived five-storey facade; all geometry stays on the existing OSM walls.
export function addPublicBankFacade({length,ground,pane,front,sign,stats}){
 const h=PUBLIC_BANK.height;
 pane(length/2,length,ground,h,PUBLIC_BANK.facade,.03);
 for(const t of [.18,length-.18])pane(t,.36,ground,h,'#f2f3ef',.15);
 const bays=Math.max(1,Math.round(length/3.7)),bay=length/bays;
 for(let floor=0;floor<5;floor++)for(let n=0;n<bays;n++){
  const t=(n+.5)*bay,y=ground+floor*3.6+(floor===0?.35:.75),wh=floor===0?2.65:1.55,w=bay-.32;
  pane(t,w+.14,y-.06,wh+.12,'#a0a8a6',.08);pane(t,w,y,wh,PUBLIC_BANK.glass,.1);pane(t,.055,y,wh,'#afb5b2',.13);stats.windows++;
 }
 pane(length/2,length,ground+3.12,.22,'#fafbf4',.5);
 pane(length/2,length,ground+h-.35,.35,'#c8cdca',.12);
 if(!front)return;
 // Tall stairwell glazing on the right side, as seen from the entrance.
 const right=sign>0?1.05:length-1.05;
 pane(right,1.6,ground+3.6,13.2,PUBLIC_BANK.glass,.14);
 for(let floor=1;floor<5;floor++)pane(right,1.65,ground+floor*3.6,.07,'#aeb8b6',.17);
 const labels=[['PUBLIC BANK',3.95,'#b22232'],['PERKESO',7.6,'#234db1'],['PUBLIC ISLAMIC BANK',16.55,'#af2334']];
 for(const [label,y,colour]of labels){
  pane(length/2,length-.5,ground+y-.22,1.35,'#f1f2ef',.21);
  const glyph=BANK_SIGNS[label],scale=Math.min(.8/glyph.height,(length-4)/glyph.width),start=(length-glyph.width*scale)/2;
  for(const [x,gy,w]of glyph.runs){const at=start+(x+w/2)*scale;pane(sign>0?length-at:at,w*scale,ground+y+gy*scale,scale,colour,.245)}
 }
 stats.publicBankSigns=3;stats.publicBankStoreys=5;
}
