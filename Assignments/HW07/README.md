# HW07 · Tidy data and pivoting

Reshape rainfall, rent, race and treatment records. Decide what one row represents after each pivot.

**[Download student files](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW07/student-files.zip)** · [Open DataCanvas](https://davbachman.github.io/DataCanvas/) · [App guide](../../docs/OPERATIONS.md) · [All assignments](../README.md)

## Get started

1. Extract the ZIP. In DataCanvas, choose **File → Open project** and open `starter.datacanvas`.
2. Keep the original source files, names, storage types and import settings. You can change analytical roles and add helper recipes.
3. Use the exact output names below, including capitalization. Keep repeated rows and missing values unless a task says to remove them. Row order matters where a sort is specified.

## Required outputs

### 1. Recipe `rf_tidy` · 15 points

Pivot January, February and March into a longer table with City, Month and Rainfall. Each measurement is a count of rainy days.

**Keep these columns**

`City`, `Month`, `Rainfall`

### 2. Recipe `rf_averages` · 15 points

Compute the mean rainy-day count per city over the three months.

**Keep these columns**

`City`, `Rainfall`

### 3. Recipe `tidy_rent` · 15 points

Pivot estimate into income and rent, indexed by NAME. Derive RTI = rent/income and sort ascending RTI then NAME. Compare monthly rent to annual income and keep those units in mind.

**Keep these columns**

`NAME`, `income`, `rent`, `RTI`

### 4. Recipe `tidy_race` · 15 points

Pivot race scores into a longer table with Name, Distance (integer) and Score.

**Keep these columns**

`Name`, `Distance`, `Score`

### 5. Recipe `best_scores` · 15 points

Find each runner’s lowest score.

**Keep these columns**

`Name`, `Score`

### 6. Recipe `tidy_results` · 15 points

Pivot treatment/control values into columns, then summarize minima and maxima. Use `min` and `max` as the two values of `statistic`. Use two summaries plus Append tables.

**Keep these columns**

`statistic`, `Cont`, `Treat`

## Concept checks · 10 points

Open `concept-check.html` from the extracted folder in your browser. Answer the questions and select **Download answers.json**. Use the newly downloaded file for submission. These prompts are for review. Any explanations in the tasks above are for your own practice.

1. Five cities have three monthly rainfall measurements each. How many rows are in the longer table?
2. A pivot-wider key appears twice with different values. What is the best next step?
3. If rent is monthly and income is annual, what does rent/income represent?
4. In tidy_race, one row represents what?

## Submit to Gradescope · 100 points total

Choose **Run all outputs** and review **File → Assignment submission checklist**. Check the full row counts as well as the preview. The checklist verifies completeness. Gradescope scores the results automatically.

Upload these files individually to the programming assignment for this homework.

- `submission.datacanvas` — choose **File → Save portable project** and rename the saved file.
- `answers.json` — your completed concept checks.

---

[All assignments](../README.md) · [Gradescope setup for instructors](../README.md#for-instructors) · [Download the autograder](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW07/autograder.zip)
