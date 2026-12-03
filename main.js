const platforms = [
  { id: "PS", name: "PlayStation" },
  { id: "N64", name: "Nintendo 64" },
  { id: "PS2", name: "PlayStation 2" },
  { id: "GC", name: "GameCube" },
  { id: "XB", name: "Xbox" },
  { id: "GBA", name: "Game Boy Advance" },
  { id: "PSP", name: "PSP" },
  { id: "PS3", name: "PlayStation 3" },
  { id: "Wii", name: "Wii" },
  { id: "X360", name: "Xbox 360" }
];

const width = 820;
const height = 470;
const margin = { top: 12, right: 105, bottom: 38, left: 125 };
const formatInt = d3.format(",.0f");
const formatSales = d3.format(".2f");
const genreColor = d3.scaleOrdinal()
  .domain(["Action", "Adventure", "Fighting", "Misc", "Platform", "Puzzle", "Racing", "Role-Playing", "Shooter", "Simulation", "Sports", "Strategy"])
  .range(["#56b4e9", "#cc79a7", "#e69f00", "#f0e442", "#009e73", "#d55e00", "#8da0cb", "#66c2a5", "#fc8d62", "#a6d854", "#e78ac3", "#b3b3b3"]);

let selectedPlatform = "PS2";
let measure = "count";
let previousRanks = null;

d3.csv("vgsales.csv", row => ({
  platform: row.Platform,
  year: row.Year === "N/A" ? null : +row.Year,
  genre: row.Genre,
  sales: +row.Global_Sales
})).then(rows => {
  // Keep only the selected platforms and rows needed for this comparison.
  const data = rows.filter(d => platforms.some(p => p.id === d.platform)
    && Number.isFinite(d.year) && d.genre && Number.isFinite(d.sales));

  const platformSelect = d3.select("#platform");
  platformSelect.selectAll("option")
    .data(platforms)
    .join("option")
      .attr("value", d => d.id)
      .text(d => d.name);
  platformSelect.property("value", selectedPlatform);

  const svg = d3.select("#chart").append("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("role", "img")
    .attr("aria-label", "Horizontal bar chart comparing game genres");

  const x = d3.scaleLinear().range([margin.left, width - margin.right]);
  const y = d3.scaleBand().range([margin.top, height - margin.bottom]).padding(0.18);
  const xAxis = svg.append("g").attr("class", "axis")
    .attr("transform", `translate(0,${height - margin.bottom})`);
  const yAxis = svg.append("g").attr("class", "axis")
    .attr("transform", `translate(${margin.left},0)`);
  const xLabel = svg.append("text")
    .attr("x", width - margin.right).attr("y", height - 5)
    .attr("text-anchor", "end").attr("font-size", 12).attr("class", "axis-label");
  const tooltip = d3.select("#tooltip");

  function render() {
    const platform = platforms.find(p => p.id === selectedPlatform);
    const grouped = d3.rollups(
      data.filter(d => d.platform === selectedPlatform),
      values => ({ count: values.length, sales: d3.sum(values, d => d.sales) }),
      d => d.genre
    ).map(([genre, values]) => ({
      genre,
      count: values.count,
      average: values.sales / values.count
    }));

    const sorted = grouped.sort((a, b) => d3.descending(a[measure], b[measure]));
    const currentRanks = new Map(sorted.map((d, i) => [d.genre, i]));
    sorted.forEach(d => {
      const oldRank = previousRanks?.get(d.genre);
      d.rankChange = oldRank === undefined ? null : oldRank - currentRanks.get(d.genre);
    });
    const value = d => d[measure];
    x.domain([0, d3.max(sorted, value)]).nice();
    y.domain(sorted.map(d => d.genre));

    d3.select("#chart-title").text(`${platform.name}: ${measure === "count" ? "games listed" : "average sales per game"} by genre`);
    d3.select("#chart-subtitle").text(measure === "count"
      ? "Number of games in the dataset for each genre"
      : "Millions of copies per listed game; high-selling titles can raise the average");

    const t = svg.transition().duration(600);
    xAxis.transition(t).call(d3.axisBottom(x).ticks(5));
    yAxis.transition(t).call(d3.axisLeft(y).tickSizeOuter(0));
    xLabel.text(measure === "count" ? "Games listed →" : "Average reported sales (millions) →");

    svg.selectAll(".bar")
      .data(sorted, d => d.genre)
      .join("rect")
        .attr("class", "bar")
        .attr("x", x(0))
        .attr("height", y.bandwidth())
        .attr("fill", d => genreColor(d.genre))
        .on("mouseenter", (event, d) => {
          tooltip.style("opacity", 1).html(`<strong>${d.genre}</strong><br>${formatInt(d.count)} games listed<br>${formatSales(d.average)} million sales per game`);
        })
        .on("mousemove", event => tooltip.style("left", `${event.pageX + 12}px`).style("top", `${event.pageY - 28}px`))
        .on("mouseleave", () => tooltip.style("opacity", 0))
      .transition(t)
        .attr("y", d => y(d.genre))
        .attr("width", d => x(value(d)) - x(0));

    svg.selectAll(".bar-value")
      .data(sorted, d => d.genre)
      .join("text")
        .attr("class", "bar-value")
        .attr("text-anchor", "start")
        .attr("dy", "0.35em")
      .transition(t)
        .attr("y", d => y(d.genre) + y.bandwidth() / 2)
        .attr("x", d => x(value(d)) + 6)
        .text(d => measure === "count" ? formatInt(d.count) : formatSales(d.average));

    svg.selectAll(".rank-change")
      .data(sorted, d => d.genre)
      .join("text")
        .attr("class", "rank-change")
        .attr("text-anchor", "start")
        .attr("dy", "0.35em")
      .transition(t)
        .attr("y", d => y(d.genre) + y.bandwidth() / 2)
        // Keep rank movement in a separate column, clear of the bar value label.
        .attr("x", width - margin.right + 60)
        .attr("fill", d => d.rankChange > 0 ? "#57d68d" : d.rankChange < 0 ? "#ff7474" : "#aeb7c4")
        .text(d => d.rankChange === null ? "" : d.rankChange > 0 ? `↑ ${d.rankChange}` : d.rankChange < 0 ? `↓ ${Math.abs(d.rankChange)}` : "—");

    previousRanks = currentRanks;
  }

  platformSelect.on("change", event => {
    selectedPlatform = event.target.value;
    render();
  });
  d3.select("#measure").on("change", event => {
    measure = event.target.value;
    render();
  });

  render();
}).catch(error => {
  d3.select("#chart").text("The data could not be loaded. Open this page with a local web server and check the browser console.");
  console.error(error);
});
