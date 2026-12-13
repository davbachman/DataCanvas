# HW00 · From arrays to tables

Build a table from a sequence and see what changes when you summarize across rows or down columns.

**[Download student files](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW00/student-files.zip)** · [Open DataCanvas](https://davbachman.github.io/DataCanvas/) · [App guide](../../docs/QUICKSTART.md) · [All assignments](../README.md)

## Get started

1. Extract the ZIP. In DataCanvas, choose **File → Open project** and open `starter.datacanvas`.
2. Keep the original source files, names, storage types and import settings. You can change analytical roles and add helper recipes.
3. Use the exact output names below, including capitalization. Keep repeated rows and missing values unless a task says to remove them. Row order matters where a sort is specified.

Use zero-based positions. The first row of `grid` holds values 1 through 10 in `c0` through `c9`. For the concept questions, interpret `P = X × transpose(Y)` as matrix multiplication. Work out the requested entries separately. For `s`, start with `grid` so you still have `row_id`. The required `Y` contains only `c0` through `c9`. Recipe tools → Transform multiple columns lets you apply one expression to all ten measurements.

## Required outputs

### 1. Recipe `X` · 10 points

Create X with 100 rows and ten columns c0–c9, all equal to 1. Start from the 100-row grid, keep row_id, derive ten constant columns, then remove row_id.

**Keep these columns**

`c0`, `c1`, `c2`, `c3`, `c4`, `c5`, `c6`, `c7`, `c8`, `c9`

### 2. Recipe `y` · 10 points

Derive the values 1 through 1000 from index. Keep only value. Name the recipe y.

**Keep these columns**

`value`

### 3. Recipe `Y` · 10 points

Create Y by selecting c0–c9 from grid. Inspect its 100 × 10 shape. Trace how the sequence maps to the grid.

**Keep these columns**

`c0`, `c1`, `c2`, `c3`, `c4`, `c5`, `c6`, `c7`, `c8`, `c9`

### 4. Recipe `z` · 10 points

Create z as a branch of y. It is a 1000-row, one-column table. Explain why DataCanvas cannot distinguish a one-dimensional array from a two-dimensional one-column array.

**Keep these columns**

`value`

### 5. Recipe `A` · 10 points

Select the first five rows and zero-based columns 2–5 of Y. Keep exactly c2, c3, c4, c5.

**Keep these columns**

`c2`, `c3`, `c4`, `c5`

### 6. Recipe `b` · 10 points

Keep values divisible by 3 and strictly between 20 and 70.

**Keep these columns**

`value`

### 7. Recipe `Z` · 10 points

For each c0–c9, compute sqrt(Y) + X. Keep the original ten column names in Z.

**Keep these columns**

`c0`, `c1`, `c2`, `c3`, `c4`, `c5`, `c6`, `c7`, `c8`, `c9`

### 8. Recipe `m` · 10 points

Summarize to one row containing the maximum of each of the ten Y columns.

**Keep these columns**

`c0`, `c1`, `c2`, `c3`, `c4`, `c5`, `c6`, `c7`, `c8`, `c9`

### 9. Recipe `s` · 10 points

For each row of Y, compute the sum of c0 through c9. Start from grid to keep row_id. Return row_id and sum.

**Keep these columns**

`row_id`, `sum`

## Concept checks · 10 points

Open `concept-check.html` from the extracted folder in your browser. Answer the questions and select **Download answers.json**. Use the newly downloaded file for submission. These prompts are for review. Any explanations in the tasks above are for your own practice.

1. Which statement correctly describes y and z in DataCanvas?
2. In the original Y, what is the value at zero-based row 3, column 5?
3. For P = X × transpose(Y), how many columns does P have?
4. What is P[5,5] (zero-based indices)? This is matrix multiplication.

## Submit to Gradescope · 100 points total

Choose **File → Run and validate for submission**. Review the checklist and full row counts. A successful check confirms the file can reopen and the outputs compute. Gradescope scores your answers separately.

Upload these files individually to the programming assignment for this homework.

- `submission.datacanvas` — choose **File → Save portable project** and rename the saved file.
- `answers.json` — your completed concept checks.

---

[All assignments](../README.md)
