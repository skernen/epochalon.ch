const fs=require('fs');
// Existing scenarios isolate economics/movement; their artificial eliminated opponents must not end a match.
for(const name of fs.readdirSync('tests').filter(n=>n.endsWith('.php'))){const p='tests/'+name;let s=fs.readFileSync(p,'utf8');let cursor=0;
 while(true){const at=s.indexOf('createGame(',cursor);if(at<0)break;let end=at+11,depth=1,quote=null,commas=0;
  for(;end<s.length;end++){const ch=s[end];if(quote){if(ch==='\\'){end++;continue;}if(ch===quote)quote=null;continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='('||ch==='['||ch==='{')depth++;if(ch===')'||ch===']'||ch==='}'){depth--;if(!depth)break;}if(ch===','&&depth===1)commas++;}
  const extra=commas===0?",'normal',[]":commas===1?',[]':'';s=s.slice(0,end)+extra+s.slice(end);cursor=end+extra.length+1;
 }
 s=s.replaceAll("['ruleVersion']===8","['ruleVersion']===9");fs.writeFileSync(p,s);
}
