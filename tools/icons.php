<?php
declare(strict_types=1);
$dir=dirname(__DIR__).'/spiel/assets/';$shapes=[
 'icon-food'=>'<path d="M64 108V22M64 45L40 24M64 59L89 36M64 76L39 54M64 91L89 69" fill="none" stroke="#d4b251" stroke-width="9" stroke-linecap="round"/>',
 'icon-production'=>'<path d="M27 103L82 42M63 25L81 9L115 44L98 61Z" fill="#b5b6a4" stroke="#6a5640" stroke-width="10"/>',
 'icon-money'=>'<ellipse cx="64" cy="67" rx="43" ry="47" fill="#d3ac50" stroke="#806d40" stroke-width="7"/><ellipse cx="64" cy="65" rx="30" ry="34" fill="none" stroke="#f0d68d" stroke-width="5"/>',
 'icon-knowledge'=>'<path d="M47 13H81M53 15V50L27 99Q22 113 41 115H89Q106 113 100 99L75 50V15" fill="#75aaa5" stroke="#d1d8c7" stroke-width="6"/><path d="M37 86H91" stroke="#cee1d7" stroke-width="6"/>',
 'icon-culture'=>'<path d="M43 19H85L78 41Q108 64 101 95Q97 118 64 116Q30 118 27 95Q20 64 50 41Z" fill="#ad7757" stroke="#e2be88" stroke-width="6"/><path d="M35 81Q64 54 94 81M33 94Q64 67 96 94" fill="none" stroke="#6f513e" stroke-width="5"/>',
 'icon-health'=>'<path d="M65 111V27M63 48Q18 43 26 13Q63 11 65 48M65 72Q109 71 103 37Q71 38 65 72M63 94Q21 93 27 62Q58 62 63 94" fill="#66a686" stroke="#cee0b4" stroke-width="5"/>',
 'icon-help'=>'<path d="M13 23Q37 10 64 30Q91 10 115 23V105Q87 95 64 115Q40 95 13 105Z" fill="#cdbf91" stroke="#685c44" stroke-width="6"/><path d="M64 31V107M25 43L51 49M25 61L51 67M77 49L103 43M77 67L103 61" stroke="#857958" stroke-width="5"/>',
 'icon-turn'=>'<path d="M29 83A43 43 0 1 1 103 55M81 52L105 59L112 33" fill="none" stroke="#dbbd78" stroke-width="11" stroke-linecap="round"/>',
 'resource-wood'=>'<path d="M23 103L77 22Q94 13 111 29L58 113Z" fill="#8e6746" stroke="#d0a271" stroke-width="7"/><ellipse cx="39" cy="108" rx="21" ry="13" fill="#d0ae7a" stroke="#664b34" stroke-width="5"/>',
 'resource-horses'=>'<path d="M23 111L35 69L29 38L55 21L64 8L74 25L103 48L96 72L72 64L77 111Z" fill="#bd9a70" stroke="#6d5947" stroke-width="6"/><circle cx="72" cy="41" r="4" fill="#18252a"/>',
];
foreach(['stone'=>'#a6aca3','copper'=>'#b77b51','iron'=>'#84939c','coal'=>'#3d4c52','lithium'=>'#c4b6c8','rare-earths'=>'#a39b64','oil'=>'#3f4849','gas'=>'#87b9b1'] as $id=>$color){$shapes['resource-'.$id]='<path d="M17 93L31 42L58 17L76 43L99 29L117 94L73 116Z" fill="'.$color.'" stroke="#dfcfaa" stroke-width="5"/><path d="M31 42L61 69L58 17M61 69L73 116M61 69L99 29" fill="none" stroke="#4e6263" stroke-width="4"/>';}
$manifest=json_decode(file_get_contents($dir.'manifest.json'),true,512,JSON_THROW_ON_ERROR);$keys=array_keys($shapes);$manifest['assets']=array_values(array_filter($manifest['assets'],fn($a)=>!in_array($a['key'],$keys,true)));
foreach($shapes as $key=>$body){file_put_contents($dir.$key.'.svg','<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">'.$body.'</svg>');$manifest['assets'][]=['key'=>$key,'contentId'=>$key,'source'=>'tools/icons.php','file'=>$key.'.svg','atlas'=>null,'rect'=>[0,0,128,128],'width'=>128,'height'=>128,'anchor'=>[.5,.5],'layer'=>'symbol','variant'=>1,'license'=>'Eigene SVG-Grafik','origin'=>'Eigene Pfade, 2026-12-14'];}
file_put_contents($dir.'manifest.json',json_encode($manifest,JSON_PRETTY_PRINT|JSON_UNESCAPED_SLASHES|JSON_UNESCAPED_UNICODE));echo count($shapes)." eigene SVG-Symbole exportiert.\n";
