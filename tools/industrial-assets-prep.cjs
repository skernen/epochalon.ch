const fs=require('fs');
let s=fs.readFileSync('tools/modern-assets.php','utf8').replaceAll('modern','industrial').replaceAll('Modern','Industrial').replaceAll('/4','/5').replaceAll('intdiv($cell,5)+1)*imagesy($source)/5','intdiv($cell,5)+1)*imagesy($source)/5');
s=s.replace("$x=(int)round(4*imagesx($source)/5);$y=(int)round(3*imagesy($source)/5);","$x=(int)round(3*imagesx($source)/5);$y=(int)round(4*imagesy($source)/5);");
s=s.replace("imagesx($source)-$x,imagesy($source)-$y","(int)round(imagesx($source)/5),(int)round(imagesy($source)/5)");
s=s.replace("$manifest['version']=4","$manifest['version']=5").replace("'variant'=>4","'variant'=>5");fs.writeFileSync('tools/industrial-assets.php',s);
s=fs.readFileSync('tools/modern-contact.php','utf8').replaceAll('modern','industrial').replace('1000,1040','1000,1300').replaceAll('neuzeit','industrie');fs.writeFileSync('tools/industrial-contact.php',s);
s=fs.readFileSync('tools/content-assets.php','utf8').replace("isset(modernRules()[$a['contentId']??'']))","isset(modernRules()[$a['contentId']??''])||isset(industrialRules()[$a['contentId']??'']))").replace('count(modernRules())','count(modernRules())-count(industrialRules())');fs.writeFileSync('tools/content-assets.php',s);
