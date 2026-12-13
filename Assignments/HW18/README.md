# HW18 · Exporting to SQL and Pandas

Trace a vehicle filter and grouped summary through the SQL and pandas exports. You can read the code without installing Python.

**[Download student files](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW18/student-files.zip)** · [Open DataCanvas](https://davbachman.github.io/DataCanvas/) · [App guide](../../docs/EXPORTS.md) · [All assignments](../README.md)

## Get started

1. Extract the ZIP. In DataCanvas, choose **File → Open project** and open `starter.datacanvas`.
2. Keep the original source files, names, storage types and import settings. You can change analytical roles and add helper recipes.
3. Use the exact output names below, including capitalization. Keep repeated rows and missing values unless a task says to remove them. Row order matters where a sort is specified.

Use **Run all outputs** before exporting. The SQL targets DuckDB 1.5.4. Use **Code exports** to match column labels with the IDs that appear in the generated code.

## Required outputs

### 1. Recipe `efficient_cars` · 25 points

From mpg, keep year 2008 and hwy ≥ 25, derive gap = hwy − cty, and retain manufacturer, model, class, cty, hwy, gap. Name the recipe efficient_cars.

**Keep these columns**

`manufacturer`, `model`, `class`, `cty`, `hwy`, `gap`

### 2. Recipe `class_summary` · 25 points

Branch from efficient_cars. Group by class and compute n and mean_gap. Sort mean_gap decreasing, then class ascending.

**Keep these columns**

`class`, `n`, `mean_gap`

## Export and inspect the code · 10 points

Download each complete ZIP with its source assets. Rename the ZIPs as shown below. Each export is worth 5 points. Leave the contents unchanged.

- In **Code exports**, compare the SQL and Python views. Locate both filters, the subtraction, the grouping, the mean and the final sort. Predict what changes if the threshold rises from 25 to 30.
- Use `coverage.json` to identify the execution backend and `requirements.txt` to check dependencies. Compare `sources.json` with the files in `original/`. Which data would the script read if you edited just the original CSV?

## Concept checks · 40 points

Open `concept-check.html` from the extracted folder in your browser. Answer the questions and select **Download answers.json**. Use the newly downloaded file for submission. These prompts are for review. Any explanations in the tasks above are for your own practice.

1. Inspect class_summary (or its exported result). What is the total n across all classes?
2. For a car with hwy = 30 and cty = 22, what is the derived gap?
3. In the SQL export, WHERE ("s_mpg_4" = 2008) and WHERE ("s_mpg_9" >= 25) filter year and highway MPG. Which pipeline do those conditions begin?
4. You replace a CSV in original/ but leave sources.json unchanged. What should you expect?
5. The Pandas derive line subtracts df["s_mpg_8"] from df["s_mpg_9"]. Map these IDs using project.json. Which quantity is being calculated?
6. The Code exports view and coverage.json label a step as SQL. What does this mean?
7. What happens if the highway threshold changes from 25 to 30?
8. Does the Pandas export guarantee that every operation is pure Pandas?

## Submit to Gradescope · 100 points total

Choose **Run all outputs** and review **File → Assignment submission checklist**. Check the full row counts as well as the preview. The checklist verifies completeness. Gradescope scores the results automatically.

Upload these files individually to the programming assignment for this homework.

- `submission.datacanvas` — choose **File → Save portable project** and rename the saved file.
- `answers.json` — your completed concept checks.
- `sql-export.zip` — SQL export with source assets.
- `pandas-export.zip` — Python / pandas export with source assets.

---

[All assignments](../README.md) · [Gradescope setup for instructors](../README.md#for-instructors) · [Download the autograder](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW18/autograder.zip)
