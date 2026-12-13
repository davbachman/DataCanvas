# HW15 · Counts, percentages, stacked bars and pies

Compare scheduled departures using grouped bars, stacked bars and a pie chart. Track the denominator of each percentage.

**[Download student files](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW15/student-files.zip)** · [Open DataCanvas](https://davbachman.github.io/DataCanvas/) · [App guide](../../docs/LAYOUT.md) · [All assignments](../README.md)

[View the target figures](target-visualizations.pdf). The PDF is also in the download. Follow the instructions below where the styling differs. Grading checks the chart data and settings. You may choose other readable styling details.

## Get started

1. Extract the ZIP. In DataCanvas, choose **File → Open project** and open `starter.datacanvas`.
2. Keep the original source files, names, storage types and import settings. You can change analytical roles and add helper recipes.
3. Use the exact output names below, including capitalization. Keep repeated rows and missing values unless a task says to remove them. Row order matters where a sort is specified.

Build dates from the local year, month and day. The original PDF uses some different calendar labels and pie styling. Use the specified order and percentages below. Inspect small slices using the statistical table or tooltips.

## Required outputs

### 1. Recipe `flights_by_hour` · 8 points

Count scheduled flights by hour. Sort hour. Use all scheduled flights, including canceled ones.

**Keep these columns**

`hour`, `n`

### 2. Chart `Number of Flights from New York by Hour` · 8 points

Draw counts by scheduled hour, with Y labeled Number.

### 3. Recipe `weekday_month_counts` · 8 points

For July–September, construct local_date from year/month/day. Format %A as weekday and %B as monthname. Extract weekday as daynum (Monday=1). Count flights by weekday and month. Set category orders Monday–Sunday and July–September. Keep weekday, daynum, monthname, month, n. Order Monday–Sunday then July–September.

**Keep these columns**

`weekday`, `daynum`, `monthname`, `month`, `n`

### 4. Chart `Flights by weekday in July August September` · 8 points

Show all 21 weekday/month counts as grouped side-by-side bars with weekday on X, n on Y, monthname as color, Bar stacking → Grouped / side-by-side. Order weekdays Monday–Sunday and month colors July–September. Use one panel with a month legend.

### 5. Recipe `carrier_origin_counts` · 8 points

Count flights by carrier and origin.

**Keep these columns**

`carrier`, `origin`, `n`

### 6. Chart `Number of flights from each airport by carrier` · 8 points

Draw stacked bars by carrier, colored by origin. The stack height is the total carrier count.

### 7. Recipe `EWR_percent` · 8 points

Compute EWR carrier counts and percentages using the total EWR count as the denominator. Compute the denominator in a recipe.

**Keep these columns**

`carrier`, `n`, `percent`

### 8. Chart `Percent of flights from EWR from each carrier` · 8 points

Draw a carrier percentage bar chart. Percentages should sum to 100 within rounding.

### 9. Recipe `EWR_airline_shares` · 8 points

Join airline full names to the EWR counts and percentages. Keep name, n, percent.

**Keep these columns**

`name`, `n`, `percent`

### 10. Chart `EWR airline shares` · 8 points

Show the same EWR population as a pie chart, using full airline names and count n as slice value. Turn on percentage labels. Explain where to inspect shares whose text labels are suppressed.

## Concept checks · 20 points

Open `concept-check.html` from the extracted folder in your browser. Answer the questions and select **Download answers.json**. Use the newly downloaded file for submission. These prompts are for review. Any explanations in the tasks above are for your own practice.

1. What is the denominator of an EWR carrier percentage?
2. Why can plotting a count mark on a one-row-per-carrier summary be wrong?
3. How can you inspect a pie share under 3% whose label is hidden?
4. Which is generally easier for precise comparisons of small category shares?

## Submit to Gradescope · 100 points total

Choose **Run all outputs** and review **File → Assignment submission checklist**. Check the full row counts as well as the preview. The checklist verifies completeness. Gradescope scores the results automatically.

Upload these files individually to the programming assignment for this homework.

- `submission.datacanvas` — choose **File → Save portable project** and rename the saved file.
- `answers.json` — your completed concept checks.

Your saved project contains the charts. You can leave screenshots and the target PDF out of the submission.

---

[All assignments](../README.md) · [Gradescope setup for instructors](../README.md#for-instructors) · [Download the autograder](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW15/autograder.zip)
