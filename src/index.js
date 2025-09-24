import "./style.css";

console.log("Weather App is running");

const searchLocationInput = document.querySelector("#searchLocation");
// const searchBtn = document.querySelector("#searchBtn");

async function fetchWeatherData(location) {
  let response = await fetch(
    `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${location}/next5days?unitGroup=uk&key=VFVN5N9DXN4YB54QV5PCC4XZR`
  );
  let weatherData = response.json();
  return weatherData;
}

searchLocationInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    let searchLocation = searchLocationInput.value.trim();
    if (!searchLocation) searchLocation = "Mumbai";

    fetchWeatherData(searchLocation).then((result) => {
      let currTemp = result.currentConditions.temp;
      let precipitation = result.days[0].precip;
      let humidity = result.currentConditions.humidity;
      let wind = result.currentConditions.windspeed;

      console.log(result);
      console.log(`Current Temperature : ${currTemp}℃`);
      console.log(`Precipitation : ${precipitation}%`);
      console.log(`Humidity : ${humidity}%`);
      console.log(`Wind : ${wind}km/h`);
    });
  }
});
