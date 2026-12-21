<?php
declare(strict_types=1);
$root=dirname(__DIR__);$zipPath=$argv[1]??'';$zip=new ZipArchive();if($zip->open($zipPath)!==true)throw new RuntimeException('ZIP fehlt.');
for($i=0;$i<$zip->numFiles;$i++){$name=$zip->getNameIndex($i);$os=0;$attr=0;$zip->getExternalAttributesIndex($i,$os,$attr);if(!preg_match('~^[\p{L}\p{N}_./ -]+$~uD',$name)||str_contains($name,'..')||str_starts_with($name,'/')||str_contains($name,'\\')||((($attr>>16)&0170000)===0120000))throw new RuntimeException('Unzulässiger ZIP-Eintrag.');}
$dir=$root.'/tmp/c-upload-'.bin2hex(random_bytes(5));if(file_exists($dir))throw new RuntimeException('Testordner besteht bereits.');mkdir($dir,0700,true);if(!$zip->extractTo($dir))throw new RuntimeException('ZIP konnte nicht vollständig entpackt werden.');$zip->close();echo $dir."\n";
