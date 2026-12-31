export const dynamic = 'force-static';

export function GET() {
  return new Response(`<!doctype html>
<html lang="en-CA"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>SHAFE Design Studio | Contact Card</title>
<meta name="description" content="Building design and permit drawings across Ontario. Call, email, get directions or save SHAFE Design Studio to your contacts.">
<meta property="og:title" content="SHAFE Design Studio">
<meta property="og:description" content="Building Design &amp; Permit Drawings · Oakville, ON · Save Contact">
<meta property="og:image" content="https://www.shafedesign.studio/shafe-card-preview.jpg">
<meta property="og:image:width" content="1122"><meta property="og:image:height" content="1402">
<meta property="og:url" content="https://www.shafedesign.studio/card">
<meta property="og:type" content="website">
<style>
body{margin:0;background:#eee6da;min-height:100vh;min-height:100svh;display:grid;place-items:center}
main{position:relative;width:min(100%,640px);box-shadow:0 8px 42px #33200e18}
img{width:100%;height:auto;display:block}
a{position:absolute;display:block;border-radius:5px;touch-action:manipulation}
a:focus-visible,a:hover,a:active{outline:2px solid #765336;outline-offset:-2px;background:#94735214}
</style></head>
<body><main aria-label="SHAFE Design Studio business card">
<img src="/shafe-card-preview.jpg" width="1122" height="1402" alt="SHAFE Design Studio, Oakville, Ontario. Residential and commercial building design and permit drawings. Architectural sketch of a Milton custom home.">
<a style="left:42%;top:2%;width:57%;height:11%" aria-label="Directions to 126 Burnhamthorpe Rd East, Unit A, Oakville, ON L6H 0X9" href="https://www.google.com/maps/search/?api=1&amp;query=126%20Burnhamthorpe%20Rd%20East%20Unit%20A%2C%20Oakville%2C%20ON%20L6H%200X9%2C%20Canada"></a>
<a style="left:1%;top:79.5%;width:37.5%;height:7.6%" aria-label="Call +1 647 471 7441" href="tel:+16474717441"></a>
<a style="left:39%;top:79.5%;width:39%;height:7.6%" aria-label="Call +1 647 473 7441" href="tel:+16474737441"></a>
<a style="left:1%;top:87.2%;width:51%;height:4.7%" aria-label="Email info@shafeinc.com" href="mailto:info@shafeinc.com"></a>
<a style="left:1%;top:92%;width:51%;height:7.8%" aria-label="Visit www.shafedesign.com" href="https://www.shafedesign.com/"></a>
<a style="left:57%;top:87.2%;width:41%;height:11.8%" aria-label="Save Contact" href="/SHAFE-Contact.vcf"></a>
</main></body></html>`, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
