// generate.js
// Reads every *.json file in /data, builds one static HTML page per
// component, plus a sitemap.xml. Run with: node generate.js

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const OUT_DIR = path.join(__dirname, 'output');
const SITE_URL = 'https://pinspector.com'; // change to your real domain


function loadComponents() {
    const files = fs.readdirSync(DATA_DIR).filter(f => f.endsWith('.json'));
    return files.map(f => {
        const filePath = path.join(DATA_DIR, f);
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        const stats = fs.statSync(filePath);
        data._lastmod = stats.mtime.toISOString().split('T')[0]; // YYYY-MM-DD
        return data;
    });
}

function renderPinTable(pins) {
    const rows = pins
        .map(p => `<tr><td>${p.number}</td><td>${p.name}</td><td>${p.function}</td></tr>`)
        .join('\n');
    return `<table class="pin-table">
    <thead><tr><th>Pin</th><th>Name</th><th>Function</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>`;
}

function renderSpecs(specs) {
    return specs.map(s => `<li><strong>${s.label}:</strong> ${s.value}</li>`).join('');
}

function renderLinks(links) {
    return links
        .map(l => `<a href="${l.url}" target="_blank" rel="noopener noreferrer">${l.label}</a>`)
        .join(' &nbsp;|&nbsp; ');
}

function renderBuyLinks(links) {
    return links
        .map(l => `<a href="${l.url}" target="_blank" rel="noopener noreferrer">${l.label}</a>`)
        .join(' &nbsp;|&nbsp; ');
}

function renderRelated(relatedIds, allComponents) {
    if (!relatedIds || relatedIds.length === 0) return '';
    const items = relatedIds
        .map(id => {
            const component = allComponents.find(c => c.id.toLowerCase() === id.toLowerCase());
            if (component) {
                return `<a href="/components/${component.category.toLowerCase().replaceAll(" ", "")}/${component.id}.html">${component.name}</a>`;
            }
            return `<a href="/error.html">${id.toUpperCase()}</a>`;
        })
        .join(' ');

    return `<div class="related"><h2>Related components</h2>${items}</div>`;
}

function renderPage(component, allComponents, navlinks) {
    const description = component.summary.slice(0, 155);
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${component.name} Pinout & Datasheet Summary | Pinspector</title>
<meta name="description" content="${description}">

<meta property="og:type" content="website">
<meta property="og:title" content="${component.name} Pinout & Datasheet Summary | Pinspector">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${SITE_URL}/components/${component.category.toLowerCase().replaceAll(" ", "")}/${component.id}.html">
<meta property="og:image" content="${SITE_URL}/src/og-default.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${component.name} Pinout & Datasheet Summary">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${SITE_URL}/src/og-default.png">

<link rel="canonical" href="${SITE_URL}/components/${component.category.toLowerCase().replaceAll(" ", "")}/${component.id}.html">

<link rel="icon" type="image/svg+xml" href="/icon.svg" /> <!-- Standard PNG favicons (Google Search & Android) -->
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
<link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
<link rel="manifest" href="/manifest.json">
<link rel="shortcut icon" href="/favicon.ico" /> <!-- Apple Touch Icon for iOS -->

<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Stack+Sans+Headline:wght@200..700&family=Stack+Sans+Notch:wght@200..700&family=Stack+Sans+Text:wght@200..700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css">
</head>
<body>
  <nav class="navbar">
    <div class="logobox">
      <a href="/"><img src="/src/logo.png" alt="Pinspector Logo" srcset=""></a>
      <a href="/" class="logo">Pinspector</a></div>
    <input id = "searchbar" type="search" placeholder="Search by Name (ex: NE555, etc)">

    <div class="nav-links">${navlinks}</div>

  </nav>

  <div class="breadcrumb">
    <a href="/">Home</a> / <a href="/category/${component.category.toLowerCase()}.html">${component.category}</a> / ${component.name}
  </div>

  
  <div class="namebox"><h1>${component.name}</h1><a href="/category/${component.category.toLowerCase()}.html"><span class="tag">${component.category}</span></a></div>
  ${component.aliases && component.aliases.length ? `<p class="aliases">Also known as: ${component.aliases.join(', ')}</p>` : ''}

  <div class="details-grid">
    <div class="box image">
      <img src="${component.image}" alt="${component.name} pinout diagram">
    </div>
    <div class="box pins">
      ${renderPinTable(component.pins)}
    </div>
    <div class="box description">
      <h2>Summary</h2>
      <p>${component.summary}</p>
      <ul>${renderSpecs(component.specs)}</ul>
    </div>
  </div>

  <div class="external-links">
    <div class="links">
      <h2>Reference links</h2>
      ${renderLinks(component.links)}
    </div>

    ${renderRelated(component.related, allComponents)}
  </div>
  <!-- <div class="buybox">                     -->
  <!--   <h2>Buy this component:</h2>           -->
  <!--   ${renderBuyLinks(component.buylinks)}  -->
  <!--   <div class="ads">space for ads</div>   -->
  <!-- </div>                                   -->
  <footer>
    <div class="footer-content">
      <div class="footer-left">
        <div class="footer-logobox">
          <a href="/"><img src="/src/logo.png" alt="Pinspector Logo" srcset=""></a>
          <a href="/" class="logo">Pinspector</a>
        </div>
        <div class="footer-links">
          <a class="footlink" href="/index.html">Home Page</a>
          <a class="footlink" href="/about.html">About Us</a>
          <a class="footlink" href="/termsofservice.html">Terms of Service</a>
          <a class="footlink" href="/privacypolicy.html">Privacy Policy</a>
          <a class="footlink" href="/contactus.html">Contact Us</a>
          <a class="footlink" href="https://ko-fi.com/pinspector" target="_blank" rel="noopener noreferrer">Buy me a coffee</a>
        </div>
      </div>
      <div class="footer-right">
        <p>Found this useful?<br>
            Notice a mistake or have a component to suggest? <a href="/contactus.html">Write to us</a>.<br>
            If Pinspector saved you a search, consider <a href="https://ko-fi.com/pinspector" target="_blank" rel="noopener noreferrer">buying me a coffee</a>
             — it helps keep the site running and growing.
        </p>
      </div>
    </div>
    <div class="copyright">
      <p>&copy; 2026 Pinspector. All rights reserved.</p>
    </div>
  </footer>
  <script src="/scripts/searchbar.js"></script>
</body>
</html>
`;
}

function renderCategoryPage(category, components, navlinks) {
    const cards = components
        .filter(c => c.category.toLowerCase().replaceAll(" ", "") === category.toLowerCase().replaceAll(" ", ""))
        .map(c => `<a class="card" href="/components/${c.category.toLowerCase().replaceAll(" ", "")}/${c.id}.html">
      <img loading="lazy" src="${c.thumbnail || c.image}" alt="${c.name}">
      <h3>${c.name}</h3>
      <div><h2 class="label">${c.category}</h2></div>
      <p>${c.summary.split('.')[0]}.</p>
    </a>`)
        .join('\n');
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${category} Pinouts & Datasheets | Pinspector</title>
<meta name="description" content="Browse pinouts and datasheet summaries for ${category} components on Pinspector.">

<meta property="og:type" content="website">
<meta property="og:title" content="${category} Pinouts & Datasheets | Pinspector">
<meta property="og:description" content="Browse pinouts and datasheet summaries for ${category} components on Pinspector.">
<meta property="og:url" content="${SITE_URL}/category/${category.toLowerCase().replaceAll(" ", "")}.html">
<meta property="og:image" content="${SITE_URL}/src/og-default.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${category} Pinouts & Datasheets | Pinspector">
<meta name="twitter:description" content="Browse pinouts and datasheet summaries for ${category} components on Pinspector.">
<meta name="twitter:image" content="${SITE_URL}/src/og-default.png">

<link rel="canonical" href="${SITE_URL}/category/${category.toLowerCase().replaceAll(" ", "")}.html">

<link rel="icon" type="image/svg+xml" href="/icon.svg" /> <!-- Standard PNG favicons (Google Search & Android) -->
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
<link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
<link rel="manifest" href="/manifest.json">
<link rel="shortcut icon" href="/favicon.ico" /> <!-- Apple Touch Icon for iOS -->

<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Stack+Sans+Headline:wght@200..700&family=Stack+Sans+Notch:wght@200..700&family=Stack+Sans+Text:wght@200..700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css">
</head>
<body>
  <nav class="navbar">
    <div class="logobox">
      <a href="/"><img src="/src/logo.png" alt="Pinspector Logo" srcset=""></a>
      <a href="/" class="logo">Pinspector</a>
    </div>
    <input id = "searchbar" type="search" placeholder="Search by Name (ex: NE555, etc)">
    <div class="nav-links">${navlinks}</div>
  </nav>

  <div class="main-text"><h1>Pinout and Datasheet Summaries of ${category}</h1></div>

  <div class="card-grid">${cards}</div>

  <!-- <div class="buybox" style="padding: 0;">                     -->
  <!--   <div class="ads" style="margin: 0;">space for ads</div>    -->
  <!-- </div>                                                       -->

  <footer>
    <div class="footer-content">
      <div class="footer-left">
        <div class="footer-logobox">
          <a href="/"><img src="/src/logo.png" alt="Pinspector Logo" srcset=""></a>
          <a href="/" class="logo">Pinspector</a>
        </div>
        <div class="footer-links">
          <a class="footlink" href="/index.html">Home Page</a>
          <a class="footlink" href="/about.html">About Us</a>
          <a class="footlink" href="/termsofservice.html">Terms of Service</a>
          <a class="footlink" href="/privacypolicy.html">Privacy Policy</a>
          <a class="footlink" href="/contactus.html">Contact Us</a>
          <a class="footlink" href="https://ko-fi.com/pinspector" target="_blank" rel="noopener noreferrer">Buy me a coffee</a>
        </div>
      </div>
      <div class="footer-right">
        <p>Found this useful?<br>
            Notice a mistake or have a component to suggest? <a href="/contactus.html">Write to us</a>.<br>
            If Pinspector saved you a search, consider <a href="https://ko-fi.com/pinspector" target="_blank" rel="noopener noreferrer">buying me a coffee</a>
             — it helps keep the site running and growing.
        </p>
      </div>
    </div>
    <div class="copyright">
      <p>&copy; 2026 Pinspector. All rights reserved.</p>
    </div>
  </footer>
  <script src="/scripts/searchbar.js"></script>
</body>
</html>`;
}

function renderLandingPage(components, navlinks) {
    const cards = components
        .map(c => `    <a class="card" href="/components/${c.category.toLowerCase().replaceAll(" ", "")}/${c.id}.html">
      <img loading="lazy" src="${c.thumbnail || c.image}" alt="${c.name}">
      <h3>${c.name}</h3>
      <div><h2 class="label">${c.category}</h2></div>
      <p>${c.summary.split('.')[0]}.</p>
    </a>`)
        .join('\n');

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Pinspector – Component Pinouts & Datasheet Summaries</title>
<meta name="description" content="Quick pinout diagrams and datasheet summaries for MCUs, sensors, ICs, displays, and power modules — no digging through PDFs.">

<meta property="og:type" content="website">
<meta property="og:title" content="Pinspector – Component Pinouts & Datasheet Summaries">
<meta property="og:description" content="Quick pinout diagrams and datasheet summaries for MCUs, sensors, ICs, displays, and power modules — no digging through PDFs.">
<meta property="og:url" content="${SITE_URL}/">
<meta property="og:image" content="${SITE_URL}/src/og-default.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Pinspector – Component Pinouts & Datasheet Summaries">
<meta name="twitter:description" content="Quick pinout diagrams and datasheet summaries for MCUs, sensors, ICs, displays, and power modules — no digging through PDFs.">
<meta name="twitter:image" content="${SITE_URL}/src/og-default.png">

<link rel="canonical" href="${SITE_URL}/">

<link rel="icon" type="image/svg+xml" href="/icon.svg" /> <!-- Standard PNG favicons (Google Search & Android) -->
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
<link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
<link rel="manifest" href="/manifest.json">
<link rel="shortcut icon" href="/favicon.ico" /> <!-- Apple Touch Icon for iOS -->

<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Stack+Sans+Headline:wght@200..700&family=Stack+Sans+Notch:wght@200..700&family=Stack+Sans+Text:wght@200..700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css">
</head>
<body>
  <nav class="navbar">
    <div class="logobox">
      <a href="/"><img src="src/logo.png" alt="Pinspector Logo" srcset=""></a>
      <a href="/" class="logo">Pinspector</a>
    </div>
    <input id = "searchbar" type="search" placeholder="Search by Name (ex: NE555, etc)">
    <div class="nav-links">${navlinks}</div>
  </nav>

  <div class="main-text"><h1>Pinouts & Quick Summaries of Many Electronic Components</h1></div>

  <div class="card-grid">
${cards}
  </div>

  <footer>
    <div class="footer-content">
      <div class="footer-left">
        <div class="footer-logobox">
          <a href="/"><img src="/src/logo.png" alt="Pinspector Logo" srcset=""></a>
          <a href="/" class="logo">Pinspector</a>
        </div>
        <div class="footer-links">
          <a class="footlink" href="/index.html">Home Page</a>
          <a class="footlink" href="/about.html">About Us</a>
          <a class="footlink" href="/termsofservice.html">Terms of Service</a>
          <a class="footlink" href="/privacypolicy.html">Privacy Policy</a>
          <a class="footlink" href="/contactus.html">Contact Us</a>
          <a class="footlink" href="https://ko-fi.com/pinspector" target="_blank" rel="noopener noreferrer">Buy me a coffee</a>
        </div>
      </div>
      <div class="footer-right">
        <p>Found this useful?<br>
            Notice a mistake or have a component to suggest? <a href="/contactus.html">Write to us</a>.<br>
            If Pinspector saved you a search, consider <a href="https://ko-fi.com/pinspector" target="_blank" rel="noopener noreferrer">buying me a coffee</a>
             — it helps keep the site running and growing.
        </p>
      </div>
    </div>
    <div class="copyright">
      <p>&copy; 2026 Pinspector. All rights reserved.</p>
    </div>
  </footer>
  <script src="/scripts/searchbar.js"></script>
</body>
</html>
`;
}

function renderAboutPage(navlinks) {
    return `
  <!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>About Pinspector</title>
    <meta name="description" content="Learn what Pinspector is, why it exists, and how it helps engineers, hobbyists, and students find component pinouts fast.">
    
    <meta property="og:type" content="website">
    <meta property="og:title" content="About Pinspector">
    <meta property="og:description" content="Learn what Pinspector is, why it exists, and how it helps engineers, hobbyists, and students find component pinouts fast.">
    <meta property="og:url" content="${SITE_URL}/about.html">
    <meta property="og:image" content="${SITE_URL}/src/og-default.png">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="About Pinspector">
    <meta name="twitter:description" content="Learn what Pinspector is, why it exists, and how it helps engineers, hobbyists, and students find component pinouts fast.">
    <meta name="twitter:image" content="${SITE_URL}/src/og-default.png">

    <link rel="canonical" href="${SITE_URL}/about.html">
    
    <link rel="icon" type="image/svg+xml" href="/icon.svg" /> <!-- Standard PNG favicons (Google Search & Android) -->
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
    <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
    <link rel="manifest" href="/manifest.json">
    <link rel="shortcut icon" href="/favicon.ico" /> <!-- Apple Touch Icon for iOS -->

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link
        href="https://fonts.googleapis.com/css2?family=Stack+Sans+Headline:wght@200..700&family=Stack+Sans+Notch:wght@200..700&family=Stack+Sans+Text:wght@200..700&display=swap"
        rel="stylesheet">
    <link rel="stylesheet" href="/styles.css">
</head>

<body>
    <nav class="navbar">
        <div class="logobox">
            <a href="/"><img src="src/logo.png" alt="Pinspector Logo" srcset=""></a>
            <a href="/" class="logo">Pinspector</a>
        </div>
        <input id="searchbar" type="search" placeholder="Search by Name (ex: NE555, etc)">
        <div class="nav-links">${navlinks}</div>
    </nav>

    <div class="about-text">
        <h1>About Pinspector</h1>
    </div>

    <div class="about-content">

        <p>Pinspector is a streamlined reference hub built to eliminate
            the hassle of digging through 50-page PDFs just to find a pin
            layout or operating voltage. We consolidate pinout diagrams,
            pin function maps, and concise datasheet summaries into a
            fast interface.<br>
            Whether you are an engineer designing a PCB layout,
            a hobbyist prototyping on a breadboard, or a student
            debugging a circuit, Pinspector delivers clean, essential
            component specs right when you need them.</p>

        <h3>Our Mission</h3>
        <p>Our mission is to accelerate hardware development by removing
            documentation friction. Finding component specs shouldn't
            slow down your workflow.<br>
            We index, standardize, and summarize data across a wide
            range of components—from basic logic gates and sensors to
            complex microcontrollers. By offering accurate, organized
            references, Pinspector helps creators stay
            focused on building.</p>

        <h3>Contributing</h3>
        <p>Maintaining accuracy across thousands of components takes
            a community effort. Pinspector is built by and for engineers,
            makers, and students.<br>
            If you find a mistake, spot an incorrect pin mapping, or
            want to submit a new component, you can reach out through
            our <a style="text-decoration: underline; color: #6fb1ff;" href="/contactus.html">contact</a> page. Your
            contributions help keep our open
            platform reliable and up to date for everyone.</p>

        <h3>Support Us</h3>
        <p>Pinspector is kept free to ensure quality technical resources
            remain accessible to developers and students worldwide.<br>
            If our platform has saved you troubleshooting time or helped
            complete a project, consider supporting us by <a style="text-decoration: underline; color: #6fb1ff;"
                href="/contactus.html">buying me a coffee</a>.
            Your support helps cover operational costs while enabling
            continuous development and improvement of the platform for
            everyone.</p>
    </div>

    <footer>
        <div class="footer-content">
            <div class="footer-left">
                <div class="footer-logobox">
                    <a href="/"><img src="/src/logo.png" alt="Pinspector Logo" srcset=""></a>
                    <a href="/" class="logo">Pinspector</a>
                </div>
                <div class="footer-links">
                    <a class="footlink" href="/index.html">Home Page</a>
                    <a class="footlink" href="/about.html">About Us</a>
                    <a class="footlink" href="/termsofservice.html">Terms of Service</a>
                    <a class="footlink" href="/privacypolicy.html">Privacy Policy</a>
                    <a class="footlink" href="/contactus.html">Contact Us</a>
                    <a class="footlink" href="https://ko-fi.com/pinspector" target="_blank"
                        rel="noopener noreferrer">Buy me a coffee</a>
                </div>
            </div>
            <div class="footer-right">
                <p>Found this useful?<br>
            Notice a mistake or have a component to suggest? <a href="/contactus.html">Write to us</a>.<br>
            If Pinspector saved you a search, consider <a href="https://ko-fi.com/pinspector" target="_blank" rel="noopener noreferrer">buying me a coffee</a>
             — it helps keep the site running and growing.
        </p>
            </div>
        </div>
        <div class="copyright">
            <p>&copy; 2026 Pinspector. All rights reserved.</p>
        </div>
    </footer>
    <script src="/scripts/searchbar.js"></script>
</body>

</html>`
}

function renderContactPage(navlinks) {
    return `
  <!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Contact Us | Pinspector</title>
    <meta name="description" content="Found a mistake or have a component to suggest? Get in touch with the Pinspector team.">

    <meta property="og:type" content="website">
    <meta property="og:title" content="Contact Us | Pinspector">
    <meta property="og:description" content="Found a mistake or have a component to suggest? Get in touch with the Pinspector team.">
    <meta property="og:url" content="${SITE_URL}/contactus.html">
    <meta property="og:image" content="${SITE_URL}/src/og-default.png">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="Contact Us | Pinspector">
    <meta name="twitter:description" content="Found a mistake or have a component to suggest? Get in touch with the Pinspector team.">
    <meta name="twitter:image" content="${SITE_URL}/src/og-default.png">

    <link rel="canonical" href="${SITE_URL}/contactus.html">
    
    <link rel="icon" type="image/svg+xml" href="/icon.svg" /> <!-- Standard PNG favicons (Google Search & Android) -->
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
    <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
    <link rel="manifest" href="/manifest.json">
    <link rel="shortcut icon" href="/favicon.ico" /> <!-- Apple Touch Icon for iOS -->

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link
        href="https://fonts.googleapis.com/css2?family=Stack+Sans+Headline:wght@200..700&family=Stack+Sans+Notch:wght@200..700&family=Stack+Sans+Text:wght@200..700&display=swap"
        rel="stylesheet">
    <link rel="stylesheet" href="/styles.css">
</head>

<body>
    <nav class="navbar">
        <div class="logobox">
            <a href="/"><img src="src/logo.png" alt="Pinspector Logo" srcset=""></a>
            <a href="/" class="logo">Pinspector</a>
        </div>
        <input id="searchbar" type="search" placeholder="Search by Name (ex: NE555, etc)">
        <div class="nav-links">${navlinks}</div>
    </nav>

    <div class="about-text">
        <h1>Write to Us</h1>
    </div>

    <div class="about-content">
        <p>We'd love to hear from you! Whether you have a question, a suggestion, or want to report an issue, please
            feel free to reach out to us using the form below.</p>
        <form id="form" class="form">
            <fieldset class="form-section">
                <div class="form-grid">
                    <input id="name" type="text" placeholder="Your Name" required />
                    <input id="email" type="email" placeholder="Your Email" required />
                </div>
            </fieldset>

            <fieldset class="form-section">
                <textarea id="details" placeholder="Describe your query or feedback" required></textarea>
            </fieldset>

            <div class="captchabox">
                <div 
                    class="cf-turnstile" 
                    data-sitekey="0x4AAAAAAD2fd4yiO5YJ69IQ" 
                    data-size="flexible" 
                    data-theme="dark"
                    data-callback="onTurnstileSuccess" 
                    data-expired-callback="onTurnstileExpired"
                    data-error-callback="onTurnstileError">
                </div>
                <p>By continuing to use this website, you agree to our
                    <span><a href="/termsofservice.html">Terms of Service</a></span> and
                    <span><a href="/privacypolicy.html">Privacy Policy</a></span>.
                </p>
                <button class="submit-button" id="submitBtn" type="submit">
                    <span class="button-text">Submit</span>
                    <span class="spinner"></span>
                </button>
                <p id="form-status" class="form-status" role="status" aria-live="polite"></p>
            </div>

        </form>
    </div>

    <footer>
        <div class="footer-content">
            <div class="footer-left">
                <div class="footer-logobox">
                    <a href="/"><img src="src/logo.png" alt="Pinspector Logo" srcset=""></a>
                    <a href="/" class="logo">Pinspector</a>
                </div>
                <div class="footer-links">
                    <a class="footlink" href="/index.html">Home Page</a>
                    <a class="footlink" href="/about.html">About Us</a>
                    <a class="footlink" href="/termsofservice.html">Terms of Service</a>
                    <a class="footlink" href="/privacypolicy.html">Privacy Policy</a>
                    <a class="footlink" href="/contactus.html">Contact Us</a>
                    <a class="footlink" href="https://ko-fi.com/pinspector" target="_blank"
                        rel="noopener noreferrer">Buy me a coffee</a>
                </div>
            </div>
            <div class="footer-right">
                <p>Found this useful?<br>
            Notice a mistake or have a component to suggest? <a href="/contactus.html">Write to us</a>.<br>
            If Pinspector saved you a search, consider <a href="https://ko-fi.com/pinspector" target="_blank" rel="noopener noreferrer">buying me a coffee</a>
             — it helps keep the site running and growing.
        </p>
            </div>
        </div>
        <div class="copyright">
            <p>&copy; 2026 Pinspector. All rights reserved.</p>
        </div>
    </footer>
    <script src="/scripts/searchbar.js"></script>
    <script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
    <script src="/scripts/contact.js"></script>
</body>

</html>`
}

function renderErrorPage(navlinks) {
    return `
  <!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Page Not Found | Pinspector</title>
    <meta name="description" content="The page you're looking for doesn't exist on Pinspector.">
    <meta name="robots" content="noindex">
    
    <link rel="icon" type="image/svg+xml" href="/icon.svg" /> <!-- Standard PNG favicons (Google Search & Android) -->
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
    <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
    <link rel="manifest" href="/manifest.json">
    <link rel="shortcut icon" href="/favicon.ico" /> <!-- Apple Touch Icon for iOS -->

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link
        href="https://fonts.googleapis.com/css2?family=Stack+Sans+Headline:wght@200..700&family=Stack+Sans+Notch:wght@200..700&family=Stack+Sans+Text:wght@200..700&display=swap"
        rel="stylesheet">
    <link rel="stylesheet" href="/styles.css">
</head>

<body>
    <nav class="navbar">
        <div class="logobox">
            <a href="/"><img src="src/logo.png" alt="Pinspector Logo" srcset=""></a>
            <a href="/" class="logo">Pinspector</a>
        </div>
        <input id="searchbar" type="search" placeholder="Search by Name (ex: NE555, etc)">
        <div class="nav-links">${navlinks}</div>
    </nav>

    <div class="error">
        <h1>Ooops... Error 404</h1>
        <p>Pardon our dust! This page is either getting a quick tune-up, still being built, or no longer around.</p>
        <p>Meanwhile you can visit our <a style="text-decoration: underline; color: #6fb1ff;" href="/index.html">home page</a> or you may <a style="text-decoration: underline; color: #6fb1ff;" href="/contactus.html">report</a> this issue to us.</p>
    </div>

    <footer>
        <div class="footer-content">
            <div class="footer-left">
                <div class="footer-logobox">
                    <a href="/"><img src="src/logo.png" alt="Pinspector Logo" srcset=""></a>
                    <a href="/" class="logo">Pinspector</a>
                </div>
                <div class="footer-links">
                    <a class="footlink" href="/index.html">Home Page</a>
                    <a class="footlink" href="/about.html">About Us</a>
                    <a class="footlink" href="/termsofservice.html">Terms of Service</a>
                    <a class="footlink" href="/privacypolicy.html">Privacy Policy</a>
                    <a class="footlink" href="/contactus.html">Contact Us</a>
                    <a class="footlink" href="https://ko-fi.com/pinspector" target="_blank"
                        rel="noopener noreferrer">Buy me a coffee</a>
                </div>
            </div>
            <div class="footer-right">
                <p>Found this useful?<br>
            Notice a mistake or have a component to suggest? <a href="/contactus.html">Write to us</a>.<br>
            If Pinspector saved you a search, consider <a href="https://ko-fi.com/pinspector" target="_blank" rel="noopener noreferrer">buying me a coffee</a>
             — it helps keep the site running and growing.
        </p>
            </div>
        </div>
        <div class="copyright">
            <p>&copy; 2026 Pinspector. All rights reserved.</p>
        </div>
    </footer>
    <script src="/scripts/searchbar.js"></script>
</body>

</html>`
}

function renderPrivacyPage(navlinks) {
    return `
  <!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Privacy Policy | Pinspector</title>
    <meta name="description" content="Read Pinspector's privacy policy — what information we collect through our contact form and how it's used.">

    <meta property="og:type" content="website">
    <meta property="og:title" content="Privacy Policy | Pinspector">
    <meta property="og:description" content="Read Pinspector's privacy policy — what information we collect through our contact form and how it's used.">
    <meta property="og:url" content="${SITE_URL}/privacypolicy.html">
    <meta property="og:image" content="${SITE_URL}/src/og-default.png">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="Privacy Policy | Pinspector">
    <meta name="twitter:description" content="Read Pinspector's privacy policy — what information we collect through our contact form and how it's used.">
    <meta name="twitter:image" content="${SITE_URL}/src/og-default.png">

    <link rel="canonical" href="${SITE_URL}/privacypolicy.html">
    
    <link rel="icon" type="image/svg+xml" href="/icon.svg" /> <!-- Standard PNG favicons (Google Search & Android) -->
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
    <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
    <link rel="manifest" href="/manifest.json">
    <link rel="shortcut icon" href="/favicon.ico" /> <!-- Apple Touch Icon for iOS -->

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link
        href="https://fonts.googleapis.com/css2?family=Stack+Sans+Headline:wght@200..700&family=Stack+Sans+Notch:wght@200..700&family=Stack+Sans+Text:wght@200..700&display=swap"
        rel="stylesheet">
    <link rel="stylesheet" href="/styles.css">
</head>

<body>
    <nav class="navbar">
        <div class="logobox">
            <a href="/"><img src="src/logo.png" alt="Pinspector Logo" srcset=""></a>
            <a href="/" class="logo">Pinspector</a>
        </div>
        <input id="searchbar" type="search" placeholder="Search by Name (ex: NE555, etc)">
        <div class="nav-links">${navlinks}</div>
    </nav>

    <div class="about-text">
        <h1>Privacy Policy</h1>
    </div>

    <div class="about-content">
        <p>Last updated: 17 August 2026</p>

        <p>Pinspector publishes pinout diagrams and datasheet summaries for electronic components. This policy explains
            what personal information we collect and how we use it.</p>

        <h3>1. Information we collect</h3>
        <p>We do not require accounts or logins to browse Pinspector. The only personal information we collect is what
            you choose to submit through our Contact / Write to Us page:</p>

        <ul>
            <li>Your full name</li>
            <li>Your email address</li>
            <li>The message you write to us (feedback, error reports, corrections, component suggestions, or other
                messages)</li>
        </ul>

        <p>We do not collect this information anywhere else on the site. You are never asked for your name or email just
            to view a component page.</p>

        <h3>2. How we use this information</h3>
        <p>We use the information submitted through the contact form only to:</p>
        <ul>
            <li>Reply to your feedback, question, or error report</li>
            <li>Follow up with you if we need clarification on a suggestion or correction</li>
        </ul>
        <p>We do not sell, rent, or share your name, email, or message with third parties, and we do not use it for
            marketing.</p>

        <!--<h3>3. Cookies and advertising</h3> -->
        <!--<p>Pinspector displays ads served by third-party advertising networks. These networks may use cookies or similar -->
        <!--    technology to show ads based on your visits to this and other websites. We do not control these cookies -->
        <!--    directly. You can opt out of personalized advertising through your browser settings or via Google's Ads -->
        <!--    Settings.</p> -->

        <h3>3. Data retention</h3>
        <p>We keep contact form submissions only as long as needed to respond to you and, where relevant, to keep a
            record of contributions credited on the site. You can request deletion of your message and contact details
            at any time by contacting us.</p>

        <h3>4. Changes to this policy</h3>
        <p>We may update this policy from time to time. The "Last updated" date at the top will reflect the most recent
            change.</p>

        <h3>5. Contact us</h3>
        <p>Questions about this policy can be sent through our <a style="text-decoration: underline; color: #6fb1ff;"
                href="/contactus.html">contact</a> page.</p>
    </div>

    <footer>
        <div class="footer-content">
            <div class="footer-left">
                <div class="footer-logobox">
                    <a href="/"><img src="src/logo.png" alt="Pinspector Logo" srcset=""></a>
                    <a href="/" class="logo">Pinspector</a>
                </div>
                <div class="footer-links">
                    <a class="footlink" href="/index.html">Home Page</a>
                    <a class="footlink" href="/about.html">About Us</a>
                    <a class="footlink" href="/termsofservice.html">Terms of Service</a>
                    <a class="footlink" href="/privacypolicy.html">Privacy Policy</a>
                    <a class="footlink" href="/contactus.html">Contact Us</a>
                    <a class="footlink" href="https://ko-fi.com/pinspector" target="_blank"
                        rel="noopener noreferrer">Buy me a coffee</a>
                </div>
            </div>
            <div class="footer-right">
                <p>Found this useful?<br>
            Notice a mistake or have a component to suggest? <a href="/contactus.html">Write to us</a>.<br>
            If Pinspector saved you a search, consider <a href="https://ko-fi.com/pinspector" target="_blank" rel="noopener noreferrer">buying me a coffee</a>
             — it helps keep the site running and growing.
        </p>
            </div>
        </div>
        <div class="copyright">
            <p>&copy; 2026 Pinspector. All rights reserved.</p>
        </div>
    </footer>
    <script src="/scripts/searchbar.js"></script>
</body>

</html>`
}

function renderSearchPage(navlinks) {
    return `
  <!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Search Results | Pinspector</title>
    <meta name="robots" content="noindex">
    
    <link rel="icon" type="image/svg+xml" href="/icon.svg" /> <!-- Standard PNG favicons (Google Search & Android) -->
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
    <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
    <link rel="manifest" href="/manifest.json">
    <link rel="shortcut icon" href="/favicon.ico" /> <!-- Apple Touch Icon for iOS -->

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link
        href="https://fonts.googleapis.com/css2?family=Stack+Sans+Headline:wght@200..700&family=Stack+Sans+Notch:wght@200..700&family=Stack+Sans+Text:wght@200..700&display=swap"
        rel="stylesheet">
    <link rel="stylesheet" href="/styles.css">
</head>

<body>
    <nav class="navbar">
        <div class="logobox">
            <a href="/"><img src="src/logo.png" alt="Pinspector Logo" srcset=""></a>
            <a href="/" class="logo">Pinspector</a>
        </div>
        <input id="searchbar" type="search" placeholder="Search by Name (ex: NE555, etc)">
        <div class="nav-links">${navlinks}</div>
    </nav>

    <div class="main-text search-results">
        <h1>Search Results</h1>
        <p id="search-results-heading"></p>
    </div>

    <div id="search-results-box" class="card-grid"></div>

    <!-- <div class="buybox" style="padding: 0;">                     -->
    <!--   <div class="ads" style="margin: 0;">space for ads</div>    -->
    <!-- </div>                                                       -->

    <footer>
        <div class="footer-content">
            <div class="footer-left">
                <div class="footer-logobox">
                    <a href="/"><img src="src/logo.png" alt="Pinspector Logo" srcset=""></a>
                    <a href="/" class="logo">Pinspector</a>
                </div>
                <div class="footer-links">
                    <a class="footlink" href="/index.html">Home Page</a>
                    <a class="footlink" href="/about.html">About Us</a>
                    <a class="footlink" href="/termsofservice.html">Terms of Service</a>
                    <a class="footlink" href="/privacypolicy.html">Privacy Policy</a>
                    <a class="footlink" href="/contactus.html">Contact Us</a>
                    <a class="footlink" href="https://ko-fi.com/pinspector" target="_blank"
                        rel="noopener noreferrer">Buy me a coffee</a>
                </div>
            </div>
            <div class="footer-right">
                <p>Found this useful?<br>
            Notice a mistake or have a component to suggest? <a href="/contactus.html">Write to us</a>.<br>
            If Pinspector saved you a search, consider <a href="https://ko-fi.com/pinspector" target="_blank" rel="noopener noreferrer">buying me a coffee</a>
             — it helps keep the site running and growing.
        </p>
            </div>
        </div>
        <div class="copyright">
            <p>&copy; 2026 Pinspector. All rights reserved.</p>
        </div>
    </footer>
    <script src="/scripts/searchbar.js"></script>
    <script src="/scripts/search.js"></script>
</body>

</html>`
}

function renderTermsPage(navlinks) {
    return `
  <!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Terms of Service | Pinspector</title>
    <meta name="description" content="Terms of use for Pinspector, a reference site for electronic component pinouts and datasheet summaries.">

    <meta property="og:type" content="website">
    <meta property="og:title" content="Terms of Service | Pinspector">
    <meta property="og:description" content="Terms of use for Pinspector, a reference site for electronic component pinouts and datasheet summaries.">
    <meta property="og:url" content="${SITE_URL}/termsofservice.html">
    <meta property="og:image" content="${SITE_URL}/src/og-default.png">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="Terms of Service | Pinspector">
    <meta name="twitter:description" content="Terms of use for Pinspector, a reference site for electronic component pinouts and datasheet summaries.">
    <meta name="twitter:image" content="${SITE_URL}/src/og-default.png">

    <link rel="canonical" href="${SITE_URL}/termsofservice.html">
    
    <link rel="icon" type="image/svg+xml" href="/icon.svg" /> <!-- Standard PNG favicons (Google Search & Android) -->
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
    <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
    <link rel="manifest" href="/manifest.json">
    <link rel="shortcut icon" href="/favicon.ico" /> <!-- Apple Touch Icon for iOS -->

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link
        href="https://fonts.googleapis.com/css2?family=Stack+Sans+Headline:wght@200..700&family=Stack+Sans+Notch:wght@200..700&family=Stack+Sans+Text:wght@200..700&display=swap"
        rel="stylesheet">
    <link rel="stylesheet" href="/styles.css">
</head>

<body>
    <nav class="navbar">
        <div class="logobox">
            <a href="/"><img src="src/logo.png" alt="Pinspector Logo" srcset=""></a>
            <a href="/" class="logo">Pinspector</a>
        </div>
        <input id="searchbar" type="search" placeholder="Search by Name (ex: NE555, etc)">
        <div class="nav-links">${navlinks}</div>
    </nav>

    <div class="about-text">
        <h1>Terms of Service</h1>
    </div>

    <div class="about-content">
        <p>Last updated: 17 August 2026</p>
        <p>By using Pinspector ("the site"), you agree to these
            terms. If you don't agree, please don't use the site.</p>

        <h3>1. What Pinspector is</h3>
        <p>Pinspector provides pinout diagrams and short datasheet summaries for electronic components, intended as a
            quick reference for students, hobbyists, and engineers.</p>

        <h3>2. Accuracy of information</h3>
        <p>We do our best to keep pinouts and specifications accurate, but Pinspector is a reference aid, not a
            replacement for the manufacturer's official datasheet. Always verify critical details against the official
            datasheet, linked from each component page, before using them in a real design or build. We are not liable
            for damage, loss, or project failure resulting from errors or omissions on this site.</p>

        <h3>3. Third-party links</h3>
        <p>Component pages link to external manufacturer sites and datasheet PDFs that we do not control. We are not
            responsible for the content, accuracy, or availability of these external sites.</p>

        <!-- <h3>4. Advertising</h3> -->
        <!-- <p>Pinspector is supported by ads shown through third-party ad networks. We do not endorse the products or -->
        <!--     services advertised on the site.</p> -->

        <h3>4. User contributions and contact submissions</h3>
        <p>If you submit a correction, suggestion, or other message through our contact page, you agree that we may use
            that information to improve the site. See our Privacy Policy for how this information is handled.</p>

        <h3>5. Changes to these terms</h3>
        <p>We may update these terms from time to time. Continued use of the site after a change means you accept the
            updated terms.</p>

        <h3>6. Contact us</h3>
        <p>Questions about these terms can be sent through our <a style="text-decoration: underline; color: #6fb1ff;"
                href="/contactus.html">contact</a> page.</p>
    </div>

    <footer>
        <div class="footer-content">
            <div class="footer-left">
                <div class="footer-logobox">
                    <a href="/"><img src="src/logo.png" alt="Pinspector Logo" srcset=""></a>
                    <a href="/" class="logo">Pinspector</a>
                </div>
                <div class="footer-links">
                    <a class="footlink" href="/index.html">Home Page</a>
                    <a class="footlink" href="/about.html">About Us</a>
                    <a class="footlink" href="/termsofservice.html">Terms of Service</a>
                    <a class="footlink" href="/privacypolicy.html">Privacy Policy</a>
                    <a class="footlink" href="/contactus.html">Contact Us</a>
                    <a class="footlink" href="https://ko-fi.com/pinspector" target="_blank"
                        rel="noopener noreferrer">Buy me a coffee</a>
                </div>
            </div>
            <div class="footer-right">
                <p>Found this useful?<br>
            Notice a mistake or have a component to suggest? <a href="/contactus.html">Write to us</a>.<br>
            If Pinspector saved you a search, consider <a href="https://ko-fi.com/pinspector" target="_blank" rel="noopener noreferrer">buying me a coffee</a>
             — it helps keep the site running and growing.
        </p>
            </div>
        </div>
        <div class="copyright">
            <p>&copy; 2026 Pinspector. All rights reserved.</p>
        </div>
    </footer>
    <script src="/scripts/searchbar.js"></script>
</body>

</html>`
}



function buildSitemap(components) {
    const staticPages = [
        { loc: '', lastmod: null },
        { loc: 'about.html', lastmod: null },
        { loc: 'contactus.html', lastmod: null },
        { loc: 'privacypolicy.html', lastmod: null },
        { loc: 'termsofservice.html', lastmod: null }
    ];

    const categories = [...new Set(components.map(c => c.category))];
    const categoryUrls = categories.map(cat => ({
        loc: `category/${cat.toLowerCase().replaceAll(" ", "")}.html`,
        lastmod: null
    }));

    const componentUrls = components.map(c => ({
        loc: `components/${c.category.toLowerCase().replaceAll(" ", "")}/${c.id}.html`,
        lastmod: c._lastmod
    }));

    const allUrls = [...staticPages, ...categoryUrls, ...componentUrls];

    const urls = allUrls
        .map(page => {
            const lastmodTag = page.lastmod ? `\n    <lastmod>${page.lastmod}</lastmod>` : '';
            return `  <url>\n    <loc>${SITE_URL}/${page.loc}</loc>${lastmodTag}\n  </url>`;
        })
        .join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}



function build() {
    const components = loadComponents();
    const navlinks = Array.from(
        new Set(components.map(c => c.category)) // 1. Extract categories and remove duplicates
    )
        .map(category =>
            `<a href="/category/${category.toLowerCase().replaceAll(" ", "")}.html">${category.split(' ')[0]}</a>`
        )
        .join('\n');

    // one HTML file per component
    components.forEach(c => {
        const dir = path.join(OUT_DIR, 'components', c.category.toLowerCase().replaceAll(" ", ""));
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, `${c.id}.html`), renderPage(c, components, navlinks));
    });

    // one HTML file per category
    const categories = [...new Set(components.map(c => c.category))];
    const categoryDir = path.join(OUT_DIR, 'category');
    fs.mkdirSync(categoryDir, { recursive: true });
    categories.forEach(cat => {
        fs.writeFileSync(path.join(categoryDir, `${cat.toLowerCase().replaceAll(" ", "")}.html`), renderCategoryPage(cat, components, navlinks));
    });

    // landing page (auto-built from the same data, cards always match the links)
    fs.writeFileSync(path.join(OUT_DIR, 'index.html'), renderLandingPage(components, navlinks));

    fs.writeFileSync(path.join(OUT_DIR, 'about.html'), renderAboutPage(navlinks));
    fs.writeFileSync(path.join(OUT_DIR, 'contactus.html'), renderContactPage(navlinks));
    fs.writeFileSync(path.join(OUT_DIR, 'error.html'), renderErrorPage(navlinks));
    fs.writeFileSync(path.join(OUT_DIR, 'privacypolicy.html'), renderPrivacyPage(navlinks));
    fs.writeFileSync(path.join(OUT_DIR, 'searchresults.html'), renderSearchPage(navlinks));
    fs.writeFileSync(path.join(OUT_DIR, 'termsofservice.html'), renderTermsPage(navlinks));

    // sitemap.xml
    fs.writeFileSync(path.join(OUT_DIR, 'sitemap.xml'), buildSitemap(components));

    console.log(`Built ${components.length} component pages, ${categories.length} category pages, and the landing page.`);
}

build();
