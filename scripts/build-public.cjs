const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),out=path.join(root,'dist');
// Only participant-facing assets are published. Research code and reports stay out.
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
const files=['index.html','followup.html','followup.js','followup.css','config.js','japan-app.js','study-i18n.js','experiment-config.js','experiment-engine.js','delivery-ui.js','styles.css','shop-and-map.css','online-submission.css','japan-checkout.css','taito-delivery.css','experiment.css'];
for(const name of files)fs.copyFileSync(path.join(root,name),path.join(out,name));
fs.cpSync(path.join(root,'assets'),path.join(out,'assets'),{recursive:true});
fs.mkdirSync(path.join(out,'data'),{recursive:true});fs.copyFileSync(path.join(root,'data/taito-network.json'),path.join(out,'data/taito-network.json'));
