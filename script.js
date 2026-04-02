<script>
        const KEY = '64dae39cf02b010a82dcfdfb31f9e5a3';
        const cityInput = document.getElementById('city_input');
        const searchBtn = document.getElementById('searchBtn');
        const locationBtn = document.getElementById('locationBtn');

        searchBtn.addEventListener('click', () => {
            const city = cityInput.value.trim();
            if (city) fetchWeatherByCity(city);
        });

        locationBtn.addEventListener('click', () => {
            navigator.geolocation.getCurrentPosition(
                pos => fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude),
                err => alert('Location not allowed')
            );
        });

        async function fetchWeatherByCity(city) {
            try {
                const res = await fetch(
                    `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${KEY}&units=metric`
                );
                if (!res.ok) throw new Error('City not found');
                const data = await res.json();
                displayCurrent(data);
                fetchForecast(data.coord.lat, data.coord.lon);
            } catch (e) {
                alert(e.message);
            }
        }

       async function fetchWeatherByCoords(lat, lon) {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${KEY}&units=metric`
    );
    if (!res.ok) throw new Error('Failed to fetch location weather');
    const data = await res.json();
    displayCurrent(data);
    fetchForecast(lat, lon);
    fetchAQI(lat, lon); 
  } catch (e) {
    alert(e.message);
  }
}


        async function fetchForecast(lat, lon) {
            try {
                const res = await fetch(
                    `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${KEY}&units=metric`
                );
                const data = await res.json();
                displayForecast(data);
            } catch (e) {
                console.error(e);
            }
        }

        function displayCurrent(data) {
            document.querySelector('.current-weather .details p').textContent = 'Now';
            document.querySelector('.current-weather .details h2').textContent = `${Math.round(data.main.temp)}°C`;
            document.querySelector('.current-weather .details').children[2].textContent = data.weather[0].description;
            document.querySelector('.weather-icon img').src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
            document.querySelector('.card-footer p:first-child').textContent = new Date().toLocaleDateString();
            document.querySelector('.card-footer p:last-child').textContent = data.name;
            document.getElementById('humidityVal').textContent = `${data.main.humidity}%`;
            document.getElementById('pressureVal').textContent = `${data.main.pressure}hPa`;
            document.getElementById('visibilityVal').textContent = `${(data.visibility / 1000).toFixed(1)}km`;
            document.getElementById('windspeedVal').textContent = `${data.wind.speed}m/s`;
            document.getElementById('feelsVal').textContent = `${Math.round(data.main.feels_like)}°C`;

            const sunriseTime = new Date(data.sys.sunrise * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const sunsetTime = new Date(data.sys.sunset * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });


            const sunriseElem = document.querySelectorAll('.sunrise-sunset .item h2')[0];
            const sunsetElem = document.querySelectorAll('.sunrise-sunset .item h2')[1];

            sunriseElem.textContent = sunriseTime;
            sunsetElem.textContent = sunsetTime;

        }

        function displayForecast(data) {

            const daily = data.list.filter(item => item.dt_txt.includes('12:00:00')).slice(0, 5);
            const slots = document.querySelectorAll('.day-forecast .forecast-items');
            slots.forEach((slot, i) => {
                const fd = daily[i];
                slot.querySelector('img').src = `https://openweathermap.org/img/wn/${fd.weather[0].icon}.png`;
                slot.querySelector('span').textContent = `${Math.round(fd.main.temp)}°C`;
                slot.children[1].textContent = new Date(fd.dt_txt).toLocaleDateString('en-US', { weekday: 'short' });
                slot.children[2].textContent = fd.weather[0].description;
            });

            const hours = document.querySelectorAll('.hourly-forecast .card');
            data.list.slice(0, hours.length).forEach((h, i) => {
                hours[i].querySelector('p').textContent = new Date(h.dt * 1000).toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });
                hours[i].querySelector('img').src = `https://openweathermap.org/img/wn/${h.weather[0].icon}.png`;
                hours[i].querySelectorAll('p')[1].textContent = `${Math.round(h.main.temp)}°C`;
            });
        }
        async function fetchAQI(lat, lon) {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${KEY}`
    );
    const data = await res.json();
    displayAQI(data.list[0]);
  } catch (e) {
    console.error("Failed to fetch AQI:", e);
  }
}

function displayAQI(data) {
  const aqiText = ["Good", "Fair", "Moderate", "Poor", "Very Poor"];
  const aqiValue = data.main.aqi;
  const aqiLabel = aqiText[aqiValue - 1];

  const aqiElem = document.querySelector('.air-index');
  if (aqiElem) {
    aqiElem.textContent = aqiLabel;
    aqiElem.className = `air-index aqi-${aqiValue}`;
  }

  const components = data.components;
  const pollutantKeys = [
    "pm2_5", "pm10", "so2", "co", "no", "no2", "nh3", "o3"
  ];

  const h2s = document.querySelectorAll('.air-indices .item h2');

  pollutantKeys.forEach((key, i) => {
    const value = components[key];
    const target = h2s[i];
    if (target) {
      target.textContent = value !== undefined ? value.toFixed(1) : "N/A";
    }
  });

  // Debug logs to verify
  console.log("AQI:", aqiLabel);
  console.log("Components:", components);
}




    </script>
