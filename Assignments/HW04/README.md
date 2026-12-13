# HW04 · Connected cleaning recipes

Compare groups of characters while keeping track of which observations contribute to each summary.

**[Download student files](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW04/student-files.zip)** · [Open DataCanvas](https://davbachman.github.io/DataCanvas/) · [App guide](../../docs/RECIPES.md) · [All assignments](../README.md)

## Get started

1. Extract the ZIP. In DataCanvas, choose **File → Open project** and open `starter.datacanvas`.
2. Keep the original source files, names, storage types and import settings. You can change analytical roles and add helper recipes.
3. Use the exact output names below, including capitalization. Keep repeated rows and missing values unless a task says to remove them. Row order matters where a sort is specified.

## Required outputs

### 1. Recipe `bio` · 22.5 points

Keep name, height and mass, drop rows missing height or mass, derive height/mass as ratio, and sort ratio ascending then name.

**Keep these columns**

`name`, `height`, `mass`, `ratio`

### 2. Recipe `Human_worlds` · 22.5 points

Count humans by known homeworld. Keep only homeworlds with more than one human.

**Keep these columns**

`homeworld`, `number`

### 3. Recipe `height2mass` · 22.5 points

Drop incomplete homeworld/height/mass rows before averaging. Compute each world’s mean height and mass, then their ratio. Sort ratio then homeworld.

**Keep these columns**

`homeworld`, `height`, `mass`, `ratio`

### 4. Recipe `sexmass` · 22.5 points

For each known sex, compute min_mass, max_mass and mass_diff. Sort descending mass_diff, then sex.

**Keep these columns**

`sex`, `min_mass`, `max_mass`, `mass_diff`

## Concept checks · 10 points

Open `concept-check.html` from the extracted folder in your browser. Answer the questions and select **Download answers.json**. Use the newly downloaded file for submission. These prompts are for review. Any explanations in the tasks above are for your own practice.

1. Why drop rows missing either height or mass before height2mass?
2. To keep worlds with more than one human, when is number > 1 applied?
3. A very large mass is found. What is the best cleaning action first?
4. Which computation gives mass_diff?

## Submit to Gradescope · 100 points total

Choose **Run all outputs** and review **File → Assignment submission checklist**. Check the full row counts as well as the preview. The checklist verifies completeness. Gradescope scores the results automatically.

Upload these files individually to the programming assignment for this homework.

- `submission.datacanvas` — choose **File → Save portable project** and rename the saved file.
- `answers.json` — your completed concept checks.

---

[All assignments](../README.md) · [Gradescope setup for instructors](../README.md#for-instructors) · [Download the autograder](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW04/autograder.zip)
