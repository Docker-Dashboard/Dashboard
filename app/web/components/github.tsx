import Image from "next/image";
import { Suspense } from "react";

async function getGitHubReleases(
  apikey: string | undefined,
  userAndRepo: string,
) {
  const response = await fetch(
    `https://api.github.com/repos/${userAndRepo}/releases/latest`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${apikey}`,
        Accept: "application/vnd.github+json",
      },
    },
  );

  if (!response.ok && response.status != 404) {
    throw `Api response error ${response.status}`;
  }

  if (response.status == 404) {
    const out = {
      name: userAndRepo,
      version: "N/A",
      released: new Date(),
      url: `https://github.com/${userAndRepo}`,
    };
    return out;
  }

  const data = await response.json();

  const out = {
    name: userAndRepo,
    version: data.name,
    released: data.published_at,
    url: data.html_url,
  };
  return out;
}

async function gitHubData(apikey: string | undefined, config: string[]) {
  try {
    const releases = [];
    if (config) {
      for (const userAndRepo of config) {
        const data = await getGitHubReleases(apikey, userAndRepo);
        releases.push(data);
      }
    } else {
      return (
        <div className="dashboardDataGitHubContent">
          <p className="dashboardDataGitHub">No releases in config.yaml!</p>
        </div>
      );
    }
    releases.sort((a, b) => Date.parse(b.released) - Date.parse(a.released));

    const finalData = [];
    let returnKey = 1;

    for (let i = 0; i < releases.length; i++) {
      const currentRepo = releases[i];
      const releaseTime = new Date(currentRepo.released);
      const currentTime = new Date();
      const timeDifference = currentTime.getTime() - releaseTime.getTime();
      const diffHours = Math.floor(timeDifference / (1000 * 60 * 60));
      const diffDays = Math.floor(timeDifference / (1000 * 60 * 60 * 24));
      let timeSinceRelease = `${diffHours} hours ago`;
      if (diffHours > 23) {
        timeSinceRelease = `${diffDays} days ago`;
      }
      const dataReturn = (
        <div key={returnKey} className="dashboardDataGitHubReleases">
          <a className="dashboardDataGitHubReleases" href={currentRepo.url}>
            <p>{currentRepo.name}</p>
            {currentRepo.version} | {timeSinceRelease}
          </a>
        </div>
      );
      returnKey += 1;
      finalData.push(dataReturn);
    }

    const dataOut = (
      <div className="dashboardDataGitHubContent">{finalData}</div>
    );
    return dataOut;
  } catch (err) {
    return (
      <div className="dashboardDataGitHubContent">
        <p className="dashboardDataGitHub">{"" + err}</p>
      </div>
    );
  }
}

export async function gitHubApi(config: configType, key: number) {
  console.log("Sending api request to GitHub");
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
      <div key={key} className="dashboardBoxGitHub">
        <div className="dashboardBoxGitHubInfo">
          <div className="dashboardBoxGitHubIcon">
            <Image
              src={`https://cdn.jsdelivr.net/gh/selfhst/icons@main/svg/github.svg`}
              alt={`GitHub icon`}
              width={24}
              height={24}
              unoptimized
            />
          </div>
          <div className="dashboardBoxGitHubName">
            <p>GitHub</p>
          </div>
        </div>
        <Suspense fallback={<p className="loadingText">Loading...</p>}>
          {gitHubData(config.apikey, config.config)}
        </Suspense>
      </div>
    );
  } catch (err) {
    return (
      <div key={key} className="dashboardBoxGithub">
        <div className="dashboardBoxGitHubInfo">
          <p>GitHub - Error!</p>
        </div>
        <div className="dashboardDataGitHubContent">
          <p className="dashboardDataGitHub">{"" + err}</p>
        </div>
      </div>
    );
  }
}
