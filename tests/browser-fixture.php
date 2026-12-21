<?php
declare(strict_types=1);
require_once __DIR__.'/small-world.php';
$sourceGame=isset($argv[1])?realpath($argv[1]):dirname(__DIR__).'/spiel';if(!$sourceGame||!is_file($sourceGame.'/private/package-manifest.json'))throw new RuntimeException('Testpaket fehlt.');require $sourceGame.'/private/install.php';require $sourceGame.'/private/engine.php';require dirname(__DIR__).'/tools/manifest.php';
$root=dirname(__DIR__);if(!isset($argv[1]))writeGameManifest($root.'/spiel');$tag='it'.bin2hex(random_bytes(4));$dir=$root.'/tmp/'.$tag.'/spiel';
function copyFixture(string $a,string $b):void{mkdir($b,0700,true);foreach(new DirectoryIterator($a) as $f)if(!$f->isDot()){if($f->isDir())copyFixture($f->getPathname(),$b.'/'.$f->getFilename());elseif(!in_array($f->getFilename(),['config.php','mail.php','installed.json','setup-state.json','setup.lock'],true)&&!str_starts_with($f->getFilename(),'owner-'))copy($f->getPathname(),$b.'/'.$f->getFilename());}}
copyFixture($sourceGame,$dir);$c=require $root.'/spiel/private/config.php';$c['prefix']=$tag.'_';
if(PHP_OS_FAMILY==='Windows')file_put_contents(dirname($dir).'/.htaccess',"<IfModule php_module>\nphp_value upload_max_filesize 64M\nphp_value post_max_size 72M\n</IfModule>\n");
try{$pdo=new PDO('mysql:host='.$c['host'].';port='.(int)$c['port'].';dbname='.$c['database'].';charset=utf8mb4',$c['username'],$c['password'],[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);}
catch(PDOException $e){echo "Testdatenbank nicht erreichbar. Netzwerkfreigabe und Verbindung prüfen.\n";exit(1);}
file_put_contents($dir.'/private/config.php','<?php return '.var_export($c,true).';');
$key=bin2hex(random_bytes(32));$pass=bin2hex(random_bytes(20));foreach(schemaSteps() as $name=>$sql)$pdo->exec('CREATE TABLE `'.$c['prefix'].$name.'` ('.$sql.') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci');
$q=$pdo->prepare('INSERT INTO `'.$c['prefix'].'meta` (id,version,locked,maintenance,install_key) VALUES (1,1,1,0,?)');$q->execute([$key]);$q=$pdo->prepare('INSERT INTO `'.$c['prefix'].'users` (name,password,role) VALUES (?,?,?)');$q->execute(['Bildschirmtest',password_hash($pass,PASSWORD_DEFAULT),'admin']);
foreach(array_chunk(importDefinitions(),32) as $batch){$q=$pdo->prepare('INSERT INTO `'.$c['prefix'].'content` (kind,id,version,definition) VALUES '.implode(',',array_fill(0,count($batch),'(?,?,?,?)')));$q->execute(array_merge(...$batch));}
$s=smallGame(144,'normal');$q=$pdo->prepare('INSERT INTO `'.$c['prefix'].'games` (owner,state,version) VALUES (1,?,0)');$q->execute([json_encode($s)]);
file_put_contents($dir.'/private/installed.json',json_encode(['version'=>1]));file_put_contents($dir.'/private/setup-state.json',json_encode(['migration'=>1,'key'=>$key,'step'=>9,'target'=>'browser-fixture','complete'=>true]));file_put_contents($dir.'/private/browser-info.json',json_encode(['url'=>'http://localhost/epochalon/tmp/'.$tag.'/spiel/index.php','name'=>'Bildschirmtest','password'=>$pass,'tag'=>$tag]));file_put_contents($root.'/tmp/browser-fixture-path.txt',$dir.'/private/browser-info.json');echo 'Temporäre Browserinstallation: '.$tag."\n";
