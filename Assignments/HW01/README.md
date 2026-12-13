# HW01 · Labels, values, and alignment

Match fruit values by label and compare that with choosing rows by position.

**[Download student files](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW01/student-files.zip)** · [Open DataCanvas](https://davbachman.github.io/DataCanvas/) · [App guide](../../docs/RECIPES.md) · [All assignments](../README.md)

## Get started

1. Extract the ZIP. In DataCanvas, choose **File → Open project** and open `starter.datacanvas`.
2. Keep the original source files, names, storage types and import settings. You can change analytical roles and add helper recipes.
3. Use the exact output names below, including capitalization. Keep repeated rows and missing values unless a task says to remove them. Row order matters where a sort is specified.

Use the supplied `position` field for row positions. Keep the fruit labels visible as ordinary columns.

## Required outputs

### 1. Recipe `Fruits` · 8.18 points

Represent the six fruit labels and values as a table named Fruits. Verify the imported values against the original list: apple 15, pear 0, banana 100, orange 32, grapefruit 75, tangerine 61.

**Keep these columns**

`fruit`, `value`

### 2. Recipe `average` · 8.18 points

Compute the mean fruit value as a one-row table, column average.

**Keep these columns**

`average`

### 3. Recipe `UsingLOC` · 8.18 points

Select apple, pear, and banana by their labels. Keep fruit and value.

**Keep these columns**

`fruit`, `value`

### 4. Recipe `UsingILOC` · 8.18 points

Select positions 0, 1, and 2. The upper bound is exclusive, so the selection ends before position 3. Keep fruit and value.

**Keep these columns**

`fruit`, `value`

### 5. Recipe `OverFifty` · 8.18 points

Keep fruits whose values exceed 50.

**Keep these columns**

`fruit`, `value`

### 6. Recipe `Squares` · 8.18 points

Compute the square of each value. Retain fruit and square.

**Keep these columns**

`fruit`, `square`

### 7. Recipe `Citrus` · 8.18 points

Represent orange 10, grapefruit 20, and tangerine 50 as Citrus with fruit and extra columns.

**Keep these columns**

`fruit`, `extra`

### 8. Recipe `CitrusFruits` · 8.18 points

Retain only fruits whose keys appear in citrus. Use a semi join on fruit. Keep fruit and value.

**Keep these columns**

`fruit`, `value`

### 9. Recipe `CitrusSum` · 8.18 points

Match by fruit, add value to extra, and keep fruit and sum. Unmatched fruit keys should not appear.

**Keep these columns**

`fruit`, `sum`

### 10. Recipe `SeriesOfOnes` · 8.18 points

Create a 1000-row one-column table of ones.

**Keep these columns**

`value`

### 11. Recipe `SequentialSeries` · 8.2 points

Create a one-column table containing 0 through 999.

**Keep these columns**

`value`

## Concept checks · 10 points

Open `concept-check.html` from the extracted folder in your browser. Answer the questions and select **Download answers.json**. Use the newly downloaded file for submission. These prompts are for review. Any explanations in the tasks above are for your own practice.

1. The citrus rows are reordered. How should the two fruit tables be aligned?
2. What is the mean of the six original fruit values?
3. What happens to non-citrus fruit in an inner join with citrus?
4. Which position filter corresponds to the original `iloc[0:3]`?

## Submit to Gradescope · 100 points total

Choose **Run all outputs** and review **File → Assignment submission checklist**. Check the full row counts as well as the preview. The checklist verifies completeness. Gradescope scores the results automatically.

Upload these files individually to the programming assignment for this homework.

- `submission.datacanvas` — choose **File → Save portable project** and rename the saved file.
- `answers.json` — your completed concept checks.

---

[All assignments](../README.md) · [Gradescope setup for instructors](../README.md#for-instructors) · [Download the autograder](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW01/autograder.zip)
