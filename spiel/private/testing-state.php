<?php
declare(strict_types=1);
function testLabel(mixed $value):string {
    if(!is_string($value)||!preg_match('/^[\p{L}\p{N} ._’\x{0027}()\/-]{1,60}$/uD',trim($value)))throw new RuntimeException('Testname: 1–60 Buchstaben, Zahlen, Leerzeichen oder einfache Satzzeichen.');
    return trim($value);
}
function validateTestState(array $s):void {
    if(!array_key_exists('test',$s))return;$t=$s['test'];
    if(!is_array($t)||($t['enabled']??null)!==true||($t['schema']??null)!==1||!is_bool($t['reveal']??null)||!is_int($t['sourceGame']??null)||$t['sourceGame']<0||!is_int($t['nextSnapshot']??null)||$t['nextSnapshot']<1||$t['nextSnapshot']>1000000)throw new RuntimeException('Testkennzeichnung ungültig.');
    testLabel($t['label']??null);$snapshots=$t['snapshots']??[];$log=$t['log']??[];
    if(!is_array($snapshots)||!array_is_list($snapshots)||count($snapshots)>2||!is_array($log)||!array_is_list($log)||count($log)>20)throw new RuntimeException('Testprüfpunkte oder Protokoll ungültig.');
    foreach($log as $entry)if(!is_int($entry['turn']??null)||$entry['turn']<1||!is_string($entry['operation']??null)||!preg_match('/^[a-zA-Z.]{1,32}$/D',$entry['operation']))throw new RuntimeException('Testprotokoll ungültig.');
    $ids=[];foreach($snapshots as $snapshot){
        if(!is_int($snapshot['id']??null)||$snapshot['id']<1||$snapshot['id']>=$t['nextSnapshot']||isset($ids[$snapshot['id']])||!is_array($snapshot['state']??null)||!empty($snapshot['state']['test']['snapshots'])||($snapshot['state']['test']['enabled']??false)!==true||($snapshot['state']['w']??null)!==$s['w']||($snapshot['state']['h']??null)!==$s['h'])throw new RuntimeException('Testprüfpunkt ungültig.');
        testLabel($snapshot['label']??null);$ids[$snapshot['id']]=true;validateGameState($snapshot['state']);
    }
}
