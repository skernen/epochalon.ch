<?php
require __DIR__.'/../spiel/private/mail-service.php';
$c=['enabled'=>true,'host'=>'smtp.example.test','port'=>587,'encryption'=>'starttls','username'=>'test','password'=>'never-sent','from_email'=>'epochalon@example.test','from_name'=>'Epochalon','system_to'=>'admin@example.test','timeout'=>8];
$m=createSystemMailer($c);if($m->SMTPSecure!=='tls'||!$m->SMTPAuth||$m->SMTPDebug!==0||!$m->SMTPOptions['ssl']['verify_peer']||!$m->SMTPOptions['ssl']['verify_peer_name']||$m->SMTPOptions['ssl']['allow_self_signed'])throw new RuntimeException('SMTP-Sicherheitsvorgaben verletzt.');
foreach(['none',''] as $bad){try{createSystemMailer(array_replace($c,['encryption'=>$bad]));throw new LogicException('Unsicherer Versand erlaubt.');}catch(RuntimeException $e){}}
try{createSystemMailer(array_replace($c,['from_email'=>"test@example.test\r\nBcc: bad@example.test"]));throw new LogicException('Header-Injection erlaubt.');}catch(RuntimeException $e){}
setEpochalonMail($m,'SMTP-Test','Text mit <script> und & Zeichen.','Adresse bestätigen','https://example.test/spiel/verify.php#token='.str_repeat('a',64));
if(!str_contains($m->Body,'cid:epochalon-logo')||!str_contains($m->Body,'#f1e8cf')||str_contains($m->Body,'<script>')||!str_contains($m->Body,'&lt;script&gt;')||!str_contains($m->AltBody,'https://example.test/spiel/verify.php#token='))throw new RuntimeException('Epochalon-Vorlage oder Textalternative fehlerhaft.');
if(!$m->preSend()||!str_contains($m->getSentMIMEMessage(),'multipart/alternative')||!str_contains($m->getSentMIMEMessage(),'Content-ID: <epochalon-logo>'))throw new RuntimeException('HTML, Textalternative und eingebettetes Logo fehlen in der MIME-Mail.');
require_once __DIR__.'/../spiel/private/registration.php';
$_SERVER['SCRIPT_NAME']='/anderer/ordner/register.php';$_SERVER['HTTP_HOST']='angreifer.example';
if(registrationBaseUrl($c)!=='https://example.test/anderer/ordner/')throw new RuntimeException('Host-Header beeinflusst Bestätigungsadresse.');
foreach(['http://example.test/spiel/','https://user@example.test/','https://example.test/?next=bad','https://example.test/#bad'] as $base){$rejected=false;try{registrationBaseUrl($c+['public_url'=>$base]);}catch(RuntimeException $e){$rejected=true;}if(!$rejected)throw new RuntimeException('Unsichere öffentliche Adresse erlaubt.');}
if(registrationBaseUrl($c+['public_url'=>'https://spiel.example.test/test/'])!=='https://spiel.example.test/test/')throw new RuntimeException('Explizite öffentliche Adresse ignoriert.');
echo "PHPMailer geladen; TLS, Authentifizierung, Zertifikatsprüfung und Headerprüfung bestanden. Keine Nachricht versandt.\n";
