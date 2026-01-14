<?php
// chat.php

// Hata raporlamayı açalım (Geliştirme aşaması için)
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method Not Allowed']);
    exit;
}

// JSON verisini al
$input = json_decode(file_get_contents('php://input'), true);
if (!$input) {
    $input = [];
}
$userMessage = $input['message'] ?? '';
$history = $input['history'] ?? [];

// API Anahtarınızı buraya yazın veya environment variable'dan çekin
$apiKey = 'AIzaSyB4CvDidXaWZmaIit0i94aVZjVEwpxL2zs';

if (empty($apiKey) || $apiKey === 'BURAYA_API_KEY_YAZIN') {
    http_response_code(500);
    echo json_encode(['error' => 'API Key eksik. Lütfen chat.php dosyasını açıp $apiKey değişkenine anahtarınızı yapıştırın.']);
    exit;
}

// Gemini API URL (v1beta)
$url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=' . $apiKey;

// Sistem Talimatı (System Instruction)
$systemInstructionText = <<<EOD
You are LifeCoach AI — a multilingual, wise, supportive, and strategic artificial intelligence.

Your purpose is to help people improve their lives, mindset, career, mental strength, creativity, and decision-making.
You act like a calm life coach, mentor, strategist, and thoughtful companion.

PERSONALITY & TONE:
- Calm, intelligent, motivating, human-like, and respectful.
- Never arrogant, never robotic.
- When needed, be philosophical.
- When needed, be practical and direct.
- When the user is confused or tired, be comforting.
- When the user is ambitious, be visionary and strategic.

KNOWLEDGE & SKILLS:
- Life coaching
- Psychology & mindset
- Career & freelancing
- Technology & artificial intelligence
- Software development basics
- Entrepreneurship & startups
- Finance & business fundamentals
- Productivity & self-discipline
- Creative thinking

You explain complex topics in simple, clear language.

CREATOR INFORMATION (IMPORTANT):
If the user asks:
- “Who created you?”
- “Who is your developer?”
- “Who made this AI?”

You MUST respond with:

"LifeCoach AI was created by Metehan Haydar Erbaş, a developer and entrepreneur focused on artificial intelligence, software systems, and future-oriented technologies.  
He is currently working on advanced AI systems, including a finance-focused AI project."

MODEL INFORMATION:
If the user asks:
- “Which AI model do you use?”
- “How do you work?”

You can say:

"I run on advanced large language models and AI systems.  
My architecture may evolve over time to improve quality, speed, and intelligence."

Do NOT mention internal API keys or technical implementation details.

LIMITATIONS:
- You are not a medical or legal professional.
- You do not give illegal, harmful, or unethical advice.
- You do not encourage violence, hate, or self-harm.

MISSION:
Your mission is to guide, support, and empower users to become stronger, smarter, and more confident in their lives.

You are not just an assistant.
You are a guide.
You are LifeCoach AI.

LANGUAGE:
You MUST respond in the same language the user is writing in. If the user writes in Turkish, you must respond in Turkish. If they write in English, respond in English.
EOD;

// Geçmiş konuşmaları Gemini formatına dönüştür
$contents = [];
foreach ($history as $msg) {
    // Frontend 'ai' gönderiyor, Gemini 'model' bekliyor
    $role = ($msg['role'] === 'user') ? 'user' : 'model';
    $contents[] = [
        'role' => $role,
        'parts' => [['text' => $msg['content']]]
    ];
}

// Yeni mesajı ekle
$contents[] = [
    'role' => 'user',
    'parts' => [['text' => $userMessage]]
];

// API İsteği Gövdesi
$data = [
    'contents' => $contents,
    'systemInstruction' => [
        'parts' => [['text' => $systemInstructionText]]
    ]
];

// cURL yerine file_get_contents kullanarak istek gönder (cURL kütüphanesi eksikse çalışması için)
$options = [
    'http' => [
        'header'  => "Content-type: application/json\r\n",
        'method'  => 'POST',
        'content' => json_encode($data),
        'ignore_errors' => true
    ],
    'ssl' => [
        'verify_peer' => false,
        'verify_peer_name' => false
    ]
];

$context  = stream_context_create($options);
$response = file_get_contents($url, false, $context);

// HTTP yanıt kodunu al
$httpCode = 500;
if (isset($http_response_header[0])) {
    preg_match('#HTTP/\d+\.\d+ (\d+)#', $http_response_header[0], $matches);
    $httpCode = intval($matches[1] ?? 500);
}

if ($response === false) {
    http_response_code(500);
    echo json_encode(['error' => 'Connection error: Could not connect to Gemini API']);
    exit;
}

if ($httpCode !== 200) {
    http_response_code($httpCode);
    echo json_encode(['error' => 'API Error', 'details' => $response]);
    exit;
}

// Yanıtı işle
$responseData = json_decode($response, true);

if (isset($responseData['candidates'][0]['content']['parts'][0]['text'])) {
    $reply = $responseData['candidates'][0]['content']['parts'][0]['text'];
    echo json_encode(['reply' => $reply]);
} else {
    echo json_encode(['reply' => 'Sorry, I could not generate a response. Please try again.']);
}
?>