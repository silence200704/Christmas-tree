const path=require('node:path');
const fs=require('node:fs');
const {buildSync}=require('esbuild');
const root=path.resolve(__dirname,'..');
const site=path.join(root,'site');
const read=file=>fs.readFileSync(path.join(site,file),'utf8');
const types={otf:'font/otf',ttf:'font/ttf',mp3:'audio/mpeg',png:'image/png'};
function data(file){
  const mime=types[file.split('.').pop()];
  const base=fs.readFileSync(path.join(site,'assets',file)).toString('base64');
  return 'data:'+mime+';base64,'+base;
}
const credits=[
  'ZYX · 星河圣诞夜',
  'Particle construction adapted from https://github.com/Singula-zero/stardust-christmas',
  'Jingle Bells (A-M Classical) via https://github.com/iondrimba/threejs-audio-visualizer-tree',
  read('vendor/Jingle-Bells-MIT.txt'),read('vendor/Three-LICENSE.txt'),read('assets/GreatVibes-OFL.txt'),read('assets/Bravura-OFL.txt'),
].join('\n\n');
const css=read('style.css').replace(/\.\/assets\/([^"]+)/g,(_,name)=>data(name));
const js=buildSync({
  entryPoints:[path.join(site,'src/main.js')],bundle:true,format:'iife',target:['chrome96','safari15'],
  write:false,minify:true,charset:'utf8',legalComments:'none',
}).outputFiles[0].text;
const policy=[
  "default-src 'none'","script-src 'unsafe-inline'","style-src 'unsafe-inline'",
  "img-src data: blob:","font-src data:","media-src data: blob:","base-uri 'none'",
].join('; ');
const html=read('index.html')
  .replace('<meta name="theme-color"',()=>'<meta http-equiv="Content-Security-Policy" content="'+policy+'">\n<meta name="theme-color"')
  .replace('<link rel="stylesheet" href="./style.css">',()=>'<style>'+css+'</style>')
  .replace('./assets/christmas.mp3',()=>data('christmas.mp3'))
  .replace('<script type="module" src="./src/main.js"></script>',()=>'<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>')
  .replace('</body>',()=>'<template id="credits">'+credits.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</template></body>');
const dest=path.join(root,'index.html');
if (process.argv.includes('--check')) {
  if (!fs.existsSync(dest) || fs.readFileSync(dest,'utf8')!==html) {
    throw new Error('index.html is out of date. Run npm run build.');
  }
  console.log('Verified index.html against the source and embedded assets.');
} else {
  fs.writeFileSync(dest,html);
  console.log('Built index.html',fs.statSync(dest).size,'bytes');
}
