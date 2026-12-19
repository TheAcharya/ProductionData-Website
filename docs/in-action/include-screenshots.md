---
icon: octicons/video-24
title: "Include Screenshots"
social:
  cards_layout: branded-image
  cards_layout_options:
    background_image: docs/assets/content-banner-excel.png
---
# Include Screenshots

![](/assets/content-banner-excel.png)
/// caption
///

## Configuration Setup

![Create Configuration for Excel](/assets/pd-include-screenshots-01.gif)
/// caption
Create Configuration for Excel
///

1. [Create Your Configuration](/user-guide/configurations/#add-configuration).
2. Select your desired Export Destination by clicking on the [Folder Icon](/user-guide/general/#export-destination).
3. Select `Automatic` or `Manual` [Export Mode](/user-guide/general/#export-mode). `Automatic` <span class="md-badge">Default</span> begins the export as soon as a project is received.
4. Enable [Include Screenshots in Role Inventory](/user-guide/general/#include-screenshots-in-role-inventory) under Export Options.
5. Optionally, under [Sheets](/user-guide/general/#sheets), enable the report worksheets you need — or turn on `Full Report` to include every optional sheet.
6. Optionally, under [Columns](/user-guide/general/#columns), enable or disable the columns that appear on role inventory sheets.
7. Return to Configurations to [Update Active Configuration](/user-guide/configurations/#update-active-configuration).

!!! info "Info"
    By <span class="md-badge">Default</span>, screenshots are omitted. `Include Screenshots in Role Inventory` adds a `Screenshot` column in the Excel workbook (`.xlsx`) and saves full-frame PNGs in a `Screenshots` folder beside it. The PDF does not include screenshots. The `Screenshot` column is not listed under Columns.

### Optional Sheet Selection

![Sheets](/assets/pd-general-settings-sheets.png)
/// caption
Sheets
///

On the [Sheets](/user-guide/general/#sheets) tab, choose which worksheets appear in the Excel workbook (`.xlsx`):

- Turn on `Full Report` to enable every optional sheet at once, or
- Enable sheets individually — for example `Markers`, `Keywords`, `Titles & Generators`, `Summary`, or `Media Summary`

A summary of enabled sheets is also shown in the status bar on [Extract](/user-guide/extract).

### Optional Column Selection

![Columns](/assets/pd-general-settings-columns.png)
/// caption
Columns
///

On the [Columns](/user-guide/general/#columns) tab, use the table to turn individual columns on or off. Disabled columns are omitted from the export. Press `Enable All` or `Disable All` when you need a quick reset.

The `Screenshot` column is controlled under [Export Options](/user-guide/general/#include-screenshots-in-role-inventory), not on this Columns tab.

## Final Cut Pro to Excel Spreadsheet

<video class="docs-videojs" controls width="1920" preload="auto" playsinline>
  <source src="/assets/pd-include-screenshots-02.mp4" type="video/mp4">
Your browser does not support the video tag.
</video>

<br>

1. Drag and drop your `.fcpxml` or `.fcpxmld` file onto [Extract](/user-guide/extract), or drag a timeline / compound clip from Final Cut Pro.
2. **Production Data** will begin the export.
3. If `Choose Media Folder` appears, select the original media folder, the proxy folder, a Final Cut Pro library (`.fcpbundle`), or an enclosing folder, then press `Grant Access`. Cancelling this first prompt cancels that export.
4. The same `Choose Media Folder` panel may appear again for unread proxy or transcoded media — even after original media was granted. Grant the proxy folder the same way. Original and proxy media often live in different folders.
5. If remaining files still cannot be read, choose `Choose Another Folder`, `Continue Without Remaining Screenshots`, or `Cancel Export`.
6. **Production Data** will create an Excel workbook (`.xlsx`) in your Export Destination, with `Source In` frame grabs in the Role Inventory `Screenshot` column and full-frame PNGs in a `Screenshots` folder beside the workbook.

!!! info "Info"
    Titles, generators, and audio-only rows leave the Screenshot cell blank and are left out of the `Screenshots` folder. If media cannot be read after you grant access — or you continue without remaining screenshots — leftover cells stay blank and those rows are left out of the folder. The rest of the workbook still exports. See also [General › Include Screenshots in Role Inventory](/user-guide/general/#include-screenshots-in-role-inventory).
