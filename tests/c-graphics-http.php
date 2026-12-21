<?php
$gameSnapshot=$pdo->query('SELECT id,owner,version,state,archived FROM `'.$c['prefix'].'games` ORDER BY id')->fetchAll(PDO::FETCH_ASSOC);
[$status,$body]=request('graphics.php');ok($status===200&&str_contains($body,'data-graphics-test="1"')&&str_contains($body,'200 × 120'),'Administrativer Grafiktest ist im Upload-Paket enthalten');
[$status,$body]=request('graphics.php?world=1');$graphicsWorld=json_decode($body,true);ok($status===200&&$graphicsWorld['w']===200&&$graphicsWorld['h']===120&&count($graphicsWorld['tiles'])===24000&&$graphicsWorld['tiles'][23999]['x']===199&&$graphicsWorld['tiles'][23999]['y']===119,'200-mal-120-Testwelt wird ohne Entwicklungsdateien erzeugt');
ok($pdo->query('SELECT id,owner,version,state,archived FROM `'.$c['prefix'].'games` ORDER BY id')->fetchAll(PDO::FETCH_ASSOC)===$gameSnapshot,'Grafikdiagnose verändert keine gespeicherten Partien');
[$status,$body]=request('referenz.html');ok($status===200&&str_contains($body,'captureScene')&&str_contains($body,'value="0.25"')&&str_contains($body,'value="2"'),'Referenzszene bietet drei feste Zoomstufen und Bildexport');
unset($graphicsWorld,$gameSnapshot);
