<?php
declare(strict_types=1);
$root=dirname(__DIR__);$mode=$argv[1]??'profile';$scenario=$argv[2]??'early';$output=$argv[3]??null;
$source=$argv[4]??$root.'/spiel/private';
if(!in_array($mode,['profile','measure'],true)||!in_array($scenario,['early','late'],true))throw new RuntimeException('Profilparameter ungültig.');
$dir=$root.'/tmp/performance-'.bin2hex(random_bytes(5));mkdir($dir,0700,true);
$names=['command','hydrate','reveal','playerView','aiOrders','aiKnownWorld','aiNetworkPlan','aiBuildPath','aiBuildTree','routeTo','powerSnapshot','informationPower','powerCanServe','connectedTiles','localResourceAccess','resourceAccess','buildOptions','unitActions','aiStrategicOrders','advanceTurn','economy','stagedTurn'];
foreach(new DirectoryIterator($source) as $f){if(!$f->isFile()||!preg_match('/\.(php|json)$/D',$f->getFilename())||in_array($f->getFilename(),['config.php','mail.php','installed.json','setup-state.json','package-manifest.json'],true))continue;$text=file_get_contents($f->getPathname());
 if($mode==='profile'&&str_ends_with($f->getFilename(),'.php')){
  $tokens=token_get_all($text);$result='';$level=0;$pending=null;$closing=[];
  foreach($tokens as $i=>$token){if(is_array($token)){
    if($token[0]===T_FUNCTION){$pending=null;for($j=$i+1;$j<count($tokens);$j++){if(is_array($tokens[$j])&&$tokens[$j][0]===T_WHITESPACE)continue;if(is_array($tokens[$j])&&$tokens[$j][0]===T_STRING)$pending=$tokens[$j][1];break;}}
    if(in_array($token[0],[T_CURLY_OPEN,T_DOLLAR_OPEN_CURLY_BRACES],true))$level++;$result.=$token[1];
   }else{
    if($token==='{'){$level++;$result.='{';if($pending!==null&&in_array($pending,$names,true)){$closing[$level]=$pending;$result.='$__epochalonPerfStart=hrtime(true);try{';}$pending=null;}
    elseif($token==='}') {if(isset($closing[$level])){$name=$closing[$level];$result.='}finally{$GLOBALS["perf"]["'.$name.'"]["calls"]=($GLOBALS["perf"]["'.$name.'"]["calls"]??0)+1;$GLOBALS["perf"]["'.$name.'"]["ns"]=($GLOBALS["perf"]["'.$name.'"]["ns"]??0)+hrtime(true)-$__epochalonPerfStart;}';unset($closing[$level]);}$level--;$result.='}';}
    else $result.=$token;
   }
  }$text=$result;
 }
 file_put_contents($dir.'/'.$f->getFilename(),$text);
}
require $dir.'/testing.php';
$s=createGame(2027);foreach([0,1,2] as $slot)$s=command($s,$slot,'found',['unit'=>$slot+1]);
if($scenario==='late'){
 foreach([0,1,2] as $slot)testGrantResearch($s,$slot,implementedResearch());
 foreach($s['cities'] as &$city){$city['population']=8;$city['food']=100;$city['buildings']=['B16-B1','H12-B1','W16-B1','B12-B2','W13-B2','G12-B1'];$slot=$city['owner'];
  foreach(neighbourKeys($s,$city['x'],$city['y']) as $key){$s['tiles'][$key]['ground']='grass';$s['tiles'][$key]['relief']=null;$s['tiles'][$key]['river']=false;$s['tiles'][$key]['owner']=$slot;$s['tiles'][$key]['road']=true;$s['tiles'][$key]['improvements']=['B3-I1'];}
  for($i=0;$i<8;$i++)$s['units'][]=['id'=>$s['nextUnit']++,'owner'=>$slot,'type'=>$i<5?'L15-Z1':'M12-M2','x'=>$city['x'],'y'=>$city['y'],'mp'=>12,'hp'=>100,'experience'=>0,'job'=>null,'route'=>[],'aboard'=>null,'home'=>$city['id']];
 }unset($city);foreach($s['civs'] as &$c){$c['money']=10000;$c['seen']=array_fill(0,count($s['tiles']),true);$c['memory']=$s['tiles'];}unset($c);
}else{foreach($s['civs'] as &$c)$c['active']='F';unset($c);foreach($s['cities'] as $city)$s['units'][]=['id'=>$s['nextUnit']++,'owner'=>$city['owner'],'type'=>'T-Z1','x'=>$city['x'],'y'=>$city['y'],'mp'=>12,'hp'=>100,'experience'=>0,'job'=>null,'route'=>[],'aboard'=>null,'home'=>$city['id']];}
hydrate($s);reveal($s);$GLOBALS['perf']=[];$measurements=[];
$run=function(string $label,callable $fn)use(&$measurements){$start=hrtime(true);$result=$fn();$measurements[$label]=round((hrtime(true)-$start)/1e6,3);return $result;};
$view=$run('playerView',fn()=>playerView($s));$u=array_values(array_filter($s['units'],fn($u)=>$u['owner']===0))[0];
$changed=$run('playerCommand',fn()=>command($s,0,'wait',['unit'=>$u['id']]));
$ai=$run('computerTurn',function()use($s){aiOrders($s,1);return $s;});
$round=$run('round',fn()=>command($s,0,'turn',[]));
$run('stateEncode',fn()=>json_encode($round,JSON_THROW_ON_ERROR));$run('viewEncode',fn()=>json_encode($view,JSON_THROW_ON_ERROR));
$functions=$GLOBALS['perf'];uasort($functions,fn($a,$b)=>$b['ns']<=>$a['ns']);foreach($functions as &$entry){$entry['ms']=round($entry['ns']/1e6,3);unset($entry['ns']);}unset($entry);
$report=['mode'=>$mode,'scenario'=>$scenario,'measurementsMs'=>$measurements,'functions'=>$functions,'peakBytes'=>memory_get_peak_usage(true),'stateSha256'=>hash('sha256',json_encode($round)),'aiSha256'=>hash('sha256',json_encode($ai)),'commandSha256'=>hash('sha256',json_encode($changed)),'viewSha256'=>hash('sha256',json_encode($view)),'environment'=>['php'=>PHP_VERSION,'os'=>PHP_OS_FAMILY]];
if($output)file_put_contents($output,json_encode($report,JSON_PRETTY_PRINT));echo json_encode($report,JSON_PRETTY_PRINT)."\n";
