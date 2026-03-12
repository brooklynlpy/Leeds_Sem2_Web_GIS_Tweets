<?php
header('Content-Type: application/json; charset=utf-8');

// Database credentials supplied by the user
$pgOptions = "host='localhost' dbname='geog5871' user='geog5871student' password='Geibeu9b'";
$dbconn = pg_connect($pgOptions);

if (!$dbconn) {
    http_response_code(500);
    echo json_encode(array("error" => "Database connection failed."));
    exit;
}

// Read optional filters from AJAX GET request
$day = isset($_GET['day']) ? trim($_GET['day']) : '';
$keyword = isset($_GET['keyword']) ? trim($_GET['keyword']) : '';

// Build SQL safely
$where = array("latitude IS NOT NULL", "longitude IS NOT NULL");
$params = array();
$paramIndex = 1;

if ($day !== '' && ctype_digit($day)) {
    $where[] = "day = $" . $paramIndex;
    $params[] = (int)$day;
    $paramIndex++;
}

if ($keyword !== '') {
    $where[] = "body ILIKE $" . $paramIndex;
    $params[] = "%" . $keyword . "%";
    $paramIndex++;
}

$query = "
    SELECT
        oid AS id,
        body,
        latitude AS lat,
        longitude AS lon,
        day,
        hour,
        min
    FROM tweets
    WHERE " . implode(" AND ", $where) . "
    ORDER BY day, hour, min, oid
    LIMIT 1000
";

if (count($params) > 0) {
    $result = pg_query_params($dbconn, $query, $params);
} else {
    $result = pg_query($dbconn, $query);
}

if (!$result) {
    http_response_code(500);
    echo json_encode(array("error" => "Query failed: " . pg_last_error($dbconn)));
    pg_close($dbconn);
    exit;
}

// Build response array
$tweetData = array();

while ($row = pg_fetch_array($result, null, PGSQL_ASSOC)) {
    $tweetData[] = array(
        "id"   => $row["id"],
        "body" => $row["body"],
        "lat"  => $row["lat"],
        "lon"  => $row["lon"],
        "day"  => $row["day"],
        "hour" => $row["hour"],
        "min"  => $row["min"]
    );
}

echo json_encode($tweetData);
pg_close($dbconn);
?>
