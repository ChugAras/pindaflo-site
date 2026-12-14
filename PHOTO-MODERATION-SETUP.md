# Pindaflo photo moderation setup

This adds a private approval dashboard and a separate read-only public feed. It does not replace the existing galleries or the original Google Forms response columns.

## What this adds

- `apps-script/admin/Code.gs` + `Admin.html`: private moderation dashboard.
- `apps-script/public-feed/Code.gs`: read-only JSONP endpoint for approved photos.
- `pindaflo-approved.js`: adds approved submissions to the matching existing category page.

The response sheet must be named `Form_Responses` and have the exact first three headers shown in the current Pindaflo form response sheet:
`Tijdstempel`, `naam huisdier`, `foto huisdier`.

## 1. Deploy the private admin app

1. Open the response spreadsheet and choose **Extensies → Apps Script**.
2. In the Apps Script editor, replace the contents of `Code.gs` with `apps-script/admin/Code.gs`.
3. Add an HTML file named `Admin` and paste in `apps-script/admin/Admin.html`.
4. Save, choose **Deploy → New deployment → Web app**.
5. Set **Execute as: Me** and **Who has access: Only myself**. Do not make the admin app public.
6. Deploy and bookmark the resulting `/exec` URL.

The first visit asks for Google permissions to read the response sheet and change sharing on a photo only when you approve it. The script adds columns D–F (`Categorie`, `Status`, `Beoordeeld op`) when first used. Do not delete or rename the original form response columns.

## 2. Deploy the public read-only feed separately

1. At [script.google.com](https://script.google.com), create a **separate** Apps Script project named `Pindaflo Public Photo Feed`.
2. Paste `apps-script/public-feed/Code.gs` into its `Code.gs`.
3. Save, then **Deploy → New deployment → Web app**.
4. Set **Execute as: Me** and **Who has access: Anyone**.
5. Deploy and copy the web app `/exec` URL.

This project contains only a read-only function. Never add approval or rejection functions to this public project.

## 3. Connect the public feed to GitHub Pages

1. Open `pindaflo-approved.js` in this repository.
2. Replace `VUL_HIER_DE_OPENBARE_FEED_URL_IN` with the public feed `/exec` URL.
3. Commit the change and wait for GitHub Pages to publish.

The category pages load only the matching category. Existing photos remain untouched.

## How approval works

The admin app lists rows without a status. When you select a category and approve, it sets the Drive upload to **Anyone with the link – Viewer**, writes `GOEDGEKEURD` plus the category to the response sheet, and the public feed then returns that photo. Rejection writes `AFGEWEZEN` and never publishes the image.

**Privacy note:** approved photos become publicly viewable because they appear on a public website. Only approve photos you have permission to publish. Rejected files are not made public by this script.

## Google Forms note

Google Forms file-upload questions generally require submitters to sign in to a Google account. The upload link in the response sheet must be a Google Drive file link for the preview and approval action to work.
