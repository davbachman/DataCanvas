# HW12 · Departure dates and times

Which flights left on a different date than scheduled? Add signed delays to local departure times and check date boundaries.

**[Download student files](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW12/student-files.zip)** · [Open DataCanvas](https://davbachman.github.io/DataCanvas/) · [App guide](../../docs/TEACHING.md) · [All assignments](../README.md)

## Get started

1. Extract the ZIP. In DataCanvas, choose **File → Open project** and open `starter.datacanvas`.
2. Keep the original source files, names, storage types and import settings. You can change analytical roles and add helper recipes.
3. Use the exact output names below, including capitalization. Keep repeated rows and missing values unless a task says to remove them. Row order matters where a sort is specified.

Keep a helper recipe with all the flight columns and both timestamps. Branch from it before narrowing each result to the requested columns. Use local wall-clock arithmetic for this exercise. To measure elapsed time across a daylight-saving transition, you would first convert to UTC.

## Required outputs

### 1. Recipe `sched_dep_datetime` · 15 points

Use Date & time → construct from year, month, day, hour and minute. Choose timestamp and wall meaning. Return rownames and sched_dep_datetime for every scheduled flight, preserving duplicates and missing values.

**Keep these columns**

`rownames`, `sched_dep_datetime`

### 2. Recipe `dep_delay` · 15 points

Keep rownames and dep_delay. These are signed minutes, including missing values. In the next addition, explicitly choose minutes. Do not multiply by 60 or replace missing delays with zero.

**Keep these columns**

`rownames`, `dep_delay`

### 3. Recipe `actual_dep_datetime` · 15 points

Use Date & time → add. Add dep_delay minutes to sched_dep_datetime. Negative delays subtract and missing delays produce missing timestamps. Return rownames and actual_dep_datetime.

**Keep these columns**

`rownames`, `actual_dep_datetime`

### 4. Recipe `after_midnight` · 15 points

Extract full dates from both timestamps. Keep nonmissing actual departures whose actual date differs from the scheduled date, including early departures crossing into the previous day. Return exactly the original flights columns, without helper timestamps or dates.

**Keep these columns**

`rownames`, `year`, `month`, `day`, `dep_time`, `sched_dep_time`, `dep_delay`, `arr_time`, `sched_arr_time`, `arr_delay`, `carrier`, `flight`, `tailnum`, `origin`, `dest`, `air_time`, `distance`, `hour`, `minute`, `time_hour`

### 5. Recipe `SummerFlights` · 15 points

Keep actual departures in [2013-06-20 00:00, 2013-09-23 00:00). Sort actual_dep_datetime ascending, then original rownames ascending to break ties. Finally keep tailnum and actual_dep_datetime.

**Keep these columns**

`tailnum`, `actual_dep_datetime`

### 6. Recipe `DateAndTime` · 15 points

Exclude missing actual departures. Use Date & time → format with %B %-d for date (August 1), %I:%M for zero-padded 12-hour time (01:49), and %p for AM/PM. Return date, time, AM/PM, retaining one row per nonmissing departure.

**Keep these columns**

`date`, `time`, `AM/PM`

## Concept checks · 10 points

Open `concept-check.html` from the extracted folder in your browser. Answer the questions and select **Download answers.json**. Use the newly downloaded file for submission. These prompts are for review. Any explanations in the tasks above are for your own practice.

1. A scheduled wall time is December 31 at 23:50 and delay is +20 minutes. What is the actual wall time?
2. A departure has missing dep_delay. What should adding it in minutes produce?
3. A flight is scheduled at 00:05 with delay −10 minutes. Which calendar date contains its actual departure?
4. How should elapsed minutes across a daylight-saving change be handled?
5. Which endpoint belongs to the assigned summer interval?

## Submit to Gradescope · 100 points total

Choose **Run all outputs** and review **File → Assignment submission checklist**. Check the full row counts as well as the preview. The checklist verifies completeness. Gradescope scores the results automatically.

Upload these files individually to the programming assignment for this homework.

- `submission.datacanvas` — choose **File → Save portable project** and rename the saved file.
- `answers.json` — your completed concept checks.

---

[All assignments](../README.md) · [Gradescope setup for instructors](../README.md#for-instructors) · [Download the autograder](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW12/autograder.zip)
