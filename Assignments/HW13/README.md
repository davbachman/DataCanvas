# HW13 · Scatterplots and visual encodings

Use position, color, shape and size to compare engine displacement and fuel economy across vehicle groups.

**[Download student files](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW13/student-files.zip)** · [Open DataCanvas](https://davbachman.github.io/DataCanvas/) · [App guide](../../docs/CHARTS.md) · [All assignments](../README.md)

[View the target figures](target-visualizations.pdf). The PDF is also in the download. Follow the instructions below where the styling differs. Grading checks the chart data and settings. You may choose other readable styling details.

## Get started

1. Extract the ZIP. In DataCanvas, choose **File → Open project** and open `starter.datacanvas`.
2. Keep the original source files, names, storage types and import settings. You can change analytical roles and add helper recipes.
3. Use the exact output names below, including capitalization. Keep repeated rows and missing values unless a task says to remove them. Row order matters where a sort is specified.

## Required outputs

### 1. Recipe `mpg_data` · 20 points

Use all mpg records as mpg_data. Retain original columns. Add Set category order blocks for cyl and year with nominal roles, preserving numeric storage.

**Keep these columns**

`rownames`, `manufacturer`, `model`, `displ`, `year`, `cyl`, `trans`, `drv`, `cty`, `hwy`, `fl`, `class`

### 2. Chart `City Mileage vs Displacement` · 20 points

Recreate figure 1 with displacement on X, city MPG on Y, cylinder count mapped to both color and shape. Set cyl’s analytical role to nominal in the recipe. Include a legend.

### 3. Chart `City vs Highway mileage for various car classes` · 20 points

Recreate figure 2 with cty on X, hwy on Y, class as color, year as shape. Treat year as nominal.

### 4. Chart `How displacement affects mileage` · 20 points

Recreate figure 3 with class on X, displ on Y, city MPG mapped to point size. Explain how to read the size legend.

## Concept checks · 20 points

Open `concept-check.html` from the extracted folder in your browser. Answer the questions and select **Download answers.json**. Use the newly downloaded file for submission. These prompts are for review. Any explanations in the tasks above are for your own practice.

1. Why should cyl and year be nominal when mapped to shapes here?
2. If larger points encode cty, what does a larger point mean?
3. Does a downward displacement/MPG association prove causation?
4. What improves accessibility when color distinguishes cylinders?

## Submit to Gradescope · 100 points total

Choose **Run all outputs** and review **File → Assignment submission checklist**. Check the full row counts as well as the preview. The checklist verifies completeness. Gradescope scores the results automatically.

Upload these files individually to the programming assignment for this homework.

- `submission.datacanvas` — choose **File → Save portable project** and rename the saved file.
- `answers.json` — your completed concept checks.

Your saved project contains the charts. You can leave screenshots and the target PDF out of the submission.

---

[All assignments](../README.md) · [Gradescope setup for instructors](../README.md#for-instructors) · [Download the autograder](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW13/autograder.zip)
