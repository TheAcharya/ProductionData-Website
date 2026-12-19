---
icon: octicons/video-24
title: "Reviewing Roles"
social:
  cards_layout: branded-image
  cards_layout_options:
    background_image: docs/assets/content-banner-excel.png
---
# Reviewing Roles

![](/assets/content-banner-excel.png)
/// caption
///

## Configuration Setup

![Create Configuration for Roles](/assets/pd-reviewing-roles-01.gif)
/// caption
Create Configuration for Roles
///

1. [Create Your Configuration](/user-guide/configurations/#add-configuration).
2. Select your desired Export Destination by clicking on the [Folder Icon](/user-guide/general/#export-destination).
3. Switch to `Manual` [Export Mode](/user-guide/general/#export-mode) so [Roles](/user-guide/roles) stays open while you review.
4. Return to Configurations to [Update Active Configuration](/user-guide/configurations/#update-active-configuration).

!!! info "Info"
    Disabled roles are omitted from Role Inventory and from Markers, Keywords, Titles & Generators, Video & Audio Effects, Speed Change Effects, and Summary. `Transitions`, `Non-Standard Effects & Templates`, and `Media Summary` are unchanged. Role enable and disable choices are saved with the active Configuration when you update it.

## Review Roles

<video class="docs-videojs" controls width="1920" preload="auto" playsinline>
  <source src="/assets/pd-reviewing-roles-02.mp4" type="video/mp4">
Your browser does not support the video tag.
</video>

<br>

1. Drag and drop your `.fcpxml` or `.fcpxmld` file onto [Roles](/user-guide/roles), or drag a timeline / compound clip from Final Cut Pro.
2. Review the `Video` and `Audio` tabs. Enable or disable roles as needed — or use `Enable All` / `Disable All` for the selected tab.
3. Switch to [Extract](/user-guide/extract) and press `Start Export`.
4. **Production Data** will create an Excel workbook (`.xlsx`) that includes only the enabled roles on those sheets.
