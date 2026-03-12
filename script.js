let map;
let tweetData = [];
let tweetLayer;

function initialize() {
    map = L.map('mapdiv').setView([40.72, -74.00], 9);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    tweetLayer = L.layerGroup().addTo(map);
}

function fetchData() {
    clearData(false);

    const day = document.getElementById('daySelect').value.trim();
    const keyword = document.getElementById('keywordInput').value.trim();

    const params = {};
    if (day !== '') params.day = day;
    if (keyword !== '') params.keyword = keyword;

    setStatus('Loading tweets from database...');

    $.getJSON('fetchData.php', params, function(results) {
        tweetData = results || [];
        plotTweets();
    }).fail(function(jqXHR, textStatus, errorThrown) {
        setStatus('Request failed: ' + textStatus + ' ' + errorThrown);
        console.error(jqXHR.responseText);
    });
}

function plotTweets() {
    if (!tweetData || tweetData.length === 0) {
        setStatus('No tweets found for the current filter.');
        return;
    }

    const bounds = [];

    for (let i = 0; i < tweetData.length; i++) {
        const tweet = tweetData[i];

        if (tweet.lat === null || tweet.lon === null) continue;

        const lat = parseFloat(tweet.lat);
        const lon = parseFloat(tweet.lon);

        if (isNaN(lat) || isNaN(lon)) continue;

        const popupHtml = `
            <div class="popup-wrap">
                <h3>Tweet ${escapeHtml(String(tweet.id))}</h3>
                <p><strong>Text:</strong> ${escapeHtml(String(tweet.body || ''))}</p>
                <p><strong>Day:</strong> ${escapeHtml(String(tweet.day || ''))}
                &nbsp; <strong>Time:</strong> ${escapeHtml(String(tweet.hour || ''))}:${escapeHtml(String(tweet.min || ''))}</p>
                <p><strong>Coordinates:</strong> ${lat.toFixed(4)}, ${lon.toFixed(4)}</p>
            </div>
        `;

        const marker = L.circleMarker([lat, lon], {
            radius: 7,
            color: '#8b1e3f',
            weight: 1,
            fillColor: '#ef476f',
            fillOpacity: 0.85
        }).bindPopup(popupHtml);

        marker.addTo(tweetLayer);
        bounds.push([lat, lon]);
    }

    if (bounds.length > 0) {
        map.fitBounds(bounds, { padding: [30, 30] });
    }

    setStatus(tweetData.length + ' tweets mapped.');
}

function clearData(updateStatus = true) {
    if (tweetLayer) {
        tweetLayer.clearLayers();
    }

    tweetData = [];

    if (updateStatus) {
        setStatus('Map cleared.');
    }
}

function resetFilters() {
    document.getElementById('daySelect').value = '';
    document.getElementById('keywordInput').value = '';
    clearData();
    setStatus('Filters reset. Click Fetch Data to reload all tweets.');
}

function setStatus(message) {
    document.getElementById('statusBox').innerText = message;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.innerText = text;
    return div.innerHTML;
}
