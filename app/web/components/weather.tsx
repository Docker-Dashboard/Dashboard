import { Suspense } from "react";

// https://open-meteo.com/en/docs?timezone=auto&hourly=temperature_2m,rain&current=temperature_2m,rain,showers,snowfall

async function weatherData(config: configType) {
  try {
    const TZ = process.env.TZ;
    if (!TZ) {
      throw new Error("Timezone not found");
    }
    if (!config.latitude || !config.longitude) {
      throw new Error("Longitude or Latitude not found");
    }
    const time = encodeURIComponent(TZ);
    const long = config.longitude;
    const lat = config.latitude;

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${long}&hourly=temperature_2m,rain,relative_humidity_2m,cloud_cover,weather_code,showers&current=temperature_2m,rain,showers,snowfall&timezone=${time}&forecast_days=1`;

    console.log(url);
    const missing = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });

    if (!missing.ok) {
      throw `Api response error ${missing.status}`;
    }

    const data = await missing.json();

    const dataOut = (
      <div className="dashboardDataWeatherContent">
        <p className="dashboardDataRadarr">{data}</p>
      </div>
    );
    return dataOut;
  } catch (err) {
    return (
      <div className="dashboardDataWeatherContent">
        <p className="dashboardDataWeather">{"" + err}</p>
      </div>
    );
  }
}

export async function weatherApi(config: configType, key: number) {
  console.log("Sending api request to Weather");
  try {
    if (!config || !key) {
      console.log("invalid input data");
      const missingInput: string[] = [];
      if (!config.config) {
        missingInput.push("No config");
      }
      if (key === undefined || key === null) {
        missingInput.push("Error 500: No key value");
      }
      console.log(missingInput);
      throw new Error(`Missing Input: ${missingInput}`);
    }
    return (
      <a key={key}>
        <div className="dashboardBoxWeather">
          <div className="dashboardBoxWeatherInfo">
            <div className="dashboardBoxWeatherName">
              <p>Weather</p>
            </div>
          </div>
          <Suspense fallback={<p className="loadingText">Loading...</p>}>
            {weatherData(config)}
          </Suspense>
        </div>
      </a>
    );
  } catch (err) {
    console.error(err);
    return (
      <div key={key} className="dashboardBoxWeather">
        <div className="dashboardBoxWeatherInfo">
          <p>Weather - Error!</p>
        </div>
        <div className="dashboardDataWeatherContent">
          <p className="dashboardDataWeather">{"" + err}</p>
        </div>
      </div>
    );
  }
}
