# eejay98.github.io

Research CV site for Jaehee Kim, built with Jekyll and served by GitHub Pages.
Pushing to `main` rebuilds the site automatically — no local build is required.

## Updating content

| What | Where |
| --- | --- |
| Name, email, social links, CV link | `_config.yml` |
| About text | `index.html` (top section) |
| News | `_data/news.yml` |
| Education | `_data/education.yml` |
| Experience | `_data/experience.yml` (sorted by `end`; ongoing roles first) |
| Publications | `_data/publications.yml` (add `selected: true` to show on the home page) |
| Recognition | `_data/awards.yml` |
| Colors, layout | `assets/css/main.css` |

Images live in `assets/img/` (`jaehee.jpg`, `postech.png`, `umich.png`, `favicon.svg`).

## Local preview (optional)

Requires Ruby.

```
bundle install
bundle exec jekyll serve
```

Then open http://localhost:4000.
