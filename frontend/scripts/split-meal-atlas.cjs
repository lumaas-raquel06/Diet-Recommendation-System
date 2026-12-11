// Extract the already-generated atlas into smaller local assets for mobile rendering.
const fs = require('node:fs');
const path = require('node:path');
const { PNG } = require('pngjs');
const root=path.join(__dirname,'../assets');
const atlas=PNG.sync.read(fs.readFileSync(path.join(root,'meal-photo-atlas.png')));
const output=path.join(root,'meal-photos');
fs.mkdirSync(output,{recursive:true});
for(let row=0;row<5;row++) for(let column=0;column<5;column++) {
  const x=Math.round(atlas.width*column/5), y=Math.round(atlas.height*row/5);
  const width=Math.round(atlas.width*(column+1)/5)-x, height=Math.round(atlas.height*(row+1)/5)-y;
  const tile=new PNG({width,height});
  PNG.bitblt(atlas,tile,x,y,width,height,0,0);
  fs.writeFileSync(path.join(output,`meal-${String(row*5+column).padStart(2,'0')}.png`),PNG.sync.write(tile));
}
