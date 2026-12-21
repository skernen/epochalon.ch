<?php
declare(strict_types=1);
function catalog(): array {
    static $data; return $data ??= json_decode(file_get_contents(__DIR__.'/Epochalon-Entdeckungsbaum.json'), true, 512, JSON_THROW_ON_ERROR);
}
function effects(): array { static $data;return $data??=json_decode(file_get_contents(__DIR__.'/Epochalon-Forschungsfolgen.json'), true, 512, JSON_THROW_ON_ERROR); }
function choices(array $done, bool $scenario=false): array {
    if($scenario)require_once __DIR__.'/rules.php';
    $implemented=$scenario?implementedResearch():null;
    return array_values(array_filter(catalog()['nodes'], fn($n)=>!in_array($n['id'],$done,true) && !array_diff($n['needs'],$done) && (!$scenario || in_array($n['id'],$implemented,true))));
}
function implementedResearch(): array {
    $rules=gameRules();$ids=[];foreach(effects()['effects'] as $e)if(!array_diff(array_column($e['unlocks'],'id'),array_keys($rules)))$ids[]=$e['id'];return $ids;
}
function validateContent(): array {
    $c=catalog(); $e=effects(); $nodes=array_column($c['nodes'],null,'id');
    if(($c['maxChoices']??null)!==8||($c['maxActivePerCivilization']??null)!==1)throw new RuntimeException('Forschung benötigt höchstens acht Optionen und genau einen aktiven Auftrag.');
    $effectIds=array_column($e['effects'],'id');if(count(array_unique($effectIds))!==count($effectIds)||array_diff(array_keys($nodes),$effectIds)||array_diff($effectIds,array_keys($nodes)))throw new RuntimeException('Forschungsfolgen müssen jeder Entdeckung genau einmal zugeordnet sein.');
    if(count($nodes)!==count($c['nodes']) || $e['researchVersion']!==$c['version']) throw new RuntimeException('Doppelte ID oder Versionsfehler.');
    $anc=[]; $vis=[];
    $walk=function($id) use (&$walk,&$anc,&$vis,$nodes) {
        if(isset($anc[$id])) return $anc[$id];
        if(isset($vis[$id]) || !isset($nodes[$id])) throw new RuntimeException('Zyklus oder ungültige Referenz.');
        $vis[$id]=true; $all=[];
        foreach($nodes[$id]['needs'] as $p) { $all[$p]=true; $all += $walk($p); }
        unset($vis[$id]); return $anc[$id]=$all;
    };
    foreach($nodes as $id=>$n) { if(($n['branch']!==null&&!isset($c['branches'][$n['branch']])) || ($n['era']!==null&&!in_array($n['era'],$c['eras'],true))) throw new RuntimeException('Zweig oder Epoche ungültig.'); if(count(array_unique($n['needs']))!==count($n['needs'])) throw new RuntimeException('Doppelte Voraussetzung.'); $walk($id); }
    $match=[];
    $augment=function($u,&$seen) use (&$augment,&$match,$anc) {
        foreach($anc[$u] as $v=>$_) if(!isset($seen[$v])) { $seen[$v]=true; if(!isset($match[$v]) || $augment($match[$v],$seen)) { $match[$v]=$u; return true; } } return false;
    };
    foreach($nodes as $id=>$_) { $seen=[]; $augment($id,$seen); }
    $width=count($nodes)-count($match); if($width>$c['maxChoices']) throw new RuntimeException('Zu breite Forschungsauswahl.');
    foreach($c['examples'] as $ex) { $a=array_column(choices($ex['completed']),'id'); $b=$ex['available']; sort($a);sort($b);if($a!==$b) throw new RuntimeException('Forschungsbeispiel fehlerhaft.'); }
    $objects=[]; $types=[]; $replacements=0;
    foreach($e['effects'] as $eff) { if(!isset($nodes[$eff['id']])) throw new RuntimeException('Unbekannter Effekt.'); foreach($eff['unlocks'] as $u) { if(isset($objects[$u['id']]) || $u['researchId']!==$eff['id']) throw new RuntimeException('Objektverknüpfung fehlerhaft.'); $objects[$u['id']]=$u; $types[$u['type']]=($types[$u['type']]??0)+1; } }
    foreach($objects as $u) { if($u['replaces'])$replacements++;$seen=[]; $p=$u; while($p['replaces']) { if(isset($seen[$p['id']]) || !isset($objects[$p['replaces']])) throw new RuntimeException('Ablösungskette fehlerhaft.'); $seen[$p['id']]=true; $p=$objects[$p['replaces']]; } }
    return ['discoveries'=>count($nodes),'unlocks'=>count($objects),'replacements'=>$replacements,'types'=>$types,'width'=>$width,'examples'=>count($c['examples'])];
}
