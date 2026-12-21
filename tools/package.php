<?php
declare(strict_types=1);
$root=dirname(__DIR__);$stamp=gmdate('Ymd-His');$out=$root.'/dist/upload-C-'.$stamp;if(is_dir($out))throw new RuntimeException('Paketverzeichnis existiert bereits. Erneut mit neuem Zeitstempel starten.');mkdir($out,0755,true);
require __DIR__.'/manifest.php';writeGameManifest($root.'/spiel');
$history=versionHistory($root.'/spiel/private/versions.json');$version=$history[0]['version'];file_put_contents($root.'/VERSIONSVERLAUF.md',versionMarkdown($history));
$files=[];
foreach(['index.html','VERSIONSVERLAUF.md','KURZANLEITUNG.md','ENTWICKLUNGSSTAND.md','ENTSCHEIDUNGEN.md','GRAFIKEN.md','B-FAHRPLAN.md','TESTBERICHT.md','MAIL_SETUP.md','C-ABNAHME.md']as$f)$files[$f]=$root.'/'.$f;
foreach(new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root.'/spiel',FilesystemIterator::SKIP_DOTS))as$f){if(!$f->isFile())continue;$rel=str_replace('\\','/',substr($f->getPathname(),strlen($root)+1));if(preg_match('~^spiel/private/(config\.php|mail\.php|installed\.json|setup-state\.json|.*\.tmp|.*\.lock|owner-.*|.*\.log)$~',$rel))continue;$files[$rel]=$f->getPathname();}
foreach(['favicon.ico','site.webmanifest'] as $f)$files[$f]=$root.'/'.$f;foreach(['icons','assets/brand'] as $folder)foreach(new DirectoryIterator($root.'/'.$folder) as $f)if($f->isFile())$files[$folder.'/'.$f->getFilename()]=$f->getPathname();
$entries=[];$total=0;
foreach(array_keys($files) as $file)if(preg_match('~^spiel/assets/(atlas|terrain|buildings|units|antiquity|medieval|modern|industrial|information|future|landscape)-source\.png$~',$file))unset($files[$file]);
foreach($files as $rel=>$src){$target=$out.'/'.$rel;if(!is_dir(dirname($target)))mkdir(dirname($target),0755,true);if(!copy($src,$target))throw new RuntimeException('Kopie fehlgeschlagen.');$entries[]=['file'=>$rel,'bytes'=>filesize($target),'sha256'=>hash_file('sha256',$target)];$total+=filesize($target);}
if(file_exists($out.'/spiel/private/config.php')||file_exists($out.'/spiel/private/mail.php'))throw new RuntimeException('Geheimnis im Paket erkannt.');
file_put_contents($out.'/package-manifest.json',json_encode(['version'=>$version,'files'=>$entries],JSON_PRETTY_PRINT|JSON_UNESCAPED_SLASHES|JSON_UNESCAPED_UNICODE));$files['package-manifest.json']=$out.'/package-manifest.json';
$zip=new ZipArchive();$dest=$root.'/dist/Epochalon-'.$version.'-'.$stamp.'.zip';if($zip->open($dest,ZipArchive::CREATE|ZipArchive::EXCL)!==true)throw new RuntimeException('ZIP kann nicht erstellt werden.');foreach($files as $rel=>$_)$zip->addFile($out.'/'.$rel,$rel);if(!$zip->close())throw new RuntimeException('ZIP-Abschluss fehlgeschlagen.');
$zip=new ZipArchive();$zip->open($dest);foreach($files as $rel=>$_)if(hash('sha256',$zip->getFromName($rel))!==hash_file('sha256',$out.'/'.$rel))throw new RuntimeException('ZIP-Inhalt weicht ab.');if($zip->locateName('spiel/private/.htaccess')===false||$zip->locateName('spiel/private/config.php')!==false)throw new RuntimeException('Schutz oder Ausschluss fehlerhaft.');$zip->close();
$report=basename($dest).'; Ordner '.basename($out).': '.count($files).' Dateien; '.$total.' Bytes entpackt ohne Manifest; '.filesize($dest).' Bytes ZIP. Alle ZIP-Einträge bytegleich geprüft, .htaccess enthalten, keine DB-/SMTP-Konfiguration.';file_put_contents($root.'/dist/PAKETPRUEFUNG.txt',$report);echo $report."\n";
