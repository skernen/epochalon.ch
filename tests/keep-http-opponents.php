<?php
declare(strict_types=1);
// Einzelne Wirtschafts-/Transporttests entfernen die Starteinheiten absichtlich.
// Sie behalten hier lebende Gegner, damit keine unbeabsichtigte Weltherrschaft
// den eigentlichen Test vorzeitig beendet. Keine Sonderregel im Produktivcode.
function keepHttpOpponents(array &$s):void {
    $alive=livingCivilizations($s);
    foreach(array_keys($s['civs']) as $slot)if($slot>0&&!in_array($slot,$alive,true)){
        $s['units'][]=['id'=>$s['nextUnit']++,'owner'=>$slot,'type'=>'L2-Z2','x'=>30-$slot,'y'=>19,'mp'=>12,'hp'=>100,'experience'=>0,'job'=>null,'aboard'=>null,'route'=>[],'home'=>null];
    }
    reveal($s);
}
