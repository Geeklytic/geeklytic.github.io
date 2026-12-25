// The pages of /studio. Colours follow src/styles.css.
import { client } from "./client.js";
import { css } from "./style.js";

const head = (nonce, title) => `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>${title}</title><style nonce="${nonce}">${css}</style></head>`;

export const loginPage = (nonce, message = "", closed = false) => `${head(nonce, "Admin sign in")}
<body class="gate"><form class="login" method="post" action="/studio/login"><h1>Geeklytic Labs admin</h1>
<p role="alert">${message}</p>
${closed ? "" : `<label>Password<input name="password" type="password" autocomplete="current-password" required autofocus></label>
<button class="main">Sign in</button>`}</form></body></html>`;

export const studioPage = (nonce) => `${head(nonce, "Geeklytic Labs admin")}
<body><div class="shell">
<aside id="side"><p class="brand">Geeklytic <b>Labs</b></p><nav id="nav" aria-label="Sections"></nav>
<div class="foot"><label class="pick">Import file<input type="file" id="import" accept=".json"></label></div></aside>
<div class="work"><header class="bar"><button type="button" id="menu" aria-label="Menu" aria-controls="side" aria-expanded="false">Menu</button>
<h1 id="title">Overview</h1><div id="tools" class="tools"></div></header>
<main id="main" tabindex="-1"><p class="soft">Loading…</p></main></div></div>
<dialog id="panel" aria-labelledby="panel-title"></dialog><p id="said" role="status"></p>
<script nonce="${nonce}">${client}</script></body></html>`;
