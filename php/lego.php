<?php
header("Content-Type: application/json");

$url = "https://rebrickable.com/api/v3/users/_token/";

$post_data = http_build_query([
    "username" => "imatosa",
    "password" => "ulazUlego8484"
]);

$ch = curl_init($url);

curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, $post_data);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    "Content-Type: application/x-www-form-urlencoded",
    "Accept: application/json",
    "Authorization: key 3660c65ae94b3e779d353f337b61b565"
]);

$response = curl_exec($ch);
$http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($http_code === 200) {
    echo $response;
} else {
    echo json_encode(["status" => "error", "message" => "Neuspelo dobavljanje tokena", "http_code" => $http_code]);
}
?>
