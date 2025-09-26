import "./style.css";
import "./searchDropdown.css";

import clearNightIcon from "./assets/clear-night.png";
import partlyCloudyDayIcon from "./assets/partly-cloudy-day.png";
import partlyCloudyNightIcon from "./assets/partly-cloudy-night.png";
import cloudyIcon from "./assets/cloudy.png";
import rainIcon from "./assets/rain.png";

//Centralized reference to  weather-related DOM elements
const weatherDOMElements = {
  currTemp: document.querySelector(".currTemp"),
  currLocation: document.querySelector(".currLocation"),
  currDate: document.querySelector(".currDate"),

  weatherCondition: document.querySelector("#weatherCondition"),
  maxTemp: document.querySelector("#maxTemp"),
  feelsLike: document.querySelector("#feelsLike"),

  currrHumidity: document.querySelector("#currrHumidity"),
  currWindSpeed: document.querySelector("#currWindSpeed"),
};

//Mapping of weather conditions to corresponding icons
const weatherIcons = {
  "clear-day": "https://cdn-icons-png.flaticon.com/512/6974/6974833.png",
  "clear-night": clearNightIcon,
  "partly-cloudy-day": partlyCloudyDayIcon,
  "partly-cloudy-night": partlyCloudyNightIcon,
  cloudy: cloudyIcon,
  rain: rainIcon,
  snow: "assets/weather-icons/snow.svg",
  wind: "assets/weather-icons/wind.svg",
  fog: "assets/weather-icons/fog.svg",
};

const searchLocationInput = document.querySelector("#searchLocation");

//Updates weather image based on weather condition
function updateWeatherIcon(iconText) {
  const weatherImage = document.querySelector(".weather-image");
  if (weatherIcons[iconText]) {
    weatherImage.src = weatherIcons[iconText];
  } else {
    weatherImage.src =
      "https://cdn-icons-png.flaticon.com/512/6974/6974833.png";
  }
}

//Fetches weather data based on location
async function fetchWeatherData(location) {
  try {
    let response = await fetch(
      `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${location}/next5days?unitGroup=uk&key=VFVN5N9DXN4YB54QV5PCC4XZR`
    );
    if (!response.ok) {
      throw new Error(`Response Status: ${response.status}`);
    }
    let weatherData = await response.json();
    return weatherData;
  } catch (error) {
    console.error(error);
    return null;
  }
}

//Fetches location suggestion based on search query
async function fetchLocationSuggestions(query) {
  const response = await fetch(
    `https://api.geoapify.com/v1/geocode/autocomplete?text=${encodeURIComponent(
      query
    )}&limit=5&apiKey=3bea5290252840ba80dc6b16fa36d8d4`
  );
  const data = await response.json();

  return data.features.map((feature) => ({
    name: feature.properties.formatted,
    lat: feature.properties.lat,
    lon: feature.properties.lon,
  }));
}

//Makes function call with a delay
function debounce(fn, delay) {
  let timeout;
  return function (...args) {
    clearTimeout(timeout);
    return new Promise((resolve) => {
      timeout = setTimeout(async () => {
        const result = await fn.apply(this, args);
        resolve(result);
      }, delay);
    });
  };
}

let debouncedLocationFetch = debounce(fetchLocationSuggestions, 300);

//Opens a search dropdown on input with location suggestions
searchLocationInput.addEventListener("input", (e) => {
  let searchLocation = searchLocationInput.value.trim();
  if (!searchLocation) {
    closeSearchDropdown();
    return;
  }
  let suggestionList;

  debouncedLocationFetch(searchLocation).then((result) => {
    suggestionList = result;
    if (suggestionList.length != 0) {
      loadDropdownData(suggestionList);
      openSearchDropdown();
    }
    console.log(suggestionList);
  });
});

//Gets data and appends it to DOM
function loadDropdownData(loc_arr) {
  const menu = document.querySelector(".dropdown-menu");
  menu.innerHTML = "";
  for (let i = 0; i < loc_arr.length; i++) {
    const li = document.createElement("li");
    li.textContent = loc_arr[i].name;
    menu.appendChild(li);
  }
}

//Opens search dropdown
function openSearchDropdown(event) {
  const menu = document.querySelector(".dropdown-menu");
  const searchBar = document.querySelector(".searchBar");
  const isOpen = menu.classList.contains("visible");
  if (!isOpen) {
    menu.classList.add("visible");
    searchBar.classList.add("open");
  }
}

//Closes search dropdown
function closeSearchDropdown() {
  const menu = document.querySelector(".dropdown-menu");
  const searchBar = document.querySelector(".searchBar");
  menu.classList.remove("visible");
  searchBar.classList.remove("open");
}

//Render weather data on DOM when "Enter" keyword pressed
searchLocationInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    let searchLocation = searchLocationInput.value.trim();
    if (!searchLocation) searchLocation = "Mumbai";

    fetchWeatherData(searchLocation).then((result) => {
      if (!result || !result.currentConditions) {
        console.error("Invalid weather data:", result);
        return;
      }
      console.log(result);
      renderWeatherData(result);
    });
  }
});

const dropdownMenu = document.querySelector(".dropdown-menu");

//Render weather data on DOM when clicked on dropdown suggestions
dropdownMenu.addEventListener("click", (e) => {
  if (e.target.tagName === "LI") {
    let searchLocation = e.target.textContent;
    console.log(searchLocation);
    fetchWeatherData(searchLocation).then((result) => {
      if (!result || !result.currentConditions) {
        console.error("Invalid weather data:", result);
        return;
      }
      console.log(result);

      renderWeatherData(result);
    });
    closeSearchDropdown();
  }
});

function loadCurrTemp(temp) {
  weatherDOMElements.currTemp.textContent = `${temp}°C`;
}
function loadCurrLocation(location) {
  weatherDOMElements.currLocation.textContent = `${location}`;
}
function loadCurrDate() {
  const today = new Date();
  const options = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  const formatted = today.toLocaleDateString("en-US", options);
  weatherDOMElements.currDate.textContent = `${formatted}`;
}
function loadWeatheCondition(condition) {
  weatherDOMElements.weatherCondition.textContent = condition;
}
function loadMaxTemp(temp) {
  weatherDOMElements.maxTemp.textContent = `${temp}°C`;
}
function loadFeelsLike(temp) {
  weatherDOMElements.feelsLike.textContent = `${temp}°C`;
}
function loadHumidiy(humidity) {
  weatherDOMElements.currrHumidity.textContent = `${humidity}%`;
}
function loadWindSpeed(windspeed) {
  weatherDOMElements.currWindSpeed.textContent = `${windspeed}km/h`;
}

//Renders weather data
function renderWeatherData(data) {
  //Centralized reference to weather data
  const weatherInfo = {
    currtemp: data.currentConditions.temp,
    location: data.address,
    condition: data.currentConditions.conditions,
    temp: data.days[0].temp,
    feelsLike: data.currentConditions.feelslike,
    humidity: data.currentConditions.humidity,
    windspeed: data.currentConditions.windspeed,
    iconText: data.currentConditions.icon,
  };

  loadCurrTemp(weatherInfo.currtemp);
  loadCurrLocation(weatherInfo.location);
  loadCurrDate();
  loadWeatheCondition(weatherInfo.condition);
  loadMaxTemp(weatherInfo.temp);
  loadFeelsLike(weatherInfo.feelsLike);
  loadHumidiy(weatherInfo.humidity);
  loadWindSpeed(weatherInfo.windspeed);
  updateWeatherIcon(weatherInfo.iconText);
}
