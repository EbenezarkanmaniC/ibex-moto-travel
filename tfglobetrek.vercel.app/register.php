<?php

if ($_SERVER["REQUEST_METHOD"] == "POST") {

    $username = trim($_POST["username"]);
    $password = password_hash($_POST["password"], PASSWORD_DEFAULT);

    $file = "users.csv";

    $handle = fopen($file, "r");

    while (($data = fgetcsv($handle)) !== false) {
        if ($data[0] === $username) {
            die("Username already exists.");
        }
    }

    fclose($handle);

    $handle = fopen($file, "a");
    fputcsv($handle, [$username, $password]);
    fclose($handle);

    echo "Registration successful. login.phpLogin</a>";
}
?>

<form method="post">
    <h2>Register</h2>
    <input type="text" name="username" placeholder="Username" required><br><br>
    <input type="password" name="password" placeholder="Password" required><br><br>
    <button type="submit">Register</button>
</form>
