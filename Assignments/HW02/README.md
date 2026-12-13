# HW02 · Selecting and filtering flights

Select columns and filter flights by airport, date, delay and missing departure times.

**[Download student files](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW02/student-files.zip)** · [Open DataCanvas](https://davbachman.github.io/DataCanvas/) · [App guide](../../docs/OPERATIONS.md) · [All assignments](../README.md)

## Get started

1. Extract the ZIP. In DataCanvas, choose **File → Open project** and open `starter.datacanvas`.
2. Keep the original source files, names, storage types and import settings. You can change analytical roles and add helper recipes.
3. Use the exact output names below, including capitalization. Keep repeated rows and missing values unless a task says to remove them. Row order matters where a sort is specified.

Start by creating `Flights`. Branch the remaining recipes from it so that `rownames` stays out of the results.

## Required outputs

### 1. Recipe `Flights` · 8.18 points

Remove only the imported rownames column. Preserve all 19 flight variables and all records.

**Keep these columns**

`year`, `month`, `day`, `dep_time`, `sched_dep_time`, `dep_delay`, `arr_time`, `sched_arr_time`, `arr_delay`, `carrier`, `flight`, `tailnum`, `origin`, `dest`, `air_time`, `distance`, `hour`, `minute`, `time_hour`

### 2. Recipe `FlightsYear` · 8.18 points

Keep only year.

**Keep these columns**

`year`

### 3. Recipe `CarrierTailNum` · 8.18 points

Keep carrier and tailnum.

**Keep these columns**

`carrier`, `tailnum`

### 4. Recipe `YearThroughOrigin` · 8.18 points

Keep the contiguous original columns year through origin, inclusive.

**Keep these columns**

`year`, `month`, `day`, `dep_time`, `sched_dep_time`, `dep_delay`, `arr_time`, `sched_arr_time`, `arr_delay`, `carrier`, `flight`, `tailnum`, `origin`

### 5. Recipe `NotYear` · 8.18 points

Keep all columns except year.

**Keep these columns**

`month`, `day`, `dep_time`, `sched_dep_time`, `dep_delay`, `arr_time`, `sched_arr_time`, `arr_delay`, `carrier`, `flight`, `tailnum`, `origin`, `dest`, `air_time`, `distance`, `hour`, `minute`, `time_hour`

### 6. Recipe `FirstNine` · 8.18 points

Keep the first nine columns of Flights, starting with year.

**Keep these columns**

`year`, `month`, `day`, `dep_time`, `sched_dep_time`, `dep_delay`, `arr_time`, `sched_arr_time`, `arr_delay`

### 7. Recipe `TimeEnding` · 8.18 points

Use Select columns → Regular expression with a pattern matching column names ending in time. Notice that time_hour does not end in time.

**Keep these columns**

`dep_time`, `sched_dep_time`, `arr_time`, `sched_arr_time`, `air_time`

### 8. Recipe `TwoHourDelays` · 8.18 points

Keep flights whose arrival delay is more than 120 minutes.

**Keep these columns**

`year`, `month`, `day`, `dep_time`, `sched_dep_time`, `dep_delay`, `arr_time`, `sched_arr_time`, `arr_delay`, `carrier`, `flight`, `tailnum`, `origin`, `dest`, `air_time`, `distance`, `hour`, `minute`, `time_hour`

### 9. Recipe `ToHouston` · 8.18 points

Keep flights to IAH or HOU.

**Keep these columns**

`year`, `month`, `day`, `dep_time`, `sched_dep_time`, `dep_delay`, `arr_time`, `sched_arr_time`, `arr_delay`, `carrier`, `flight`, `tailnum`, `origin`, `dest`, `air_time`, `distance`, `hour`, `minute`, `time_hour`

### 10. Recipe `FromJFKinJuly` · 8.18 points

Keep departures from JFK in July.

**Keep these columns**

`year`, `month`, `day`, `dep_time`, `sched_dep_time`, `dep_delay`, `arr_time`, `sched_arr_time`, `arr_delay`, `carrier`, `flight`, `tailnum`, `origin`, `dest`, `air_time`, `distance`, `hour`, `minute`, `time_hour`

### 11. Recipe `KnownDepTime` · 8.2 points

Keep only records with a nonmissing actual departure time.

**Keep these columns**

`year`, `month`, `day`, `dep_time`, `sched_dep_time`, `dep_delay`, `arr_time`, `sched_arr_time`, `arr_delay`, `carrier`, `flight`, `tailnum`, `origin`, `dest`, `air_time`, `distance`, `hour`, `minute`, `time_hour`

## Concept checks · 10 points

Open `concept-check.html` from the extracted folder in your browser. Answer the questions and select **Download answers.json**. Use the newly downloaded file for submission. These prompts are for review. Any explanations in the tasks above are for your own practice.

1. A missing dep_time means which conclusion is justified?
2. Which name matches time$?
3. Which Boolean condition selects JFK departures in July?
4. A preview shows 100 rows, while the result count is 9,313. How many rows are in the result?

## Submit to Gradescope · 100 points total

Choose **Run all outputs** and review **File → Assignment submission checklist**. Check the full row counts as well as the preview. The checklist verifies completeness. Gradescope scores the results automatically.

Upload these files individually to the programming assignment for this homework.

- `submission.datacanvas` — choose **File → Save portable project** and rename the saved file.
- `answers.json` — your completed concept checks.

---

[All assignments](../README.md) · [Gradescope setup for instructors](../README.md#for-instructors) · [Download the autograder](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW02/autograder.zip)
