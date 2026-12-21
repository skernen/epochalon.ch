<?php
declare(strict_types=1);
require_once __DIR__.'/vendor/phpmailer/Exception.php';
require_once __DIR__.'/vendor/phpmailer/SMTP.php';
require_once __DIR__.'/vendor/phpmailer/PHPMailer.php';

function mailConfiguration(): array {return is_file(__DIR__.'/mail.php')?(require __DIR__.'/mail.php'):['enabled'=>false];}
function createSystemMailer(array $c,?string $recipient=null): PHPMailer\PHPMailer\PHPMailer {
    if(!extension_loaded('openssl'))throw new RuntimeException('PHP OpenSSL wird für SMTP benötigt.');
    if(!is_string($c['host']??null)||!preg_match('/^[a-zA-Z0-9.-]{1,253}$/D',$c['host'])||!is_int($c['port']??null)||$c['port']<1||$c['port']>65535||!in_array($c['encryption']??'', ['starttls','smtps'],true))throw new RuntimeException('SMTP-Host, Port oder Verschlüsselung ungültig.');
    $recipient??=$c['system_to']??'';
    foreach([$c['from_email']??null,$recipient] as $address)if(!is_string($address)||!filter_var($address,FILTER_VALIDATE_EMAIL)||preg_match('/[\r\n]/',$address))throw new RuntimeException('SMTP-Mailadresse ungültig.');
    if(!is_string($c['username']??null)||$c['username']===''||!is_string($c['password']??null)||$c['password']===''||preg_match('/[\r\n]/',$c['from_name']??''))throw new RuntimeException('SMTP-Zugangsdaten oder Absendername ungültig.');
    $m=new PHPMailer\PHPMailer\PHPMailer(true);$m->isSMTP();$m->Host=$c['host'];$m->Port=$c['port'];$m->SMTPAuth=true;$m->Username=$c['username'];$m->Password=$c['password'];
    $m->SMTPSecure=$c['encryption']==='smtps'?PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_SMTPS:PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_STARTTLS;
    $m->SMTPAutoTLS=false;$m->SMTPDebug=0;$m->Timeout=max(2,min(15,(int)($c['timeout']??8)));$m->Timelimit=$m->Timeout;
    $m->SMTPOptions=['ssl'=>['verify_peer'=>true,'verify_peer_name'=>true,'allow_self_signed'=>false]];
    $m->CharSet='UTF-8';$m->Encoding='base64';$m->XMailer='';$m->setFrom($c['from_email'],$c['from_name']??'Epochalon');$m->addAddress($recipient);
    return $m;
}
function setEpochalonMail(PHPMailer\PHPMailer\PHPMailer $m,string $title,string $text,?string $button=null,?string $url=null): void {
    $escape=static fn(string $v):string=>htmlspecialchars($v,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
    if($url!==null&&(!filter_var($url,FILTER_VALIDATE_URL)||!in_array(parse_url($url,PHP_URL_SCHEME),['https','http'],true)||preg_match('/[\r\n]/',$url)))throw new RuntimeException('Ungültiger E-Mail-Link.');
    $m->Subject='Epochalon: '.$title;$m->isHTML(true);
    $logo=dirname(__DIR__).'/assets/brand/epochalon-logo-gold.png';
    $brand='<span style="font-family:Georgia,serif;font-size:32px;letter-spacing:3px;color:#dfc483">EPOCHALON</span>';
    if(is_file($logo)){$m->addEmbeddedImage($logo,'epochalon-logo','epochalon.png','base64','image/png');$brand='<img src="cid:epochalon-logo" alt="Epochalon" width="260" style="display:block;width:260px;max-width:100%;height:auto;border:0">';}
    $action=$url===null?'':'<p style="margin:28px 0"><a href="'.$escape($url).'" style="display:inline-block;background:#244c46;color:#fff3cf;padding:14px 22px;border:1px solid #b79854;border-radius:6px;text-decoration:none;font-weight:bold">'.$escape($button??'Öffnen').'</a></p><p style="font-size:12px;overflow-wrap:anywhere">Falls die Schaltfläche nicht funktioniert, kopiere diesen Link:<br><a style="color:#244c46" href="'.$escape($url).'">'.$escape($url).'</a></p>';
    $m->Body='<!doctype html><html lang="de-CH"><meta charset="utf-8"><body style="margin:0;background:#162d32;color:#302c22;font-family:Arial,sans-serif"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#162d32"><tr><td align="center" style="padding:28px 12px"><table role="presentation" width="600" cellspacing="0" cellpadding="0" style="width:100%;max-width:600px;border:1px solid #b79854"><tr><td style="background:#162d32;padding:28px">'.$brand.'<p style="color:#dfc483;font-family:Georgia,serif;margin-bottom:0">Eine Siedlung. Eine unbekannte Welt. Deine Geschichte.</p></td></tr><tr><td style="background:#f1e8cf;padding:30px"><h1 style="font-family:Georgia,serif;font-size:25px;color:#244c46">'.$escape($title).'</h1><div style="line-height:1.65">'.nl2br($escape($text)).'</div>'.$action.'</td></tr><tr><td style="background:#213b3d;color:#dfc483;padding:20px;font-size:12px;line-height:1.6">Epochalon · Automatische Nachricht<br>Bitte antworte nicht auf diese E-Mail.</td></tr></table></td></tr></table></body></html>';
    $m->AltBody=$title."\n\n".$text.($url===null?'':"\n\n".($button??'Öffnen').":\n".$url)."\n\nEpochalon · Automatische Nachricht";
}
function sendSystemMail(string $event,int $target=0): bool {
    try {
        $c=mailConfiguration();if(($c['enabled']??false)!==true)return false;
        $allowed=['test','installation.complete','user.create','user.role','user.status','user.revoke','profile.password','profile.name','reset.issue','reset.consume','admin.recovery','backup.restore','maintenance.toggle','maintenance.start','maintenance.stop'];
        if(!in_array($event,$allowed,true))return false;
        $labels=['test'=>'SMTP-Test','installation.complete'=>'Installation abgeschlossen','user.create'=>'Konto erstellt','user.role'=>'Kontorolle geändert','user.status'=>'Kontostatus geändert','user.revoke'=>'Sitzungen widerrufen','profile.password'=>'Passwort geändert','profile.name'=>'Profilname geändert','reset.issue'=>'Passwortzurücksetzung vorbereitet','reset.consume'=>'Passwort zurückgesetzt','admin.recovery'=>'Administratorzugang wiederhergestellt','backup.restore'=>'Sicherung wiederhergestellt','maintenance.toggle'=>'Wartungsmodus geändert','maintenance.start'=>'Wartung eingeschaltet','maintenance.stop'=>'Wartung ausgeschaltet'];
        $m=createSystemMailer($c);setEpochalonMail($m,$labels[$event],"Ereignis: ".$labels[$event]."\nKonto-ID: ".$target."\nZeit (UTC): ".gmdate('Y-m-d H:i:s')."\n\nDiese Nachricht enthält keine Zugangsdaten, Reset-Codes oder Spielstände.");
        return $m->send();
    }catch(Throwable $e){return false;} // Keine Serverantworten oder SMTP-Geheimnisse in Logs/HTML.
}
function scheduleSystemMail(int $auditId,string $event,int $actor,int $target): void {
    register_shutdown_function(static function()use($auditId,$event,$actor,$target){
        try {if(db()->inTransaction())return;$row=query('SELECT action,actor FROM '.table('audit').' WHERE id=?',[$auditId])->fetch(PDO::FETCH_ASSOC);if($row&&$row['action']===$event.':'.$target&&(int)$row['actor']===$actor)sendSystemMail($event,$target);}catch(Throwable $e){}
    });
}
