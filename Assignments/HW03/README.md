# HW03 · Derived measures and grouped summaries

Which planes fly fastest? Compute speed for each flight before comparing planes and destinations.

**[Download student files](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW03/student-files.zip)** · [Open DataCanvas](https://davbachman.github.io/DataCanvas/) · [App guide](../../docs/RECIPES.md) · [All assignments](../README.md)

## Get started

1. Extract the ZIP. In DataCanvas, choose **File → Open project** and open `starter.datacanvas`.
2. Keep the original source files, names, storage types and import settings. You can change analytical roles and add helper recipes.
3. Use the exact output names below, including capitalization. Keep repeated rows and missing values unless a task says to remove them. Row order matters where a sort is specified.

## Required outputs

### 1. Recipe `flights_with_speed` · 12.86 points

Add speed in miles per hour. distance is in miles and air_time is in minutes.

**Keep these columns**

`rownames`, `year`, `month`, `day`, `dep_time`, `sched_dep_time`, `dep_delay`, `arr_time`, `sched_arr_time`, `arr_delay`, `carrier`, `flight`, `tailnum`, `origin`, `dest`, `air_time`, `distance`, `hour`, `minute`, `time_hour`, `speed`

### 2. Recipe `PlaneAverages` · 12.86 points

For each known `tailnum`, compute mean distance, air_time, and per-flight speed. Ignore missing measurements separately for each mean.

**Keep these columns**

`tailnum`, `distance`, `air_time`, `speed`

### 3. Recipe `N37470speed` · 12.86 points

Return the average speed for N37470 as a one-row speed table.

**Keep these columns**

`speed`

### 4. Recipe `SortedPlanes` · 12.86 points

Drop missing mean speeds. Sort decreasing speed, then tailnum ascending to break ties.

**Keep these columns**

`tailnum`, `distance`, `air_time`, `speed`

### 5. Recipe `AvgOctDelay` · 12.86 points

Find October’s median departure delay. Use the median even though the recipe name suggests a mean.

**Keep these columns**

`dep_delay`

### 6. Recipe `LongestDestArrivalDelayAirport` · 12.86 points

Compute the destination with the largest average arrival delay. Include dest and arr_delay. Use a summary of the maximum and a join to compute the answer dynamically. Keep all ties.

**Keep these columns**

`dest`, `arr_delay`

### 7. Recipe `JFKflights` · 12.84 points

Count all flights leaving JFK. Use column n.

**Keep these columns**

`n`

## Concept checks · 10 points

Open `concept-check.html` from the extracted folder in your browser. Answer the questions and select **Download answers.json**. Use the newly downloaded file for submission. These prompts are for review. Any explanations in the tasks above are for your own practice.

1. A flight covers 120 miles in 30 minutes. What expression has the correct units for speed in mph?
2. When do mean(distance / time) and mean(distance) / mean(time) necessarily agree?
3. Which statistic is requested for October departure delay?
4. What does one row of PlaneAverages represent?

## Submit to Gradescope · 100 points total

Choose **Run all outputs** and review **File → Assignment submission checklist**. Check the full row counts as well as the preview. The checklist verifies completeness. Gradescope scores the results automatically.

Upload these files individually to the programming assignment for this homework.

- `submission.datacanvas` — choose **File → Save portable project** and rename the saved file.
- `answers.json` — your completed concept checks.

---

[All assignments](../README.md) · [Gradescope setup for instructors](../README.md#for-instructors) · [Download the autograder](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW03/autograder.zip)
