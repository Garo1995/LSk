<?php
/**
 * Приём заявок с сайта и отправка в Telegram.
 * 1) Создайте бота у @BotFather -> получите токен.
 * 2) Напишите боту (или добавьте в группу) и узнайте chat_id (например, через @userinfobot или getUpdates).
 * 3) Впишите значения ниже. Токен остаётся только на сервере, в браузер он не попадает.
 */
const BOT_TOKEN = 'PASTE_BOT_TOKEN_HERE';
const CHAT_ID   = 'PASTE_CHAT_ID_HERE';

header('Content-Type: application/json; charset=utf-8');

function respond(bool $ok, int $code = 200): void {
    http_response_code($code);
    echo json_encode(['ok' => $ok]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') respond(false, 405);

// ловушка для ботов: тихо делаем вид, что всё хорошо
if (!empty($_POST['website'])) respond(true);

$name  = trim(strip_tags($_POST['username'] ?? ''));
$phone = trim($_POST['phone'] ?? '');
$page  = trim($_POST['page'] ?? '');

if (mb_strlen($name) < 2 || mb_strlen($name) > 100) respond(false, 422);
if (!preg_match('/^\+7\d{10}$/', $phone)) respond(false, 422);

$h = fn(string $s) => htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
$text = "🧹 <b>Новая заявка с сайта</b>\n"
      . "Имя: " . $h($name) . "\n"
      . "Телефон: " . $h($phone) . "\n"
      . ($page !== '' ? "Страница: " . $h(mb_substr($page, 0, 300)) . "\n" : '')
      . "Время: " . date('d.m.Y H:i');

$ch = curl_init('https://api.telegram.org/bot' . BOT_TOKEN . '/sendMessage');
curl_setopt_array($ch, [
    CURLOPT_POST           => true,
    CURLOPT_POSTFIELDS     => ['chat_id' => CHAT_ID, 'text' => $text, 'parse_mode' => 'HTML'],
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT        => 10,
]);
$result = curl_exec($ch);
$status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

respond($result !== false && $status === 200, $status === 200 ? 200 : 502);
