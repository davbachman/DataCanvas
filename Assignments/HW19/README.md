# HW19 · Exporting to R and cross-language comparison

Compare R, pandas and SQL for the same analysis. Identify which steps use DuckDB and how missing values affect the result.

**[Download student files](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW19/student-files.zip)** · [Open DataCanvas](https://davbachman.github.io/DataCanvas/) · [App guide](../../docs/EXPORTS.md) · [All assignments](../README.md)

## Get started

1. Extract the ZIP. In DataCanvas, choose **File → Open project** and open `starter.datacanvas`.
2. Keep the original source files, names, storage types and import settings. You can change analytical roles and add helper recipes.
3. Use the exact output names below, including capitalization. Keep repeated rows and missing values unless a task says to remove them. Row order matters where a sort is specified.

Start with this assignment’s own project. Recreate the two recipes even if you completed HW18. Run all outputs before exporting. You can read the generated code without installing R or Python.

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

- Use **Code exports** to compare R, pandas and SQL for the filters, subtraction, grouping, mean and sort. Use the ID mapping to match the code to your column names.
- Inspect `coverage.json` for the backend of each step. Compare `install.R` and `requirements.txt`. Consider when DuckDB is required, how missing mileage affects the results and what happens to charts and reports.

## Concept checks · 40 points

Open `concept-check.html` from the extracted folder in your browser. Answer the questions and select **Download answers.json**. Use the newly downloaded file for submission. These prompts are for review. Any explanations in the tasks above are for your own practice.

1. Inspect class_summary (or its exported result). What is the total n across all classes?
2. For a car with hwy = 30 and cty = 22, what is the derived gap?
3. In the SQL export, WHERE ("s_mpg_4" = 2008) and WHERE ("s_mpg_9" >= 25) filter year and highway MPG. Which pipeline do those conditions begin?
4. You replace a CSV in original/ but leave sources.json unchanged. What should you expect?
5. In the R summary, group_by(across(all_of(c("s_mpg_11")))) precedes n() and mean(..., na.rm = TRUE). What does this do?
6. How do you determine whether a specific R step uses tidyverse or SQL?
7. A retained car has missing cty. What happens to gap and its contribution to the mean?
8. Which output is NOT recreated as plotting code by these recipe exports?

## Submit to Gradescope · 100 points total

Choose **Run all outputs** and review **File → Assignment submission checklist**. Check the full row counts as well as the preview. The checklist verifies completeness. Gradescope scores the results automatically.

Upload these files individually to the programming assignment for this homework.

- `submission.datacanvas` — choose **File → Save portable project** and rename the saved file.
- `answers.json` — your completed concept checks.
- `r-export.zip` — R / tidyverse export with source assets.
- `pandas-export.zip` — Python / pandas export with source assets.

---

[All assignments](../README.md) · [Gradescope setup for instructors](../README.md#for-instructors) · [Download the autograder](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW19/autograder.zip)
