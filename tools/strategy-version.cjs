const fs=require('fs');
for(const p of ['spiel/private/simulation.php','spiel/private/state-validation.php','spiel/private/backup.php']){
 let s=fs.readFileSync(p,'utf8').replaceAll('[1,2,3,4,5,6,7]','[1,2,3,4,5,6,7,8]').replaceAll("'ruleVersion'=>7","'ruleVersion'=>8");
 if(p.endsWith('simulation.php'))s=s.replace("    $s+=['difficulty'", "    if($s['ruleVersion']===7){$s['previousRuleVersion']??=7;$s['ruleVersion']=8;}\n    $s+=['difficulty'");
 fs.writeFileSync(p,s);
}
for(const n of ['antiquity','medieval','modern','industrial','information','future']){
 const p='tests/'+n+'.php';fs.writeFileSync(p,fs.readFileSync(p,'utf8').replaceAll("['ruleVersion']===7","['ruleVersion']===8"));
}
for(const p of ['tools/manifest.php','tools/package.php'])fs.writeFileSync(p,fs.readFileSync(p,'utf8').replaceAll('0.8.0-b-zukunft','0.9.0-b-netze'));
