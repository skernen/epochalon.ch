<?php
if(!preg_match('/^it[a-f0-9]{8}_$/D',$c['prefix']))throw new RuntimeException('Isolierte Testinstallation erforderlich.');
[$status,$body]=request('api.php?game='.$newWorldGame);$largeWorld=json_decode($body,true);ok($status===200&&$largeWorld['w']===160&&$largeWorld['h']===100&&$largeWorld['wrapX']===true,'HTTP: Neue Partie besitzt grosse zylindrische Welt');
$cs=smallGame(807);$cs['wrapX']=true;foreach($cs['tiles'] as &$t){$t['ground']='grass';$t['relief']=null;$t['vegetation']=null;$t['river']=false;$t['resource']=null;}unset($t);
foreach($cs['civs'] as &$civilization){$civilization['kind']='human';$civilization['active']='F';}unset($civilization);$cs['units'][0]['x']=0;$cs['units'][0]['y']=10;$cs['units'][0]['type']='T-Z1';hydrate($cs);reveal($cs);$cylinderGame=hvSave($cs);
[$status,$body]=request('api.php?game='.$cylinderGame);$cv=json_decode($body,true);ok($status===200&&$cv['tiles'][351]['ground']!=='unknown'&&$cv['wrapX']===true,'HTTP: Sicht verbindet gegenüberliegenden Rand');
[$status,$body]=request('api.php?game='.$cylinderGame.'&route=1&x=31&y=10');$preview=json_decode($body,true);ok($status===200&&$preview['path']===[351]&&$preview['version']===$cv['version'],'HTTP: Wegvorschau nimmt lesend den Nahtübergang');
[$cv,$cmd,$first]=hvPost($cylinderGame,$cv,'move',['unit'=>1,'dx'=>-1,'dy'=>0]);ok(array_column($cv['units'],null,'id')[1]['x']===31,'HTTP: Westschritt landet auf östlichem Rand');
[$status,$again]=request('api.php',json_encode($cmd),$csrf);ok($status===200&&$again===$first,'HTTP: Wiederholter Nahtschritt bucht nur einmal');
[$status,$body]=request('api.php?game='.$cylinderGame);ok($status===200&&json_decode($body,true)===$cv,'HTTP: Laden erhält kanonischen Nahtzustand');
$cylinderSnapshot=$pdo->query('SELECT state FROM `'.$c['prefix'].'games` WHERE id='.$cylinderGame)->fetchColumn();
function checkRestoredCylinder():void {
 global $cylinderGame,$newWorldGame;
 [$status,$body]=request('api.php?game='.$cylinderGame);$view=json_decode($body,true);ok($status===200&&$view['wrapX']===true&&array_column($view['units'],null,'id')[1]['x']===31,'Wiederherstellung erhält Zylindertopologie und Position am Rand');
 [$status,$body]=request('api.php?game='.$newWorldGame);$view=json_decode($body,true);ok($status===200&&$view['wrapX']===true&&$view['w']===160&&$view['h']===100,'Wiederherstellung erhält vollständige grosse Standardwelt');
}
