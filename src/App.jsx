import React, { useState, useEffect } from "react";
import {useNavigate} from "react-router-dom";
import Anys from "./Anys.jsx";
import "./index.css";

function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  const navigate = useNavigate();
  // const [selectedShow, setSelectedShow] = useState(null);
  // const [seasonEpisodes, setSeasonEpisodes] = useState([]);

  const searchShows = async () => {
    if (!query) return;
    try {
      const response = await fetch(
        `http://localhost:3000/api/search?q=${encodeURIComponent(query)}`
      );
      if (!response.ok) throw new Error("Network response was not ok");
      const data = await response.json();

      const normalized = (data.titles || []).map((item) => {
        // `jawSummary` contains displayable details
        const jaw = item.jawSummary || {};
        return {
          id: item.summary?.id,
          type: item.summary?.type || "unknown",
          title: jaw.title || item.name,
          synopsis: jaw.synopsis || jaw.contextualSynopsis?.text,
          releaseYear: jaw.releaseYear || item.releaseYear,
          genres: (jaw.genres || []).map((g) => g.name),
          cast: (jaw.cast || []).map((c) => c.name),
          thumbnail: jaw.logoImage?.url || jaw.backgroundImage?.url,
          seasonCount: jaw.seasonCount || 0,
          raw: item,
        };
      });

      setResults(normalized);
    } catch (error) {
      console.error("Error fetching search results:", error);
    }
  };
    const analyze = (id) => {
      localStorage.setItem('id', id);
      navigate('/analyze')
    };




  // const fetchShowDetails = async (id) => {
  //   try {
  //     const response = await fetch(`http://localhost:3000/api/title/${id}`);
  //     console.log(id);
  //     if (!response.ok) throw new Error("Network response was not ok");
  //     const data = await response.json();
  //     console.log(data[0]);

  //     const jaw = data?.[0]?.details || {};
  //     console.log(jaw);
  //     const details = {
  //       id,
  //       title: jaw.title,
  //       synopsis: jaw.synopsis,
  //       releaseYear: jaw.releaseYear,
  //       genres: (jaw.genres || []).map((g) => g.name),
  //       cast: (jaw.cast || []).map((c) => c.name),
  //       seasonCount: jaw.seasonCount || 0,
  //     };

  //     setSelectedShow(details);

  //     if (details.seasonCount > 0 && data?.seasons?.length) {
  //       fetchSeasonEpisodes(data.seasons.id);
  //     }
  //   } catch (error) {
  //     console.error("Error fetching title details:", error);
  //   }
  // };

  // const fetchSeasonEpisodes = async (seasonId) => {
  //   try {
  //     const response = await fetch(
  //       `http://localhost:3000/api/season/episodes/${seasonId}`
  //     );
  //     if (!response.ok) throw new Error("Network response was not ok");
  //     const data = await response.json();

  //     setSeasonEpisodes(data?.episodes || []);
  //   } catch (error) {
  //     console.error("Error fetching season episodes:", error);
  //   }
  // };

  return (
    <div>
      <div className="h-[39vh] relative ">
        <h1 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[5vw] font-fira text-[#e50914]">
          Analyze Netflix
        </h1>
        <div className="absolute left-1/2 bottom-0  -translate-x-1/2">
          <input
            type="text"
            placeholder="Search TV show or movie"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-[6vh] w-[30vw] p-[14px] inline-block m-[2vh] border-gray-300 rounded-md bg-white text-black"
          />
          <button
            onClick={searchShows}
            className="p-[0.6rem] pl-[0.8rem] pr-[0.8rem] bg-[#e50914] rounded-md"
          >
            Search
          </button>
        </div>
      </div>
      <br></br>
      <br></br>

        <div className="flex flex-wrap justify-evenly">
          {results.length === 0 ? (
            <p>0 Search Results</p>
          ) : (
            results.map((r) => (
          <div
            key={r.id}
        
            onClick={() => analyze(r.id)}
            className="cursor-pointer w-[20vw] h-[23vw] rounded-lg shadow-lg bg-[#0D0C0B] hover:shadow-2xl transition-shadow p-4 mb-[2rem]"
          >
            <h3 className="font-bold text-lg mb-2">{r.title}</h3>
            {r.thumbnail && (
              <img
            src={r.thumbnail}
            alt={r.title}
            className="h-44 w-44 mx-auto object-contain mb-2"
              />
            )}
            <p className="text-gray-200 mb-1">Year: {r.releaseYear}</p>
            <p className="text-gray-400 text-sm">{r.genres.join(", ")}</p>
          </div>
            ))
          )}
     
        </div>

        {/* Selected Show */}
      {/* {selectedShow && (
        <div>
          <h2>{selectedShow.title}</h2>
          <p>
            <strong>Year:</strong> {selectedShow.releaseYear}
          </p>
          <p>
            <strong>Genres:</strong> {selectedShow.genres.join(", ")}
          </p>
          <p>
            <strong>Cast:</strong> {selectedShow.cast.join(", ")}
          </p>
          <p>{selectedShow.synopsis}</p>

          {selectedShow.seasonCount > 0 && (
            <div>
              <h3>Episodes</h3>
              {seasonEpisodes.length === 0 ? (
                <p>No episodes found</p>
              ) : (
                <ul>
                  {seasonEpisodes.map((ep) => (
                    <li key={ep.id}>
                      S{ep.season}E{ep.episode}: {ep.title}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )} */}
    </div>
  );
}

export default App;
