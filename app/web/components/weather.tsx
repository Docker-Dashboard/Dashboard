import { Suspense } from "react";
import {
  CategoryScale,
  Chart,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
} from "chart.js";
import { Canvas } from "skia-canvas";
import fsp from "node:fs/promises";

// https://open-meteo.com/en/docs?timezone=auto&hourly=temperature_2m,rain&current=temperature_2m,rain,showers,snowfall

async function weatherData(config: any) {
  try {
    const TZ = process.env.TZ;
    if (!TZ) {
      return "Timezone not found";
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

    Chart.register([
      CategoryScale,
      LineController,
      LineElement,
      LinearScale,
      PointElement,
    ]);
    const canvas = new Canvas(400, 300);
    const chart = new Chart(
      canvas as any, // TypeScript needs "as any" here
      {
        type: "line",
        data: {
          // labels: ["Red", "Blue", "Yellow", "Green", "Purple", "Orange"],
          datasets: [
            {
              label: "Temperature",
              data: data.temperature_2m,
              borderColor: "red",
            },
          ],
        },
      },
    );
    const pngBuffer = await canvas.toBuffer("png", { matte: "white" });

    const dataOut = (
      <div className="dashboardDataWeatherContent">
        <p className="dashboardDataRadarr">midday</p>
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

export async function weatherApi(config: any, key: number) {
  console.log("Sending api request to Weather");
  try {
    if (!config || !key) {
      console.log("invalid input data");
      console.log(!config);
      console.log(!key);
      return;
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
