<?php

$email = trim($_POST['email'] ?? '');
$password = trim($_POST['password'] ?? '');

$filePath = "users.csv";

if (!file_exists($filePath)) {
    die("users.csv not found");
}

$file = fopen($filePath, "r");

// Skip header row
fgetcsv($file, 1000, ",", '"', "\\");

while (($row = fgetcsv($file, 1000, ",", '"', "\\")) !== false) {

    if (
        isset($row[0]) &&
        isset($row[1]) &&
        trim($row[0]) === $email &&
        trim($row[1]) === $password
    ) {
        echo "Login Success";
        exit;
    }
}

echo "User does not exist or password incorrect";

fclose($file);
?>