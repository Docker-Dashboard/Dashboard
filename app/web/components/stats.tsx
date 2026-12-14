import { Suspense } from "react";
import { StatsData } from "@/app/web/components/stats-client";

export async function stats(config: configType, key: number) {
  console.log("Getting host stats");
  try {
    if (!config.config || !key) {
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
      <div key={key} className="dashboardBoxStats">
        <div className="dashboardBoxStatsInfo">
          <div className="dashboardBoxStatsName">
            <p>Stats</p>
          </div>
        </div>
        <Suspense fallback={<p className="loadingText">Loading...</p>}>
          <StatsData config={config.config} />
        </Suspense>
      </div>
    );
  } catch (err) {
    console.error(err);
    return (
      <div key={key} className="dashboardBoxStats">
        <div className="dashboardBoxStatsName">
          <p>Stats - Error!</p>
        </div>
        <div className="dashboardDataStatsContent">
          <p className="dashboardDataStats">{"" + err}</p>
        </div>
      </div>
    );
  }
}
