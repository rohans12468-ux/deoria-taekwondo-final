# React migration

## Local preview

Run `npm install` and `npm run dev` to preview the site. Run `npm run build` and `npm run preview` to preview the production output.

The pages retain their original HTML URLs. Page metadata and styles remain in the HTML entry files. React components and hooks live in `src/`, and the original media URLs are in `src/generated/`. The original static asset paths are copied into the build.

## Verification

After building, run `npm run test:chat` for server function tests and `npm run test:browser` for browser smoke tests. The browser test requires Chrome or Edge. Set `CHROME_PATH` if it is installed in a nonstandard location.

The tests use simulated AI responses and do not require API keys. For a local Netlify Functions preview, use the Netlify CLI if installed. Provider keys belong in Netlify environment variables named `GEMINI_API_KEY`, `GROQ_API_KEY` and `OPENROUTER_API_KEY` as applicable.

## Netlify

The existing project should use `npm run build` with publish directory `dist`. Functions remain in `netlify/functions`. Keep the existing production branch and environment variables in the Netlify project settings. Check the deploy preview and a real chat request before merging.

The original repository contained no sitemap, robots file or admin interface. No replacements were added.
