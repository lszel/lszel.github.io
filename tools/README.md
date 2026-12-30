# Local editorial workflow

Keep the original images, drafts and private projects outside this repository.
Only copy reviewed, approved content into the public source tree. The draft
flag hides rendered pages but cannot protect files committed to Git.

Articles use src/content/articles/<slug>.md. Use a lowercase hyphenated slug.
Required front matter fields are title, description, date, category and
draft (explicitly false for release). Optional fields are tags (array),
project, repository, series with part (positive integer), featured and cover.
Use YYYY-MM-DD dates. A future date requires a new build on or after that date.

Copy approved media/<slug>/ to public/media/<slug>/ or generate WebP files
with npm run media -- slug cover.png figure1.png. Reference the generated
/media/slug/cover.webp in front matter and /media/slug/figure-1.webp in Markdown.
The build checks media references and the total size including Pagefind.
Run npm ci, npm run build and npm run preview. Search uses the production index.

## Isolated test data

With Node 22+, Playwright and Edge available, run node tools/check.cjs
after building. To test 500 synthetic articles, run node tools/sample.mjs
from the repository root. Change to the printed temporary directory and run:

    node tools/media.mjs test public/images/author.png public/images/workshop.png
    npm run build
    node ../../tools/check.cjs

The fixture shares media across articles and cannot predict final storage.
Never deploy the temporary directory.
