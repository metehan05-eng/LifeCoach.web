<?php
// index.php
// Frontend dosyasını sunar
error_reporting(E_ALL);
ini_set('display_errors', 1);

$file = 'index.html';
if (file_exists($file)) {
    readfile($file);
} else {
    echo "Error: File '$file' not found.";
    error_log("File '$file' not found in " . __DIR__);
}
?>