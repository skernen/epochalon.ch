const fs=require('fs');
const links='<link rel="icon" href="favicon.ico?v=logo1" sizes="any"><link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png?v=logo1"><link rel="icon" type="image/png" sizes="16x16" href="icons/favicon-16.png?v=logo1"><link rel="apple-touch-icon" sizes="180x180" href="icons/apple-touch-icon.png?v=logo1"><link rel="manifest" href="site.webmanifest?v=logo1"><meta name="theme-color" content="#162d32">';
function edit(file,a,b){let s=fs.readFileSync(file,'utf8');if(!s.includes(a))throw Error(file+' missing '+a);fs.writeFileSync(file,s.replaceAll(a,b));}
edit('index.html','  <title>Epochalon</title>','  <title>Epochalon</title>\n  '+links);
edit('index.html','    <h1>Epochalon</h1>','    <h1><img class="wordmark" src="assets/brand/epochalon-logo-gold.png" alt="Epochalon"></h1>');
edit('index.html','    p { margin:', '    .wordmark { display: block; width: 100%; height: auto; margin: 0 auto; }\n    p { margin:');
for(const file of ['spiel/private/bootstrap.php','spiel/index.php','spiel/referenz.html']){
 edit(file,'<link rel="stylesheet" href="assets/style.css">',links+'<link rel="stylesheet" href="assets/style.css">');
 if(file.endsWith('bootstrap.php'))edit(file,'<a href="index.php">Epochalon</a>','<a class="brand" href="index.php"><img src="assets/brand/epochalon-logo-gold.png" alt="Epochalon"></a>');
 else edit(file,'<strong>Epochalon</strong>','<a class="brand" href="index.php"><img src="assets/brand/epochalon-logo-gold.png" alt="Epochalon"></a>');
}
fs.appendFileSync('spiel/assets/style.css','\n.brand{display:inline-flex;align-items:center;flex-shrink:0}.brand img{display:block;width:190px;height:auto}.paper>.brand{margin-bottom:.5rem}@media(max-width:850px){header .brand img{width:130px}}\n');
edit('tools/package.php',"$entries=[];$total=0;","foreach(['favicon.ico','site.webmanifest'] as $f)$files[$f]=$root.'/'.$f;foreach(['icons','assets/brand'] as $folder)foreach(new DirectoryIterator($root.'/'.$folder) as $f)if($f->isFile())$files[$folder.'/'.$f->getFilename()]=$f->getPathname();\n$entries=[];$total=0;");
for(const file of ['tools/package.php','tools/manifest.php'])edit(file,'0.6.0-b-industrie','0.6.1-b-industrie');
let s=fs.readFileSync('KURZANLEITUNG.md','utf8').replace('Version 0.6.0-b-industrie:','Version 0.6.1-b-industrie:');fs.writeFileSync('KURZANLEITUNG.md',s);
fs.writeFileSync('ENTWICKLUNGSSTAND.md','## Logo und Favicons · 0.6.1-b-industrie\n\nNeue Epochalon-Bild-/Wortmarke und Favicons für öffentliche Website, Spiel, Verwaltung und Setup. Die öffentliche Seite bleibt eigenständig und behält den Entwicklungsstart Q1 2027. Spielinhalte, Regelversion 5 und Datenbankschema 1 bleiben auf dem Industriestand. Weitere Forschungsstufen sind auf Wunsch zurückgestellt. Logo-Dateien, Exporte und Quellen siehe branding/README.md.\n\n'+fs.readFileSync('ENTWICKLUNGSSTAND.md','utf8'));
