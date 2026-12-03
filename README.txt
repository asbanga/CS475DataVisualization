Game Genres Across Platforms

An interactive D3 chart for comparing the number of games listed by genre with average reported global sales per listed game across ten video game platforms.

Files needed

- index.html - page layout and styles
- main.js - D3 chart, dropdowns, and rank-change indicators
- vgsales.csv - source data used by the chart

Run locally

1. Put the three files above in the same folder.
2. Open that folder in Visual Studio Code and start the Live Server extension from `index.html`.

Data

The chart uses the VGChartz video game sales dataset compiled by Gregory Smith through Kaggle. The dataset lists games with reported worldwide 
sales above 100,000 copies. Sales figures are in millions of copies. Many records are from 2016 or earlier, and some rows have missing release years.

- Dataset: https://www.kaggle.com/datasets/gregorut/videogamesales
- Dataset record and description: https://berd-platform.de/records/jywk4-qb839
- VGChartz methodology: https://www.vgchartz.com/methodology.php
- D3.js: https://d3js.org/

Notes

The chart compares the count of games present in this dataset and average reported sales per listed game. The count is not a complete count of 
all releases. A few hit games can raise a genre's average.
