<?php
declare(strict_types=1);
function versionHistory(?string $file=null):array {
    $bytes=@file_get_contents($file??__DIR__.'/versions.json');if($bytes===false)throw new RuntimeException('Versionsverlauf nicht lesbar.');
    $data=json_decode($bytes,true,32,JSON_THROW_ON_ERROR);
    if(($data['schema']??null)!==1||($data['locale']??null)!=='de-CH'||!is_array($data['releases']??null)||!array_is_list($data['releases'])||!$data['releases'])throw new RuntimeException('Versionsverlauf ungültig.');
    $seen=[];$previous=null;
    foreach($data['releases'] as $entry){
        $version=$entry['version']??null;if(!is_string($version)||!preg_match('/^\d+\.\d+\.\d+(?:-[a-z0-9-]+)?$/D',$version)||isset($seen[$version]))throw new RuntimeException('Versionsnummer ungültig oder doppelt.');
        $core=explode('-',$version,2)[0];if($previous!==null&&version_compare($core,$previous,'>'))throw new RuntimeException('Neueste Version muss zuerst stehen.');$previous=$core;$seen[$version]=true;
        $date=$entry['date']??null;$parsed=is_string($date)?DateTimeImmutable::createFromFormat('!Y-m-d',$date):false;if(!$parsed||$parsed->format('Y-m-d')!==$date)throw new RuntimeException('Versionsdatum ungültig.');
        $texts=[$entry['title']??null];if(!is_array($entry['changes']??null)||!array_is_list($entry['changes'])||!$entry['changes'])throw new RuntimeException('Versionsänderungen fehlen.');
        foreach([...$texts,...$entry['changes']] as $text)if(!is_string($text)||trim($text)===''||!preg_match('//u',$text)||preg_match('/[\x00-\x1f\x7f]/u',$text))throw new RuntimeException('Versionstext ungültig.');
    }
    return $data['releases'];
}
function versionAnchor(string $version):string {return 'v-'.preg_replace('/[^a-z0-9]+/','-',strtolower($version));}
function versionMarkdown(array $releases):string {
    $escape=fn(string $s)=>str_replace(['&','<','>'],['&amp;','&lt;','&gt;'],$s);
    $text="# Epochalon – Versionsverlauf\n\nEntwicklungsstände, neueste Version zuerst. Historische Einträge wurden aus den erhaltenen Projektberichten und Paketen rekonstruiert; nicht separat protokollierte Änderungen sind gekennzeichnet.\n";
    foreach($releases as $entry){$text.="\n## ".$entry['version'].' · '.$entry['date'].' · '.$escape($entry['title'])."\n\n";foreach($entry['changes'] as $change)$text.='- '.$escape($change)."\n";}
    return $text;
}
function versionArticles(array $releases):string {
    $escape=fn(string $s)=>htmlspecialchars($s,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');$html='';
    foreach($releases as $entry){$id=versionAnchor($entry['version']);$date=DateTimeImmutable::createFromFormat('!Y-m-d',$entry['date'])->format('d.m.Y');$html.='<article id="'.$id.'"><div class="release-meta"><a href="#'.$id.'">'.$escape($entry['version']).'</a><time datetime="'.$entry['date'].'">'.$date.'</time></div><h2>'.$escape($entry['title']).'</h2><ul>';foreach($entry['changes'] as $change)$html.='<li>'.$escape($change).'</li>';$html.='</ul><a class="back-top" href="#anfang">Nach oben ↑</a></article>';}
    return $html;
}
