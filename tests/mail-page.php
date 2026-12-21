<?php
declare(strict_types=1);
// Reale Einstiegsdatei ohne Anmeldung aufrufen: auch hier müssen sämtliche
// Abhängigkeiten ohne doppelte Funktionsdefinition geladen werden können.
if (($argv[1] ?? '') === 'request') {
    session_save_path(__DIR__.'/../tmp');
    $_SERVER['REQUEST_METHOD'] = 'GET';
    $_SERVER['SCRIPT_NAME'] = '/spiel/mail-test.php';
    ob_start();
    register_shutdown_function(static function (): void {
        if (session_status() === PHP_SESSION_ACTIVE) session_destroy();
        $body = ob_get_clean();
        $error = error_get_last();
        $fatal = $error && in_array($error['type'], [E_ERROR, E_PARSE, E_COMPILE_ERROR], true);
        echo json_encode(['status' => http_response_code(), 'body' => $body, 'fatal' => (bool)$fatal]);
    });
    require __DIR__.'/../spiel/mail-test.php';
    exit;
}
$output = [];
exec(escapeshellarg(PHP_BINARY).' '.escapeshellarg(__FILE__).' request', $output, $code);
$result = json_decode(implode("\n", $output), true);
if ($code !== 0 || !$result || $result['fatal'] || $result['status'] !== 403 || $result['body'] !== 'Zugriff verweigert.') {
    throw new RuntimeException('System-Mails: Abhängigkeiten oder Zugriffsschutz fehlerhaft.');
}
echo "System-Mails: reale Einstiegsdatei ohne Ladefehler; Zugriff ohne Anmeldung verweigert. Keine Nachricht versandt.\n";
