<?php
declare(strict_types=1);
// Inhaltsprüfungen mit künstlich entfernten Gegnern spielen nach einem echten Sieg
// ausdrücklich weiter. Die eigentlichen Siegtests treffen diese Wahl selbst.
function continueContentFixture(array $s):array {
    $roundReport=$s['report'];
    foreach($s['civs'] as $slot=>$c)if(victoryPaused($s,$slot))$s=command($s,$slot,'continueGame',[]);
    // Der zusätzliche Testbefehl leert den Bericht; die Inhaltsprüfung beurteilt
    // weiterhin die Meldungen der gerade untersuchten Runde.
    $s['report']=$roundReport;
    return $s;
}
