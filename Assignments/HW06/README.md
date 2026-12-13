# HW06 · Joins and observational units

Connect flights to aircraft, weather, airports and airlines. Check which joins keep every flight and which can change the count.

**[Download student files](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW06/student-files.zip)** · [Open DataCanvas](https://davbachman.github.io/DataCanvas/) · [App guide](../../docs/OPERATIONS.md) · [All assignments](../README.md)

## Get started

1. Extract the ZIP. In DataCanvas, choose **File → Open project** and open `starter.datacanvas`.
2. Keep the original source files, names, storage types and import settings. You can change analytical roles and add helper recipes.
3. Use the exact output names below, including capitalization. Keep repeated rows and missing values unless a task says to remove them. Row order matters where a sort is specified.

Check the number of rows before and after joining. Weather observations are identified by both airport and hour. Missing seat counts represent unknown capacity. The full table contains 336,776 flights. Check the join keys and the projected size first. Use 500,000 for **Maximum projected rows** on full-flight joins. A much larger result can indicate duplicate lookup keys.

## Required outputs

### 1. Recipe `num_flights` · 15 points

Inner join flights to planes on tailnum, exclude missing model, count flights per model as n, and sort n then model.

**Keep these columns**

`model`, `n`

### 2. Recipe `planes_geq_hundred` · 15 points

Count flights by tailnum. Keep planes that flew at least 100 times.

**Keep these columns**

`tailnum`, `n`

### 3. Recipe `flights_geq_hundred` · 15 points

Use a semi join to retain exactly the original flight records for those planes. Preserve all original columns.

**Keep these columns**

`rownames`, `year`, `month`, `day`, `dep_time`, `sched_dep_time`, `dep_delay`, `arr_time`, `sched_arr_time`, `arr_delay`, `carrier`, `flight`, `tailnum`, `origin`, `dest`, `air_time`, `distance`, `hour`, `minute`, `time_hour`

### 4. Recipe `dep_delay_by_temp` · 15 points

Join weather using both origin and time_hour. Round temperature DOWN with bin(temp,1), then compute mean nonmissing dep_delay per temp_floor. A missing temperature cannot form a temperature group.

**Keep these columns**

`temp_floor`, `dep_delay`

### 5. Recipe `flights_with_latlong` · 15 points

Left join destination coordinates. Preserve every flight and all original columns. Add dest_lat and dest_lon. Unmatched destinations retain missing coordinates.

**Keep these columns**

`rownames`, `year`, `month`, `day`, `dep_time`, `sched_dep_time`, `dep_delay`, `arr_time`, `sched_arr_time`, `arr_delay`, `carrier`, `flight`, `tailnum`, `origin`, `dest`, `air_time`, `distance`, `hour`, `minute`, `time_hour`, `dest_lat`, `dest_lon`

### 6. Recipe `total_passengers_by_airline` · 15 points

Join aircraft seats and full airline names. Sum known seats per airline, assuming every flight was full, and sort decreasing seats then name. Report this as estimated capacity. Actual passenger counts are unknown.

**Keep these columns**

`name`, `seats`

## Concept checks · 10 points

Open `concept-check.html` from the extracted folder in your browser. Answer the questions and select **Download answers.json**. Use the newly downloaded file for submission. These prompts are for review. Any explanations in the tasks above are for your own practice.

1. Which weather join key is appropriate?
2. What is floor(−1.8), as produced by bin(temp,1)?
3. What does a left destination join do with an unmatched airport?
4. How should the summed aircraft seats be described?

## Submit to Gradescope · 100 points total

Choose **File → Run and validate for submission**. Review the checklist and full row counts. A successful check confirms the file can reopen and the outputs compute. Gradescope scores your answers separately.

Upload these files individually to the programming assignment for this homework.

- `submission.datacanvas` — choose **File → Save portable project** and rename the saved file.
- `answers.json` — your completed concept checks.

---

[All assignments](../README.md)
