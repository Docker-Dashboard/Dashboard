import Image from "next/image";
import { Suspense } from "react";

async function seerrData(
  apiKey: string,
  ip: string,
  port: string | number,
  isHttp: string,
  config: string[],
) {
  try {
    const response = await fetch(
      `${isHttp}://${ip}:${port}/api/v1/request/count`,
      {
        method: "GET",
        headers: {
          "X-Api-Key": apiKey,
          Accept: "application/json",
        },
      },
    );

    if (!response.ok) {
      throw `Api response error ${response.status}`;
    }

    const data = await response.json();

    const total = config.includes("total");
    const movies = config.includes("movies");
    const series = config.includes("series");
    const pending = config.includes("pending");
    const approved = config.includes("approved");
    const declined = config.includes("declined");
    const processing = config.includes("processing");
    const available = config.includes("available");
    const completed = config.includes("completed");

    const dataOut = (
      <div className="dashboardDataSeerrContent">
        {total ? (
          <p className="dashboardDataSeerr">Total = {data.total}</p>
        ) : null}
        {movies ? (
          <p className="dashboardDataSeerr">Movies = {data.movie}</p>
        ) : null}
        {series ? (
          <p className="dashboardDataSeerr">Series = {data.tv}</p>
        ) : null}
        {pending ? (
          <p className="dashboardDataSeerr">Pending = {data.pending}</p>
        ) : null}
        {approved ? (
          <p className="dashboardDataSeerr">Approved = {data.approved}</p>
        ) : null}
        {declined ? (
          <p className="dashboardDataSeerr">Declined = {data.declined}</p>
        ) : null}
        {processing ? (
          <p className="dashboardDataSeerr">Processing = {data.processing}</p>
        ) : null}
        {available ? (
          <p className="dashboardDataSeerr">Available = {data.available}</p>
        ) : null}
        {completed ? (
          <p className="dashboardDataSeerr">Completed = {data.completed}</p>
        ) : null}
      </div>
    );
    return dataOut;
  } catch (err) {
    return (
      <div className="dashboardDataSeerrContent">
        <p className="dashboardDataSeerr">{"" + err}</p>
      </div>
    );
  }
}

export async function seerrApi(config: configType, key: number) {
  console.log("Sending api request to Seerr");
  try {
    if (!config.apikey || !config.ip || !config.config || !key) {
      console.log("invalid input data");
      const missingInput: string[] = [];
      if (!config.apikey) {
        missingInput.push("No apikey");
      }
      if (!config.ip) {
        missingInput.push("No IP address");
      }
      if (!config.config) {
        missingInput.push("No config");
      }
      if (key === undefined || key === null) {
        missingInput.push("Error 500: No key value");
      }
      console.log(missingInput);
      throw new Error(`Missing Input: ${missingInput}`);
    }
    const port = config.port ? config.port : "5055";
    const isHttp = config?.https ? "https" : "http";
    return (
      <a key={key} href={`${isHttp}://${config.ip}:${port}/`}>
        <div className="dashboardBoxSeerr">
          <div className="dashboardBoxSeerrInfo">
            <div className="dashboardBoxSeerrIcon">
              <Image
                src={`https://cdn.jsdelivr.net/gh/selfhst/icons@main/svg/seerr.svg`}
                alt={`Seerr icon`}
                width={24}
                height={24}
                unoptimized
              />
            </div>
            <div className="dashboardBoxSeerrName">
              <p>Seerr</p>
            </div>
          </div>
          <Suspense fallback={<p className="loadingText">Loading...</p>}>
            {seerrData(config.apikey, config.ip, port, isHttp, config.config)}
          </Suspense>
        </div>
      </a>
    );
  } catch (err) {
    console.error(err);
    return (
      <div key={key} className="dashboardBoxSeerr">
        <div className="dashboardBoxSeerrInfo">
          <p>Seerr - Error!</p>
        </div>
        <div className="dashboardDataSeerrContent">
          <p className="dashboardDataSeerr">{"" + err}</p>
        </div>
      </div>
    );
  }
}
