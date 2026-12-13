import Image from "next/image";
import { Suspense } from "react";

async function piholeData(
  apiKey: string,
  ip: string,
  port: string,
  isHttp: string,
  config: any,
) {
  try {
    const sessionRaw = await fetch(`${isHttp}://${ip}:${port}/api/auth`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ password: apiKey }),
    });

    if (!sessionRaw.ok) {
      throw `Api response error ${sessionRaw.status}`;
    }

    const sessionData = await sessionRaw.json();
    const session = sessionData.session.sid;

    const response = await fetch(
      `${isHttp}://${ip}:${port}/api/stats/summary`,
      {
        method: "GET",
        headers: {
          "X-FTL-SID": session,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      },
    );

    if (!response.ok) {
      throw `Api response error ${response.status}`;
    }

    const data = await response.json();

    await fetch(`${isHttp}://${ip}:${port}/api/auth?sid=${session}`, {
      method: "DELETE",
      headers: {
        "X-FTL-SID": session,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });

    const total = config.includes("total");
    const blocked = config.includes("blocked");
    const forwarded = config.includes("forwarded");
    const cached = config.includes("cached");
    const clientsActive = config.includes("clientsactive");
    const clientsTotal = config.includes("clientstotal");

    const dataOut = (
      <div className="dashboardDataPiHoleContent">
        {total ? (
          <p className="dashboardDataPiHole">Total = {data.queries.total}</p>
        ) : null}
        {blocked ? (
          <p className="dashboardDataPiHole">
            Blocked = {data.queries.blocked}
          </p>
        ) : null}
        {forwarded ? (
          <p className="dashboardDataPiHole">
            Forwarded = {data.queries.forwarded}
          </p>
        ) : null}
        {cached ? (
          <p className="dashboardDataPiHole">cached = {data.queries.cached}</p>
        ) : null}
        {clientsActive ? (
          <p className="dashboardDataPiHole">
            Active Clients = {data.clients.active}
          </p>
        ) : null}
        {clientsTotal ? (
          <p className="dashboardDataPiHole">
            Total Clients = {data.clients.total}
          </p>
        ) : null}
      </div>
    );
    return dataOut;
  } catch (err) {
    return (
      <div className="dashboardDataPiHoleContent">
        <p className="dashboardDataPiHole">{"" + err}</p>
      </div>
    );
  }
}

export async function piholeApi(config: any, key: number) {
  console.log("Sending api request to PiHole");
  try {
    if (!config.apikey || !config.ip || !config.config || !key) {
      console.log("invalid input data");
      console.log(!config.apikey);
      console.log(!config.ip);
      console.log(!config.config);
      console.log(!key);
      return;
    }
    const port = config.port ? config.port : "80";
    const isHttp = config?.https ? "https" : "http";
    return (
      <a key={key} href={`${isHttp}://${config.ip}:${port}/admin`}>
        <div className="dashboardBoxPiHole">
          <div className="dashboardBoxPiHoleInfo">
            <div className="dashboardBoxPiHoleIcon">
              <Image
                src={`https://cdn.jsdelivr.net/gh/selfhst/icons@main/svg/pi-hole.svg`}
                alt={`PiHole icon`}
                width={24}
                height={24}
                unoptimized
              />
            </div>
            <div className="dashboardBoxPiHoleName">
              <p>PiHole</p>
            </div>
          </div>
          <Suspense fallback={<p className="loadingText">Loading...</p>}>
            {piholeData(config.apiKey, config.ip, port, isHttp, config)}
          </Suspense>
        </div>
      </a>
    );
  } catch (err) {
    console.error(err);
    return (
      <div key={key} className="dashboardBoxPiHole">
        <div className="dashboardBoxPiHoleName">
          <p>PiHole - Error!</p>
        </div>
        <div className="dashboardDataPiHoleContent">
          <p className="dashboardDataPiHole">{"" + err}</p>
        </div>
      </div>
    );
  }
}
