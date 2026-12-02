# Matrix Movies catalogue preview

This is a static catalogue prototype. It uses fictional, non-orderable sample
titles so you can test search, sorting, filters, and the shortlist without
listing or distributing films from a personal video folder.

## Run locally

Start the portfolio preview with `LAUNCH_PORTFOLIO.bat`, then open
`http://127.0.0.1:8000/projects/movie-shop/`. The page loads `catalog.json` over
HTTP; opening the HTML file directly may prevent the catalogue from loading.

## Add permitted poster images

Place images you own or are licensed to use under
`projects/movie-shop/images/posters/`, then set that title's `posterImage` in
`catalog.json`, for example `images/posters/quiet-orbit.jpg`. The page accepts
only same-site relative image paths.

Before adding real titles, confirm that you have the right to list and sell or
distribute them. Sample entries cannot be ordered. The demo has no payment,
streaming, or download feature.
