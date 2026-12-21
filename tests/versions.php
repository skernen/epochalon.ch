<?php
declare(strict_types=1);
require __DIR__.'/../spiel/private/versions.php';
$checks=0;function verOk(bool $v,string $label):void{global $checks;if(!$v)throw new RuntimeException($label);$checks++;}
$releases=versionHistory();verOk(count($releases)>=32&&in_array('0.16.2-versionsverlauf',array_column($releases,'version'),true),'Bisherige Versionen und Eintrag zur Verlaufseinführung vorhanden');
verOk(file_get_contents(__DIR__.'/../VERSIONSVERLAUF.md')===versionMarkdown($releases),'Markdown-Datei entspricht zentralen Versionsdaten');
$html=versionArticles($releases);$anchors=[];foreach($releases as $entry){$id=versionAnchor($entry['version']);verOk(!isset($anchors[$id])&&str_contains($html,'id="'.$id.'"'),'Eindeutiger stabiler Anker');$anchors[$id]=true;verOk(str_contains($html,htmlspecialchars($entry['title'],ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8')),'Überschrift enthalten');foreach($entry['changes'] as $change)verOk(str_contains($html,htmlspecialchars($change,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8')),'Änderung enthalten');}
$injected=$releases[0];$injected['title']='<script>alert("x")</script>';$injected['changes']=['<img src=x onerror=alert(1)>'];$safe=versionArticles([$injected]);verOk(!str_contains($safe,'<script>')&&!str_contains($safe,'<img src=x')&&str_contains($safe,'&lt;script&gt;'),'Texte werden HTML-kodiert');
verOk(!str_contains(versionMarkdown([$injected]),'<script>'),'Markdown-Download enthält kein ausführbares Roh-HTML');
$tmp=tempnam(sys_get_temp_dir(),'epochalon-versions-');
try{
 foreach(['duplicate','order','date','empty','locale','newline','invalidjson'] as $case){$data=['schema'=>1,'locale'=>'de-CH','releases'=>$releases];
  if($case==='duplicate')$data['releases'][]=$releases[0];if($case==='order')$data['releases']=array_reverse($releases);if($case==='date')$data['releases'][0]['date']='2026-02-31';if($case==='empty')$data['releases'][0]['changes']=[];if($case==='locale')$data['locale']='en';if($case==='newline')$data['releases'][0]['title']="Titel\n## Fremder Abschnitt";
  file_put_contents($tmp,$case==='invalidjson'?'{':json_encode($data));$rejected=false;try{versionHistory($tmp);}catch(RuntimeException|JsonException $e){$rejected=true;}verOk($rejected,'Ungültige Daten abgewiesen: '.$case);
 }
 $future=$releases[0];$numbers=explode('.',explode('-',$future['version'],2)[0]);$numbers[2]=(string)((int)$numbers[2]+1);$future['version']=implode('.',$numbers).'-beispiel';$future['date']=(new DateTimeImmutable($future['date']))->modify('+1 day')->format('Y-m-d');$future['title']='Nächste Version';file_put_contents($tmp,json_encode(['schema'=>1,'locale'=>'de-CH','releases'=>[$future,...$releases]]));$updated=versionHistory($tmp);verOk($updated[0]['version']===$future['version']&&str_contains(versionArticles($updated),'Nächste Version'),'Neuer Eintrag ohne Rendereränderung sichtbar');
}finally{unlink($tmp);}
$index=file_get_contents(__DIR__.'/../index.html');verOk(str_contains($index,'href="spiel/versionen.php"')&&str_contains($index,'Q1 2027')&&!str_contains($index,'<?php'),'Öffentliche Startseite verlinkt Verlauf und bleibt eigenständig');
$page=file_get_contents(__DIR__.'/../spiel/versionen.php');verOk(!str_contains($page,'bootstrap.php')&&!str_contains($page,'config.php')&&!str_contains($page,'user()'),'Verlauf benötigt weder Datenbank noch Sitzung');
verOk(str_contains(file_get_contents(__DIR__.'/../spiel/index.php'),'href="versionen.php"'),'Verlauf im Spiel erreichbar');
echo "$checks Versionsverlaufsprüfungen bestanden.\n";
