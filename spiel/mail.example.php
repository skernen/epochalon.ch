<?php
// Als spiel/private/mail.php speichern. Diese Datei enthält nur Beispielwerte.
return [
    'enabled' => false,
    'host' => '',
    'port' => 587,
    'encryption' => 'starttls', // starttls (typisch 587) oder smtps (typisch 465)
    'username' => '',
    'password' => '',
    'from_email' => '',
    'from_name' => 'Epochalon',
    'system_to' => '', // Betreiberadresse für System- und Sicherheitsmeldungen
    'timeout' => 8,
    'public_url' => 'https://epochalon.ch/spiel/', // Öffentliche Spieladresse für Bestätigungslinks, mit Unterordner.
];
