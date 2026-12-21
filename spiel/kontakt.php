<?php
require __DIR__.'/private/bootstrap.php';
$manifest=json_decode(file_get_contents(__DIR__.'/assets/manifest.json'),true,512,JSON_THROW_ON_ERROR);$body='<p>Alle ausgelieferten Motive mit Inhalts-ID. Helle und dunkle Unterlagen zeigen Alpharänder und Schatten.</p><div class="asset-grid">';
foreach($manifest['assets'] as $a){$body.='<figure><div class="asset-light"><img src="assets/'.esc($a['file']).'" alt="'.esc($a['contentId']).'" loading="lazy"></div><div class="asset-dark"><img src="assets/'.esc($a['file']).'" alt="'.esc($a['contentId']).' auf dunklem Grund" loading="lazy"></div><figcaption>'.esc($a['key']).' · '.esc($a['width']).' × '.esc($a['height']).'</figcaption></figure>';}$body.='</div><a href="referenz.html">Referenzszene</a>';page('Grafikkontakt',$body);
