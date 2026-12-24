# eejay98.github.io

Research CV site for Jaehee Kim, built with Jekyll and served by GitHub Pages.
Pushing to `main` rebuilds the site automatically — no local build is required.

## Updating content

| What | Where |
| --- | --- |
| Name, tagline, email, social links, CV link | `_config.yml` |
| About text, research interests | `index.html` (`about` and `research` sections) |
| News | `_data/news.yml` |
| Education | `_data/education.yml` |
| Experience | `_data/experience.yml` (sorted by `end`; ongoing roles first) |
| Publications | `_data/publications.yml` (add `selected: true` to show before the list is opened) |
| Recognition | `_data/awards.yml` |
| Colors, layout | `assets/css/main.css` |
| Tanner graph on the home page | `assets/js/tanner.js` |

First-author papers are highlighted automatically: your name comes first in `authors`,
or it is starred (`Jaehee Kim*`) with `note: "*equal contribution"`.

Images live in `assets/img/` (`jaehee.jpg`, `postech.png`, `umich.png`, `favicon.svg`).

## Local preview (optional)

Requires Ruby.

```
bundle install
bundle exec jekyll serve
```

Then open http://localhost:4000.
