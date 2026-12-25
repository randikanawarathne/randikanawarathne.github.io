# Randika Nawarathne: portfolio

Live site: https://randikanawarathne.github.io

A static site in plain HTML, CSS and JavaScript. No build step, framework or external requests on load. GitHub Pages serves the repository as it is.

## Files

```text
index.html    All content, including the project cards and case study dialogs
styles.css    Theme, layout, the 3D hero and the ERP demo
app.js        ERP demo, 3D tilt, theme, filters, email copy, contact form
assets/       Font (Archivo, SIL Open Font License), hero layers, portrait, sharing image, CV
```

## Run it locally

```sh
python -m http.server 8000
```

## Add a project

1. Copy a `<li class="card">` in `index.html` and set `data-category` to one or more of `business`, `web`, `ai`.
2. For a case study, copy a `<dialog class="case">`, give it a new `id`, and point the card button's `commandfor` at that `id`.

## Contact

The contact form posts to Formspree. Email: randikasl1234@gmail.com
