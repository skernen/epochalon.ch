<?php
declare(strict_types=1);
require __DIR__.'/private/versions.php';
header("Content-Security-Policy: default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'");header('X-Content-Type-Options: nosniff');header('Referrer-Policy: no-referrer');header('Cache-Control: no-cache');
if(!in_array($_SERVER['REQUEST_METHOD']??'GET',['GET','HEAD'],true)){http_response_code(405);header('Allow: GET, HEAD');exit('Nur lesender Zugriff erlaubt.');}
try{$releases=versionHistory();}catch(Throwable $e){http_response_code(503);header('Content-Type: text/plain; charset=utf-8');exit('Der Versionsverlauf ist derzeit nicht verfügbar. Bitte später erneut versuchen.');}
if(isset($_GET['format'])){if($_GET['format']!=='markdown'){http_response_code(400);exit('Unbekanntes Format.');}header('Content-Type: text/markdown; charset=utf-8');header('Content-Disposition: attachment; filename="Epochalon-Versionsverlauf.md"');echo versionMarkdown($releases);exit;}
header('Content-Type: text/html; charset=utf-8');
?><!doctype html>
<html lang="de-CH"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Versionsverlauf · Epochalon</title><meta name="description" content="Die Entwicklung von Epochalon: neue Funktionen, Verbesserungen und behobene Fehler nach Version."><link rel="icon" href="favicon.ico"><link rel="stylesheet" href="assets/versions.css?v=1"></head>
<body><main id="anfang"><header><a class="brand" href="../index.html"><img src="assets/brand/epochalon-logo-gold.png" alt="Epochalon"></a><nav aria-label="Seitennavigation"><a href="../index.html">Startseite</a><a href="index.php">Zum Spiel</a><a href="versionen.php?format=markdown">Als Markdown herunterladen</a></nav></header>
<h1>Versionsverlauf</h1><p class="intro">Neue Funktionen, Verbesserungen und behobene Fehler – die neueste Version steht zuerst.</p><p class="notice">Hier stehen die bisherigen Entwicklungsstände. Historische Einträge wurden aus den erhaltenen Projektberichten und Paketen rekonstruiert. Die visuelle Prüfung und die Abnahme auf dem Zielhosting sind separat dokumentiert.</p>
<nav class="version-index" aria-label="Version auswählen"><?php foreach($releases as $entry):?><a href="#<?=versionAnchor($entry['version'])?>"><?=htmlspecialchars(explode('-',$entry['version'],2)[0],ENT_QUOTES,'UTF-8')?></a><?php endforeach?></nav>
<?=versionArticles($releases)?><footer><p>Dieser Verlauf wird mit neuen Versionen ergänzt. Die Markdown-Ansicht enthält denselben Stand.</p><a href="../index.html">Zur Startseite</a></footer></main></body></html>
