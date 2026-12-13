# HW16 · Airport and station maps

Map airport elevations and railway stations. Consider how selecting a time zone changes the geographic population.

**[Download student files](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW16/student-files.zip)** · [Open DataCanvas](https://davbachman.github.io/DataCanvas/) · [App guide](../../docs/MAPPING.md) · [All assignments](../README.md)

[View the target figures](target-visualizations.pdf). The PDF is also in the download. Follow the instructions below where the styling differs. Grading checks the chart data and settings. You may choose other readable styling details.

## Get started

1. Extract the ZIP. In DataCanvas, choose **File → Open project** and open `starter.datacanvas`.
2. Keep the original source files, names, storage types and import settings. You can change analytical roles and add helper recipes.
3. Use the exact output names below, including capitalization. Keep repeated rows and missing values unless a task says to remove them. Row order matters where a sort is specified.

Use longitude on X and latitude on Y. Choose OpenStreetMap for street detail or use the bundled world map offline. Keep tooltips limited to `name` and retain map attribution.

## Required outputs

### 1. Recipe `all_airports` · 13.33 points

Retain the complete airports dataset for the altitude map. DataCanvas will report omitted missing/invalid coordinates.

**Keep these columns**

`rownames`, `faa`, `name`, `lat`, `lon`, `alt`, `tz`, `dst`, `tzone`

### 2. Chart `Airport Altitudes` · 13.33 points

Map all locations by lon/lat, color by altitude, set overlay opacity near 0.5, and use name-only tooltips. Include altitude units (feet) and basemap attribution.

### 3. Recipe `nyrail` · 13.33 points

Remove rows with missing values, then select names containing Station in a timezone containing York.

**Keep these columns**

`rownames`, `faa`, `name`, `lat`, `lon`, `alt`, `tz`, `dst`, `tzone`

### 4. Chart `Train Stations in the NY time zone` · 13.33 points

Map the station subset with name-only tooltips and an appropriate eastern-US extent.

### 5. Recipe `ny_locations` · 13.33 points

Select complete records in the New York timezone, then derive Type as Station if name contains Station and Airport otherwise.

**Keep these columns**

`rownames`, `faa`, `name`, `lat`, `lon`, `alt`, `tz`, `dst`, `tzone`, `Type`

### 6. Chart `Airports and train stations in the NY Time Zone` · 13.35 points

Map both categories by color, with a Type legend and name-only tooltips. Use OpenStreetMap for street detail.

## Concept checks · 20 points

Open `concept-check.html` from the extracted folder in your browser. Answer the questions and select **Download answers.json**. Use the newly downloaded file for submission. These prompts are for review. Any explanations in the tasks above are for your own practice.

1. Does the America/New_York timezone select New York State?
2. What is the geographic coordinate order for the map fields?
3. What can happen if you drop rows missing ANY field before mapping?
4. If online street tiles fail, which is an honest fallback?

## Submit to Gradescope · 100 points total

Choose **Run all outputs** and review **File → Assignment submission checklist**. Check the full row counts as well as the preview. The checklist verifies completeness. Gradescope scores the results automatically.

Upload these files individually to the programming assignment for this homework.

- `submission.datacanvas` — choose **File → Save portable project** and rename the saved file.
- `answers.json` — your completed concept checks.

Your saved project contains the charts. You can leave screenshots and the target PDF out of the submission.

---

[All assignments](../README.md) · [Gradescope setup for instructors](../README.md#for-instructors) · [Download the autograder](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW16/autograder.zip)
