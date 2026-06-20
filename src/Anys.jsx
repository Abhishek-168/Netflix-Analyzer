import React, { useState, useEffect, use } from "react";
import { Bar, Line, Doughnut } from "react-chartjs-2";
import { useNavigate } from "react-router-dom";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
  ArcElement,
} from "chart.js/auto";
import "./index.css";
import "chartjs-plugin-datalabels";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
  ArcElement
);



function Anys() {
  const [selectedShow, setSelectedShow] = useState(null);
  const [statdata, setStatData] = useState(null);
  const [showStats, setShowStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const id = localStorage.getItem("id");
  
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) {
      console.log("id not found in localStorage");
      setError("No ID found in localStorage");
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);

        const statsResponse = await fetch("./stats.json");
        if (!statsResponse.ok) throw new Error("Failed to load stats");
        const statsData = await statsResponse.json();
        setStatData(statsData);

        // Then fetch show details
        const showResponse = await fetch(
          `http://localhost:3000/api/title/${id}`
        );
        if (!showResponse.ok) throw new Error("Failed to load show details");
        const showData = await showResponse.json();

        const details = {
          id,
          logoUrl: showData?.[0]?.details?.logoImage?.url,
          synopsis:
            showData?.[0]?.details?.synopsis ||
            showData?.[0]?.details?.contextualSynopsis?.text,
          casts: showData?.[0]?.details?.cast?.map((c) => c.name) || [],
          tags: showData?.[0]?.details?.tags?.map((t) => t.name) || [],
          genres: showData?.[0]?.details?.genres?.map((g) => g.name) || [],
          year: showData?.[0]?.details?.releaseYear,
          title: showData?.[0]?.details?.title,
        };

        setSelectedShow(details);

        console.log("Looking for show:", details.title);
        console.log(
          "Available shows:",
          statsData.shows.map((s) => s.title)
        );

        // Find matching show with more flexible matching
        const foundShow = statsData.shows.find(
          (s) => s.title.toLowerCase() === details.title.toLowerCase()
        );

        if (!foundShow) {
          console.warn("No exact match found, trying partial match");
          const partialMatch = statsData.shows.find(
            (s) =>
              s.title.toLowerCase().includes(details.title.toLowerCase()) ||
              details.title.toLowerCase().includes(s.title.toLowerCase())
          );
          if (partialMatch) {
            console.log("Found partial match:", partialMatch.title);
            setShowStats(partialMatch);
          } else {
            console.warn("No match found at all");
          }
        } else {
          setShowStats(foundShow);
        }
      } catch (err) {
        setError(err.message);
        console.error("Error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">Error: {error}</div>;
  if (!selectedShow) return <div>No show selected</div>;

  return (
    <div className="relative  pl-[20vw] pr-[20vw]">
      <button className = "absolute top-[3.7em] right-[21vw] bg-[#e50914] p-[0.8em] rounded-md text-white cursor-pointer" 
              onClick={() => navigate("/")}
      > Home </button>
      <div>
        <div className="flex align-baseline">
          {selectedShow.logoUrl && (
            <img
              src={selectedShow.logoUrl}
              className="w-auto h-[18vh] inline-block mr-[4vw]"
              alt={selectedShow.title}
            />
          )}
          
        </div>
        <br></br>
        <div className="show-info flex gap-2 flex-col w-[60vw]">
          <span className="relative text-[1em]">{selectedShow.title}</span>
          <p>
            <strong>Year:</strong> {selectedShow.year}
          </p>
          <p>
            <strong>Genres:</strong> {selectedShow.genres.join(", ")}
          </p>
          <p>
            <strong>Cast:</strong> {selectedShow.casts.join(", ")}
          </p>
          <p>{selectedShow.synopsis}</p>
        </div>
        <br></br>

        {showStats ? (
          <div className="charts-container  w-[50vw] flex flex-col gap-15 justify-center pl-[3vw]">
            <div className="chart-container">
              <h2 className="text-center text-xl font-bold mb-4">
                Season Costs and Revenue
              </h2>
              <div className="w-full h-[300px]">
                <Bar
                  data={{
                    labels: showStats.seasons.map((s) => `Season ${s.season}`),
                    datasets: [
                      {
                        label: "Cost",
                        data: showStats.seasons.map((s) => s.cost),
                        backgroundColor: "rgba(75, 192, 192, 0.9)",
                      },
                      {
                        label: "Revenue",
                        data: showStats.seasons.map((s) => s.profit),
                        backgroundColor: "rgba(153, 102, 255, 0.9)",
                      },
                    ],
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { position: "top" },
                    },
                  }}
                />
              </div>
            </div>

            <div className="chart-container">
              <h2 className="text-center text-xl font-bold mb-4">
                Releases of Seasons Over the Years
              </h2>
              <div className="w-full h-[300px]">
                <Line
                  data={{
                    labels: showStats.seasons.map(
                      (s) => `Season ${s.season} (${s.year})`
                    ),
                    datasets: [
                      {
                        label: "Year",
                        data: showStats.seasons.map((s) => s.rating),
                        borderColor: "rgba(255, 99, 132, 0.9)",
                        backgroundColor: "rgba(255, 99, 132, 0.2)",
                        tension: 0.1,
                        fill: true,
                      },
                    ],
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                      y: {
                        min: 0,
                        max: 10,
                        ticks: {
                          stepSize: 0.5,
                        },
                      },
                    },
                    plugins: {
                      legend: { position: "top" },
                    },
                  }}
                />
              </div>
            </div>

            <div className="chart-container">
              <h2 className="text-center text-xl font-bold mb-4">
                Season Ratings Distribution
              </h2>
              <div className="w-full h-[300px]">
                <Doughnut
                  data={{
                    labels: showStats.seasons.map((s) => `Season ${s.season}`),
                    datasets: [
                      {
                        data: showStats.seasons.map((s) => s.rating),
                        backgroundColor: [
                          "rgba(255, 99, 132, 0.7)",
                          "rgba(54, 162, 235, 0.7)",
                          "rgba(255, 206, 86, 0.7)",
                          "rgba(75, 192, 192, 0.7)",
                          "rgba(153, 102, 255, 0.7)",
                        ],
                        borderColor: [
                          "rgba(255, 99, 132, 1)",
                          "rgba(54, 162, 235, 1)",
                          "rgba(255, 206, 86, 1)",
                          "rgba(75, 192, 192, 1)",
                          "rgba(153, 102, 255, 1)",
                        ],
                        borderWidth: 1,
                      },
                    ],
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: "right",
                        labels: {
                          generateLabels: (chart) => {
                            const datasets = chart.data.datasets;
                            return chart.data.labels.map((label, i) => {
                              const value = datasets[0].data[i];
                              return {
                                text: `${label}: ${value}`,
                                fillStyle: datasets[0].backgroundColor[i],
                                strokeStyle: datasets[0].borderColor[i],
                                lineWidth: 1,
                                hidden: false,
                                index: i,
                              };
                            });
                          },
                        },
                      },
                      tooltip: {
                        callbacks: {
                          label: function (context) {
                            return `Rating: ${context.raw}`;
                          },
                        },
                      },
                      datalabels: {
                        formatter: (value, context) => {
                          return value;
                        },
                        color: "#fff",
                        font: {
                          weight: "bold",
                          size: 14,
                        },
                      },
                    },
                    cutout: "60%",
                  }}
                  plugins={[
                    {
                      id: "doughnutCenterText",
                      beforeDraw: (chart) => {
                        const {
                          ctx,
                          chartArea: { width, height },
                        } = chart;
                        ctx.restore();
                        const fontSize = (height / 10).toFixed(2);
                        ctx.font = `bold ${fontSize}px Arial`;
                        ctx.textBaseline = "middle";
                        ctx.fillStyle = "#666";

                        const text = "Ratings";
                        const textX = Math.round(
                          (width - ctx.measureText(text).width) / 2
                        );
                        const textY = height / 2;

                        ctx.fillText(text, textX, textY);
                        ctx.save();
                      },
                    },
                  ]}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="no-stats">No statistics available for this show</div>
        )}
      </div>
    </div>
  );
}

export default Anys;
