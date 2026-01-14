<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

$usersFile = 'users.json';

// Load users
function loadUsers() {
    global $usersFile;
    if (file_exists($usersFile)) {
        $data = file_get_contents($usersFile);
        return json_decode($data, true) ?: [];
    }
    return [];
}

// Save users
function saveUsers($users) {
    global $usersFile;
    file_put_contents($usersFile, json_encode($users, JSON_PRETTY_PRINT));
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $action = $input['action'] ?? '';

    if ($action === 'signup') {
        $email = trim($input['email'] ?? '');
        $password = $input['password'] ?? '';

        if (empty($email) || empty($password)) {
            echo json_encode(['success' => false, 'message' => 'Email ve şifre gerekli']);
            exit;
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            echo json_encode(['success' => false, 'message' => 'Geçersiz email formatı']);
            exit;
        }

        $users = loadUsers();

        if (isset($users[$email])) {
            echo json_encode(['success' => false, 'message' => 'Böyle bir hesap zaten var']);
            exit;
        }

        $users[$email] = [
            'password' => password_hash($password, PASSWORD_DEFAULT),
            'created_at' => date('Y-m-d H:i:s')
        ];

        saveUsers($users);
        echo json_encode(['success' => true, 'message' => 'Kayıt başarılı']);

    } elseif ($action === 'login') {
        $email = trim($input['email'] ?? '');
        $password = $input['password'] ?? '';

        if (empty($email) || empty($password)) {
            echo json_encode(['success' => false, 'message' => 'Email ve şifre gerekli']);
            exit;
        }

        $users = loadUsers();

        if (!isset($users[$email])) {
            echo json_encode(['success' => false, 'message' => 'Böyle bir hesap yok']);
            exit;
        }

        if (!password_verify($password, $users[$email]['password'])) {
            echo json_encode(['success' => false, 'message' => 'Email veya şifre hatalı']);
            exit;
        }

        // Start session
        session_start();
        $_SESSION['user'] = $email;

        echo json_encode(['success' => true, 'message' => 'Giriş başarılı']);

    } elseif ($action === 'logout') {
        session_start();
        session_destroy();
        echo json_encode(['success' => true, 'message' => 'Çıkış yapıldı']);

    } elseif ($action === 'check') {
        session_start();
        if (isset($_SESSION['user'])) {
            echo json_encode(['logged_in' => true, 'user' => $_SESSION['user']]);
        } else {
            echo json_encode(['logged_in' => false]);
        }

    } else {
        echo json_encode(['success' => false, 'message' => 'Geçersiz işlem']);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Sadece POST istekleri kabul edilir']);
}
?>