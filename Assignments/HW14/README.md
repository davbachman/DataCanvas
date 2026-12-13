# HW14 · Time-series summaries and panels

Compare temperatures over time and across airports. Use a shaded band to show the spread of noon readings.

**[Download student files](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW14/student-files.zip)** · [Open DataCanvas](https://davbachman.github.io/DataCanvas/) · [App guide](../../docs/TEACHING.md) · [All assignments](../README.md)

[View the target figures](target-visualizations.pdf). The PDF is also in the download. Follow the instructions below where the styling differs. Grading checks the chart data and settings. You may choose other readable styling details.

## Get started

1. Extract the ZIP. In DataCanvas, choose **File → Open project** and open `starter.datacanvas`.
2. Keep the original source files, names, storage types and import settings. You can change analytical roles and add helper recipes.
3. Use the exact output names below, including capitalization. Keep repeated rows and missing values unless a task says to remove them. Row order matters where a sort is specified.

Use local calendar components. The first five charts correspond to the five PDF targets. For the sixth, use mean ± one sample standard deviation. This band describes observed spread. The bootstrap confidence intervals in the original figures use a different calculation.

## Required outputs

### 1. Recipe `noon_EWR_month` · 7.27 points

Filter EWR at noon. Compute mean temp for each month. Keep month and temp. Sort month.

**Keep these columns**

`month`, `temp`

### 2. Chart `Temperature at noon at EWR by month` · 7.27 points

Draw monthly mean EWR noon temperature as a line with point markers, month on X and temp on Y. Use the twelve-row noon_EWR_month recipe.

### 3. Recipe `EWR_week` · 7.27 points

Construct a local date from year/month/day for EWR. Format %W and parse the result as integer week (Monday-based, including 00). Compute mean temp by week. Sort week.

**Keep these columns**

`week`, `temp`

### 4. Chart `Temperature at EWR by week` · 7.27 points

Draw weekly mean EWR temperature from EWR_week. Set the line to dashed, week on X and temp on Y.

### 5. Recipe `August_noon_midnight` · 7.27 points

For August at hour 0 or 12, pool airports and compute mean temp by day and hour. Keep day, hour, temp. Sort day then hour. Set hour to nominal with levels 0 then 12.

**Keep these columns**

`day`, `hour`, `temp`

### 6. Chart `August temperatures at noon and midnight` · 7.27 points

Draw separate noon and midnight paths with color and Dash by group both mapped to hour. Turn on point markers. Check that you can distinguish the two paths without color.

Set **Detail** to `hour` so each group has its own path.

### 7. Recipe `noon_first_by_airport` · 7.27 points

Keep noon on day 1 of each month for each airport. Construct date from year/month/day. Keep origin, date, temp.

**Keep these columns**

`origin`, `date`, `temp`

### 8. Chart `Temperature at noon on the first day of each month` · 7.27 points

Plot one path per airport using date on X and temp on Y, colored and dashed by origin. Include a legend and temperature units.

Set **Detail** to `origin` so each group has its own path.

### 9. Recipe `first_day_noon_means` · 7.27 points

At noon on the first day of each month, average temp and humid across airports. Keep month, temp, humid.

**Keep these columns**

`month`, `temp`, `humid`

### 10. Chart `First day of month at noon` · 7.27 points

Create two vertically stacked panels with monthly mean temp above and humid below. Share month. Use independent Y scales and unit labels. Enter red for the temperature line and navy for humidity. DataCanvas normalizes names to hex. Use line width 2 and point markers for both.

### 11. Chart `Monthly temperature variation at EWR` · 7.3 points

For the uncertainty band, use unsummarized EWR noon observations, keeping exactly month and temp. Choose Uncertainty band (summary), month on X and temp on Y, Sample SD, multiplier 1, and enable point markers. The mean line and markers show monthly means. The shaded band describes the spread of observed temperatures. Inspect valid/missing counts and bounds in the statistical table. Do not calculate intervals from monthly means. Keep the band translucent and the mean line unfilled. Inspect both bounds.

## Concept checks · 20 points

Open `concept-check.html` from the extracted folder in your browser. Answer the questions and select **Download answers.json**. Use the newly downloaded file for submission. These prompts are for review. Any explanations in the tasks above are for your own practice.

1. What does each point on noon_EWR_month represent?
2. What does formatting %W and parsing as integer produce?
3. What do the assigned mean ± 1 sample SD band describe?
4. Why keep separate Y scales for temperature and humidity panels?

## Submit to Gradescope · 100 points total

Choose **Run all outputs** and review **File → Assignment submission checklist**. Check the full row counts as well as the preview. The checklist verifies completeness. Gradescope scores the results automatically.

Upload these files individually to the programming assignment for this homework.

- `submission.datacanvas` — choose **File → Save portable project** and rename the saved file.
- `answers.json` — your completed concept checks.

Your saved project contains the charts. You can leave screenshots and the target PDF out of the submission.

---

[All assignments](../README.md) · [Gradescope setup for instructors](../README.md#for-instructors) · [Download the autograder](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW14/autograder.zip)
