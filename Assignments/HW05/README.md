# HW05 · Within-group selection

How does a minimum group size change the average of the three shortest characters on each world?

**[Download student files](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW05/student-files.zip)** · [Open DataCanvas](https://davbachman.github.io/DataCanvas/) · [App guide](../../docs/TEACHING.md) · [All assignments](../README.md)

## Get started

1. Extract the ZIP. In DataCanvas, choose **File → Open project** and open `starter.datacanvas`.
2. Keep the original source files, names, storage types and import settings. You can change analytical roles and add helper recipes.
3. Use the exact output names below, including capitalization. Keep repeated rows and missing values unless a task says to remove them. Row order matters where a sort is specified.

Choose **First k within groups** with `row_number`. Count tied characters separately. Use `rownames` as the secondary key to make the result reproducible.

## Required outputs

### 1. Recipe `brown_eyes` · 22.5 points

Find homeworlds where every listed character has brown eyes. Count a missing eye color as not established to be brown. Return homeworld only.

**Keep these columns**

`homeworld`

### 2. Recipe `tallest` · 22.5 points

Use First k within groups, k=1, grouping by homeworld. Exclude missing homeworlds and ordering values. Order height descending then rownames ascending with row_number. Sort the result by decreasing height then homeworld. Keep homeworld, name, height.

**Keep these columns**

`homeworld`, `name`, `height`

### 3. Recipe `shortest3_avg` · 22.5 points

Use First k within groups with k=3 and row_number, grouped by homeworld, ordered height then rownames ascending. Exclude missing homeworlds and ordering values. Retain groups smaller than k. Then average selected heights by homeworld as avg and sort avg then homeworld.

**Keep these columns**

`homeworld`, `avg`

### 4. Recipe `at_least_three` · 22.5 points

Use First k within groups with k=3 and row_number, grouped by homeworld, ordered height then rownames ascending. Exclude missing homeworlds and ordering values. Enable Require at least k valid observations per group. Then average selected heights by homeworld as avg and sort avg then homeworld.

**Keep these columns**

`homeworld`, `avg`

## Concept checks · 10 points

Open `concept-check.html` from the extracted folder in your browser. Answer the questions and select **Download answers.json**. Use the newly downloaded file for submission. These prompts are for review. Any explanations in the tasks above are for your own practice.

1. Two characters have equal heights. Why include rownames in the ordering?
2. For heights 100, 100, 110, what ranks does dense_rank produce when ordered only by height?
3. A world has two known heights and five missing heights. Is it eligible for at_least_three?
4. What is the difference between the three shortest characters and the three smallest distinct heights?

## Submit to Gradescope · 100 points total

Choose **Run all outputs** and review **File → Assignment submission checklist**. Check the full row counts as well as the preview. The checklist verifies completeness. Gradescope scores the results automatically.

Upload these files individually to the programming assignment for this homework.

- `submission.datacanvas` — choose **File → Save portable project** and rename the saved file.
- `answers.json` — your completed concept checks.

---

[All assignments](../README.md) · [Gradescope setup for instructors](../README.md#for-instructors) · [Download the autograder](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW05/autograder.zip)
