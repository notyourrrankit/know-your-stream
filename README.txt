KNOW YOUR STREAM — NETLIFY PACKAGE

Contents:
index.html
netlify.toml
netlify/functions/chat.mjs

Upload the EXTRACTED CONTENTS into the ROOT of your existing GitHub repository. Do not upload the ZIP as one file. Preserve the folder path netlify/functions/chat.mjs.

Then connect the existing Netlify site to this GitHub repository and deploy.

Netlify Environment Variables:
GEMINI_API_KEY = your private Google AI Studio key
Optional GEMINI_MODEL = gemini-helium

Save variables and trigger a fresh deploy. Confirm chat appears in Netlify > Functions.

Never put the API key in HTML or GitHub. Never share it in screenshots or chat.
PDF download uses html2pdf.js from a CDN and needs an internet connection.
Default model gemini-helium; if your API account does not have access, set GEMINI_MODEL to a model enabled for your key, e.g. gemini-3.8-flash.
