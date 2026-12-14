import Image from "next/image";
import { Suspense } from "react";

async function jellyfinData(
  apiKey: string,
  ip: string,
  port: string | number,
  isHttp: string,
  config: string[],
) {
  try {
    const response = await fetch(`${isHttp}://${ip}:${port}/Items/Counts`, {
      method: "GET",
      headers: {
        Authorization: `MediaBrowser Token=${apiKey}`,
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      console.log("Raw server data: ", response);
      throw `Api response error ${response.status}`;
    }

    const data = await response.json();

    const movies = config.includes("movies");
    const series = config.includes("series");
    const episodes = config.includes("episodes");
    const artists = config.includes("artists");
    const programs = config.includes("programs");
    const trailers = config.includes("trailers");
    const songs = config.includes("songs");
    const albums = config.includes("albums");
    const musicVideos = config.includes("musicvideos");
    const boxSets = config.includes("boxsets");
    const books = config.includes("books");
    const items = config.includes("items");

    const dataOut = (
      <div className="dashboardDataJellyfinContent">
        {movies ? (
          <p className="dashboardDataJellyfin">Movies = {data.MovieCount}</p>
        ) : null}
        {series ? (
          <p className="dashboardDataJellyfin">Series = {data.SeriesCount}</p>
        ) : null}
        {episodes ? (
          <p className="dashboardDataJellyfin">
            Episodes = {data.EpisodeCount}
          </p>
        ) : null}
        {artists ? (
          <p className="dashboardDataJellyfin">Artists = {data.ArtistCount}</p>
        ) : null}
        {programs ? (
          <p className="dashboardDataJellyfin">
            Programs = {data.ProgramCount}
          </p>
        ) : null}
        {trailers ? (
          <p className="dashboardDataJellyfin">
            Trailers = {data.TrailerCount}
          </p>
        ) : null}
        {songs ? (
          <p className="dashboardDataJellyfin">Songs = {data.SongCount}</p>
        ) : null}
        {albums ? (
          <p className="dashboardDataJellyfin">Albums = {data.AlbumCount}</p>
        ) : null}
        {musicVideos ? (
          <p className="dashboardDataJellyfin">
            Music Videos = {data.MusicVideoCount}
          </p>
        ) : null}
        {boxSets ? (
          <p className="dashboardDataJellyfin">Box Sets = {data.BoxSetCount}</p>
        ) : null}
        {books ? (
          <p className="dashboardDataJellyfin">Books = {data.BookCount}</p>
        ) : null}
        {items ? (
          <p className="dashboardDataJellyfin">Items = {data.ItemCount}</p>
        ) : null}
      </div>
    );
    // console.log("Array Content: ", content);
    // console.log("Sending back: ", dataOut);
    return dataOut;
  } catch (err) {
    return (
      <div className="dashboardDataJellyfinContent">
        <p className="dashboardDataJellyfin">{"" + err}</p>
      </div>
    );
  }
}

export async function jellyApi(config: configType, key: number) {
  console.log("Sending api request to Jellyfin");
  try {
    if (!config.apikey || !config.ip || !config.config || !key) {
      console.log("invalid input data for Jellyfin");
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
    const port = config.port ? config.port : "8096";
    const isHttp = config?.https ? "https" : "http";
    return (
      <a key={key} href={`${isHttp}://${config.ip}:${port}`}>
        <div className="dashboardBoxJellyfin">
          <div className="dashboardBoxJellyfinInfo">
            <div className="dashboardBoxJellyfinIcon">
              <Image
                src={`https://cdn.jsdelivr.net/gh/selfhst/icons@main/svg/jellyfin.svg`}
                alt={`Jellyfin icon`}
                width={24}
                height={24}
                unoptimized
              />
            </div>
            <div className="dashboardBoxJellyfinName">
              <p>Jellyfin</p>
            </div>
          </div>
          <Suspense fallback={<p className="loadingText">Loading...</p>}>
            {jellyfinData(
              config.apikey,
              config.ip,
              port,
              isHttp,
              config.config,
            )}
          </Suspense>
        </div>
      </a>
    );
  } catch (err) {
    console.error(err);
    return (
      <div key={key} className="dashboardBoxJellyfin">
        <div className="dashboardBoxJellyfinName">
          <p>Jellyfin - Error!</p>
        </div>
        <div className="dashboardDataJellyfinContent">
          <p className="dashboardDataJellyfin">{"" + err}</p>
        </div>
      </div>
    );
  }
}
