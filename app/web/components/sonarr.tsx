import Image from "next/image";
import { Suspense } from "react";

async function sonarrData(
  apiKey: string,
  ip: string,
  port: string,
  isHttp: string,
  config: any,
) {
  try {
    const missing = await fetch(
      `${isHttp}://${ip}:${port}/api/v3/wanted/missing`,
      {
        method: "GET",
        headers: {
          "X-Api-Key": apiKey,
          Accept: "application/json",
        },
      },
    );

    if (!missing.ok) {
      throw `Api response error ${missing.status}`;
    }

    const missingData = await missing.json();

    const queue = await fetch(`${isHttp}://${ip}:${port}/api/v3/queue`, {
      method: "GET",
      headers: {
        "X-Api-Key": apiKey,
        Accept: "application/json",
      },
    });

    if (!queue.ok) {
      throw `Api response error ${queue.status}`;
    }

    const queueData = await queue.json();

    const series = await fetch(`${isHttp}://${ip}:${port}/api/v3/series`, {
      method: "GET",
      headers: {
        "X-Api-Key": apiKey,
        Accept: "application/json",
      },
    });

    if (!series.ok) {
      throw `Api response error ${series.status}`;
    }

    const seriesData = await series.json();

    const missingConfig = config.includes("missing");
    const queueConfig = config.includes("queue");
    const totalConfig = config.includes("total");

    const dataOut = (
      <div className="dashboardDataSonarrContent">
        {missingConfig ? (
          <p className="dashboardDataSonarr">
            Missing = {missingData.totalRecords}
          </p>
        ) : null}
        {queueConfig ? (
          <p className="dashboardDataSonarr">
            Queued = {queueData.records.length}
          </p>
        ) : null}
        {totalConfig ? (
          <p className="dashboardDataSonarr">Total = {seriesData.length}</p>
        ) : null}
      </div>
    );
    return dataOut;
  } catch (err) {
    return (
      <div className="dashboardDataSonarrContent">
        <p className="dashboardDataSonarr">{"" + err}</p>
      </div>
    );
  }
}

export async function sonarrApi(config: any, key: number) {
  console.log("Sending api request to Sonarr");
  try {
    if (!config.apikey || !config.ip || !config.config || !key) {
      console.log("invalid input data");
      console.log(!config.apikey);
      console.log(!config.ip);
      console.log(!config.config);
      console.log(!key);
      return;
    }
    const port = config.port ? config.port : "8989";
    const isHttp = config?.https ? "https" : "http";
    return (
      <a href={`${isHttp}://${config.ip}:${port}`} key={key}>
        <div className="dashboardBoxSonarr">
          <div className="dashboardBoxSonarrInfo">
            <div className="dashboardBoxSonarrIcon">
              <Image
                src={`https://cdn.jsdelivr.net/gh/selfhst/icons@main/svg/sonarr.svg`}
                alt={`Sonarr icon`}
                width={24}
                height={24}
                unoptimized
              />
            </div>
            <div className="dashboardBoxSonarrName">
              <p>Sonarr</p>
            </div>
          </div>
          <Suspense fallback={<p className="loadingText">Loading...</p>}>
            {sonarrData(config.apiKey, config.ip, port, isHttp, config)}
          </Suspense>
        </div>
      </a>
    );
  } catch (err) {
    console.error(err);
    return (
      <div key={key} className="dashboardBoxSonarr">
        <div className="dashboardBoxSonarrInfo">
          <p>Sonarr - Error!</p>
        </div>
        <div className="dashboardDataSonarrContent">
          <p className="dashboardDataSonarr">{"" + err}</p>
        </div>
      </div>
    );
  }
}
