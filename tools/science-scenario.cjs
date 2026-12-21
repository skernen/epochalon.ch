const fs=require('fs');let s=fs.readFileSync('tests/future-scenario.php','utf8');s=s.replace("createGame(2027,'easy',[])","createGame(2027,'easy',['science'])");
const at="        echo 'Frische Partie nur mit Spielbefehlen:";const begin=s.indexOf(at);if(begin<0)throw Error('Scenario completion missing');const end=s.indexOf('exit;',begin)+5;
const finish=`        $researchEnd=$finished;$spaceStart=$s['turn'];
        while($s['cities'][0]['pendingBuilds'])$s=command($s,0,'cancelQueued',['city'=>1,'index'=>0]);
        if($s['cities'][0]['queue'])$s=command($s,0,'cancelBuild',['city'=>1]);
        $s=command($s,0,'startSpaceProject',['city'=>1]);
        for($launchTurn=0;$launchTurn<100&&!$s['victory']['result'];$launchTurn++){$s=command($s,0,'beginTurn',[]);while($s['phase']==='ai')$s=command($s,0,'continueTurn',[]);}
        if(($s['victory']['result']['winner']??null)!==0||($s['victory']['result']['type']??null)!=='science')throw new RuntimeException('Forschungsstation aus frischer Partie nicht als Wissenschaftssieg abgeschlossen.');
        $result=$s['victory']['result'];$s=command($s,0,'continueGame',[]);$s=command($s,0,'beginTurn',[]);while($s['phase']==='ai')$s=command($s,0,'continueTurn',[]);
        if($s['victory']['result']!==$result)throw new RuntimeException('Fortsetzung überschreibt Sieg.');
        echo 'Wissenschaftssieg aus frischer Partie: Seed 2027, Einsteiger, zwei KI; 130 Entdeckungen bis Runde '.$researchEnd.', Projektstart '.$spaceStart.', Raumstation und Sieg Runde '.$result['turn'].', freiwillig weiter bis Runde '.$s['turn'].".\\n";exit;`;
s=s.slice(0,begin)+finish+s.slice(end);fs.writeFileSync('tests/science-scenario.php',s);
