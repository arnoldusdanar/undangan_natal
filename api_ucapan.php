<?php
header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST');

$dataFile = __DIR__ . '/ucapan.json';

// Handle POST: Add new wish
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $raw = file_get_contents('php://input');
    $input = json_decode($raw, true);

    if (!$input || empty($input['name']) || empty($input['message'])) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Data tidak lengkap']);
        exit;
    }

    $existing = [];
    if (file_exists($dataFile)) {
        $content = file_get_contents($dataFile);
        $decoded = json_decode($content, true);
        if (is_array($decoded)) {
            $existing = $decoded;
        }
    }

    $newItem = [
        'name'    => htmlspecialchars($input['name'], ENT_QUOTES, 'UTF-8'),
        'status'  => htmlspecialchars($input['status'] ?? 'Hadir', ENT_QUOTES, 'UTF-8'),
        'message' => htmlspecialchars($input['message'], ENT_QUOTES, 'UTF-8'),
        'time'    => $input['time'] ?? date('d M Y, H:i')
    ];

    array_unshift($existing, $newItem);
    file_put_contents($dataFile, json_encode($existing, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));

    echo json_encode(['status' => 'success', 'data' => $newItem]);
    exit;
}

// Handle GET: Retrieve wishes
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (file_exists($dataFile)) {
        $content = file_get_contents($dataFile);
        echo $content;
    } else {
        echo json_encode([]);
    }
    exit;
}
