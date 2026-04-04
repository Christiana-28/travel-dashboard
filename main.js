const cities = [
    { name: "Barcelona", country: "España", lat: 41.38, lon: 2.17, currency: "EUR" },
    { name: "Londres", country: "Reino Unido", lat: 51.50, lon: -0.12, currency: "GBP" },
    { name: "París", country: "Francia", lat: 48.85, lon: 2.35, currency: "EUR" },
    { name: "Nueva York", country: "USA", lat: 40.71, lon: -74.00, currency: "USD" },
    { name: "Tokio", country: "Japón", lat: 35.68, lon: 139.76, currency: "JPY" }
];

const citySelect = document.getElementById('city-select');
const dashboard = document.getElementById('dashboard');
const eurInput = document.getElementById('eur-input');

// Cargar selector
cities.forEach((city, index) => {
    const opt = document.createElement('option');
    opt.value = index;
    opt.textContent = city.name;
    citySelect.appendChild(opt);
});

citySelect.addEventListener('change', async (e) => {
    const city = cities[e.target.value];
    dashboard.classList.remove('hidden');

    const [weather, rate] = await Promise.all([
        fetch(`https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current_weather=true&hourly=precipitation_probability`).then(r => r.json()),
        fetch(`https://open.er-api.com/v6/latest/EUR`).then(r => r.json())
    ]);

    const temp = weather.current_weather.temperature;
    const rain = weather.hourly.precipitation_probability[0];
    const cityRate = rate.rates[city.currency];

    // Rellenar UI
document.getElementById('resum-titol').textContent = `${city.name}, ${city.country}`;
document.getElementById('resum-clima').textContent = `${temp}°C`;
document.getElementById('resum-moneda').textContent = `Moneda: ${city.currency}`;

document.getElementById('temp-val').textContent = temp;

// Rain logic (3 levels)
let rainText;
if (rain <= 20) {
    rainText = "☀️ Despejado";
} else if (rain <= 50) {
    rainText = "🌦️ Posible lluvia";
} else {
    rainText = "🌧️ Alta probabilidad de lluvia";
}
document.getElementById('rain-val').textContent = rainText;

// Recommendation
const recText = document.getElementById('recomanacio-text');
let message;

if (temp > 22) {
    message = "🕶️ Hace buen tiempo para pasear.";
} else if (temp > 15) {
    message = "🙂 Clima agradable.";
} else {
    message = "🧥 Lleva algo de abrigo.";
}

recText.textContent = message;

// Conversion
const updateConv = () => {
    const val = parseFloat(eurInput.value) || 0;
    document.getElementById('conversion-result').textContent =
        `${(val * cityRate).toFixed(2)} ${city.currency}`;
};

updateConv();
eurInput.oninput = updateConv;