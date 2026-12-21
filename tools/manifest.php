<?php
declare(strict_types=1);
require_once dirname(__DIR__).'/spiel/private/versions.php';
// Nur lokale Paketproduktion. Das Manifest beschreibt alle ausgelieferten Spieldateien.
function writeGameManifest(string $base): void {
    $files=[];
    foreach(new RecursiveIteratorIterator(new RecursiveDirectoryIterator($base,FilesystemIterator::SKIP_DOTS)) as $f){
        if(!$f->isFile())continue;$rel=str_replace('\\','/',substr($f->getPathname(),strlen($base)+1));
        if(preg_match('~^assets/(atlas|terrain|buildings|units|antiquity|medieval|modern|industrial|information|future|landscape)-source\.png$~',$rel))continue;
        if(preg_match('~^private/(config\.php|mail\.php|installed\.json|setup-state\.json|package-manifest\.json|.*\.tmp|.*\.lock|owner-.*|.*\.log)$~',$rel))continue;
        $files[$rel]=['bytes'=>$f->getSize(),'sha256'=>hash_file('sha256',$f->getPathname())];
    }
    $version=versionHistory($base.'/private/versions.json')[0]['version'];
    ksort($files);file_put_contents($base.'/private/package-manifest.json',json_encode(['schema'=>1,'version'=>$version,'files'=>$files],JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR));
}
if(realpath($_SERVER['SCRIPT_FILENAME']??'')===__FILE__)writeGameManifest(dirname(__DIR__).'/spiel');
