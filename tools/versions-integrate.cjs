'use strict';
const fs=require('node:fs');let file='spiel/index.php',s=fs.readFileSync(file,'utf8');s=s.replace('<a href="profile.php">Profil</a>','<a href="profile.php">Profil</a><a href="versionen.php">Versionsverlauf</a>');fs.writeFileSync(file,s);
file='spiel/private/bootstrap.php';s=fs.readFileSync(file,'utf8').replace('<a href="reset.php">Passworthilfe</a>','<a href="reset.php">Passworthilfe</a> · <a href="versionen.php">Versionsverlauf</a>');fs.writeFileSync(file,s);
