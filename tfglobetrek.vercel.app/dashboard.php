<?php
require "auth.php";
?>

<h1>Dashboard</h1>

<p>Welcome, <?php echo htmlspecialchars($_SESSION["user"]); ?>!</p>

logout.php>