<?php
declare(strict_types=1);
$root=dirname(__DIR__);$zip=new ZipArchive();$file=$root.'/dist/Epochalon-Logo-Favicons-v1.zip';if(is_file($file))throw new RuntimeException('Grafikpaket existiert bereits. Neue Versionsnummer wählen.');if($zip->open($file,ZipArchive::CREATE|ZipArchive::EXCL)!==true)throw new RuntimeException('Grafik-ZIP nicht erstellbar.');$files=[];
foreach(['branding','icons'] as $folder)foreach(new DirectoryIterator($root.'/'.$folder) as $f)if($f->isFile())$files[$folder.'/'.$f->getFilename()]=$f->getPathname();
foreach(['favicon.ico','site.webmanifest','tools/branding.php'] as $name)$files[$name]=$root.'/'.$name;
foreach($files as $name=>$path)$zip->addFile($path,$name);$zip->close();$zip->open($file);foreach($files as $name=>$path)if(hash('sha256',$zip->getFromName($name))!==hash_file('sha256',$path))throw new RuntimeException('Grafik-ZIP weicht ab.');$zip->close();echo basename($file).': '.count($files).' Dateien, alle bytegleich geprüft.'.PHP_EOL;
