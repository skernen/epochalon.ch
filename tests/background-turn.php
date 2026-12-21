<?php
declare(strict_types=1);
require __DIR__.'/../spiel/private/engine.php';require __DIR__.'/../spiel/private/turn-processing.php';
$checks=0;
function bgOk(bool $ok,string $label):void{global $checks;if(!$ok)throw new RuntimeException($label);$checks++;}
class TurnStore {
 public array $games=[],$receipts=[];public int $commits=0,$prepares=0,$fullReads=0,$metadataReads=0;public ?int $failAt=null;public mixed $beforeBegin=null;private ?array $snapshot=null;
 function prepare(string $sql):TurnStatement{$this->prepares++;return new TurnStatement($sql);}
 function beginTransaction():void{if($this->failAt===$this->commits)throw new RuntimeException('Simulierter Prozessabbruch');if($this->beforeBegin)($this->beforeBegin)($this);$this->snapshot=[$this->games,$this->receipts];}
 function commit():void{$this->snapshot=null;$this->commits++;}
 function rollBack():void{[$this->games,$this->receipts]=$this->snapshot;$this->snapshot=null;}
 function inTransaction():bool{return $this->snapshot!==null;}
}
class TurnResult {function __construct(private mixed $value){}function fetch(int $mode):mixed{return $this->value;}function fetchColumn():mixed{return $this->value;}}
class TurnStatement {private TurnResult $result;function __construct(private string $sql){}function closeCursor():void{}function execute(array $p):void{$this->result=query($this->sql,$p);}function fetch(int $mode):mixed{return $this->result->fetch($mode);}function fetchColumn():mixed{return $this->result->fetchColumn();}}
$store=new TurnStore();function db():TurnStore{global $store;return $store;}function table(string $name):string{return $name;}
function query(string $sql,array $p=[]):TurnResult{
 $db=db();$value=false;
 if(str_starts_with($sql,'SELECT * FROM games')||str_starts_with($sql,'SELECT version,archived,SHA2(state,256) AS state_hash FROM games')){$full=str_starts_with($sql,'SELECT *');if($full)$db->fullReads++;else $db->metadataReads++;$g=$db->games[$p[0]]??null;$value=$g&&$g['owner']===$p[1]?($full?$g:array_intersect_key($g,array_flip(['version','archived']))+['state_hash'=>hash('sha256',$g['state'])]):false;}
 elseif(str_starts_with($sql,'SELECT receipt'))$value=$db->receipts[$p[0]][$p[1]]??false;
 elseif(str_starts_with($sql,'UPDATE games')){$db->games[$p[2]]['state']=$p[0];$db->games[$p[2]]['version']=$p[1];}
 elseif(str_starts_with($sql,'INSERT INTO commands')){if(isset($db->receipts[$p[0]][$p[1]]))throw new RuntimeException('Doppelte Quittung');$db->receipts[$p[0]][$p[1]]=$p[2];}
 else throw new RuntimeException('Unerwartete Abfrage');return new TurnResult($value);
}
foreach([19,2027,9081] as $seed){
 $s=createGame($seed,'normal',['w'=>32,'h'=>20,'wrapX'=>true]);$s['civs'][0]['active']='F';$s=command($s,0,'beginTurn',[]);$expected=copyGameState($s);for($i=0;$expected['phase']==='ai';$i++)$expected=command($expected,0,'continueTurn',[]);
 $store=new TurnStore();$store->games[1]=['owner'=>7,'archived'=>0,'state'=>json_encode($s),'version'=>$s['version']];
 $p=['game'=>1,'commandId'=>'background-command-2027','version'=>$s['version']];
 $store->failAt=1;try{processBackgroundTurn(['id'=>7],$p);throw new LogicException('Abbruch erwartet');}catch(RuntimeException $e){bgOk($e->getMessage()==='Simulierter Prozessabbruch','Abbruch nach erstem gespeicherten KI-Zug');}
 bgOk($store->games[1]['version']>$s['version']&&json_decode($store->games[1]['state'],true)['turnJob']['nextAi']===2,'Genau ein fortsetzbarer Prüfpunkt gespeichert');
 $store->failAt=null;$result=processBackgroundTurn(['id'=>7],$p);bgOk(json_decode($store->games[1]['state'],true)===json_decode(json_encode($expected),true),'Ergebnis nach Wiederaufnahme identisch zu alten Teilschritten');
 bgOk($result===playerView($expected),'Vollständige Endansicht identisch');bgOk(count($store->receipts[1])===3,'Genau eine Quittung pro Teilschritt');
 $receipts=array_map(fn($r)=>json_decode($r,true),array_values($store->receipts[1]));bgOk(!isset($receipts[0]['tiles'],$receipts[1]['tiles'])&&isset($receipts[2]['tiles']),'Nur Abschluss enthält Kartendaten');
 $before=$store->games;$again=processBackgroundTurn(['id'=>7],$p);bgOk($result===$again&&$store->games===$before,'Wiederholung bucht keine Runde doppelt');
 $store->games[1]['version']++;$newer=$store->games;bgOk(processBackgroundTurn(['id'=>7],$p)===$result&&$store->games===$newer,'Alte Quittung bleibt auch nach neueren Befehlen idempotent');
 foreach([['id'=>8],['id'=>7]] as $user){$bad=$p;$bad['commandId']='neuer-hintergrundauftrag';try{processBackgroundTurn($user,$bad);throw new LogicException('Ablehnung erwartet');}catch(RuntimeException $e){if($store->inTransaction())$store->rollBack();bgOk($store->games===$newer,'Fremdzug oder veraltete Version verändert nichts');}}
}
$s=createGame(2027,'normal',['w'=>32,'h'=>20]);$s['civs'][0]['active']='F';$s=command($s,0,'beginTurn',[]);
$p=['game'=>1,'commandId'=>'vorbereitete-abfragen-2027','version'=>$s['version']];
$setup=function()use($s):void{global $store;$store=new TurnStore();$store->games[1]=['owner'=>7,'archived'=>0,'state'=>json_encode($s),'version'=>$s['version']];};
$setup();processBackgroundTurn(['id'=>7],$p);bgOk($store->prepares===5&&$store->fullReads===1&&$store->metadataReads===2,'Nur fünf SQL-Vorbereitungen und ein vollständiger Zustandsabruf pro Runde');
$setup();$store->beforeBegin=function($db){if($db->commits===1){$db->games[1]['version']++;$db->beforeBegin=null;}};
try{processBackgroundTurn(['id'=>7],$p);throw new LogicException('Konflikt erwartet');}catch(RuntimeException $e){if($store->inTransaction())$store->rollBack();bgOk($store->commits===1&&str_contains($e->getMessage(),'geändert'),'Parallele Zustandsänderung stoppt Verwendung des lokalen Zustands');}
$setup();$changed=null;$store->beforeBegin=function($db)use(&$changed){if($db->commits===1){$changed=json_decode($db->games[1]['state'],true);$changed['civs'][0]['money']+=99;$db->games[1]['state']=json_encode($changed);$db->beforeBegin=null;}};
processBackgroundTurn(['id'=>7],$p);while($changed['phase']==='ai')$changed=command($changed,0,'continueTurn',[]);bgOk(json_decode($store->games[1]['state'],true)===json_decode(json_encode($changed),true)&&$store->fullReads===2,'Geänderter Zustand mit gleicher Version wird durch Hashprüfung neu geladen');
echo $checks." Hintergrund-/Prüfpunktprüfungen bestanden.\n";
