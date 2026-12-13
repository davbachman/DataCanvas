# HW08 · Text fields and column names

Clean song titles and airport time zones. Practice changing column labels independently of the values they contain.

**[Download student files](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW08/student-files.zip)** · [Open DataCanvas](https://davbachman.github.io/DataCanvas/) · [App guide](../../docs/TEACHING.md) · [All assignments](../README.md)

## Get started

1. Extract the ZIP. In DataCanvas, choose **File → Open project** and open `starter.datacanvas`.
2. Keep the original source files, names, storage types and import settings. You can change analytical roles and add helper recipes.
3. Use the exact output names below, including capitalization. Keep repeated rows and missing values unless a task says to remove them. Row order matters where a sort is specified.

Use the `track` field in the supplied data. Check the rename preview for collisions before applying the change.

## Required outputs

### 1. Recipe `NewBillboard` · 45 points

Remove rownames. Use Rename multiple columns to remove prefix wk from wk1–wk76, producing 1–76. Preview the labels and verify no collisions. Extract year, month, day as text from date.entered. Combine artist and track with / into ArtistTrack. Keep titles containing the case-sensitive substring The. Drop date.entered, artist, track. Keep all 76 week columns. You can use Split column or regex extraction.

**Keep these columns**

`1–76`, `year`, `month`, `day`, `ArtistTrack`

### 2. Recipe `FAAstations` · 45 points

Split tzone at the first / into tzcountry and tzcity. Replace underscores in tzcity with spaces. Keep only names containing Station and preserve all original columns.

**Keep these columns**

`rownames`, `faa`, `name`, `lat`, `lon`, `alt`, `tz`, `dst`, `tzone`, `tzcountry`, `tzcity`

## Concept checks · 10 points

Open `concept-check.html` from the extracted folder in your browser. Answer the questions and select **Download answers.json**. Use the newly downloaded file for submission. These prompts are for review. Any explanations in the tasks above are for your own practice.

1. Which operation changes wk12 to 12 without altering its measured values?
2. Does case-sensitive substring The necessarily mean the complete word The?
3. For America/New_York, what should tzcity contain after cleaning?
4. Which original field is used in the current billboard snapshot?

## Submit to Gradescope · 100 points total

Choose **Run all outputs** and review **File → Assignment submission checklist**. Check the full row counts as well as the preview. The checklist verifies completeness. Gradescope scores the results automatically.

Upload these files individually to the programming assignment for this homework.

- `submission.datacanvas` — choose **File → Save portable project** and rename the saved file.
- `answers.json` — your completed concept checks.

---

[All assignments](../README.md) · [Gradescope setup for instructors](../README.md#for-instructors) · [Download the autograder](https://raw.githubusercontent.com/davbachman/DataCanvas/main/Assignments/HW08/autograder.zip)
