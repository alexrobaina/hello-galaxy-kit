---
name: pdf-generation
description: Generating PDFs that print what the user wrote - @react-pdf/renderer character truncation outside WinAnsi, sanitizing at every Document entry, embedding photos at a sane size, printer-safe margins, testing PDF text, auth on download buttons, and HTML-to-PDF with headless Chrome. Use when creating or changing a react-pdf Document, adding user text, emoji or photos to a PDF, building a download/share button for a PDF, generating a PDF from HTML with puppeteer, or when users report PDFs that won't download, are huge, or show wrong characters.
---

# PDF generation

A PDF is a document that leaves the app: it goes to a customer, gets printed, gets forwarded. The worst PDF bugs do not fail: the renderer prints a different but believable character, a 40 MB file stops downloading halfway on mobile data, or the bottom line falls in the printer's dead zone.

## Rules

### @react-pdf/renderer

1. **Standard fonts only cover WinAnsi (CP1252); anything else is truncated to its low byte.** The renderer neither fails nor omits the character: `→` (U+2192) prints as `’`, `《` becomes a control byte, an emoji becomes two ASCII symbols. A wrong-but-plausible character in a customer document is worse than a gap. Either register a Unicode font that covers your users' text, or sanitize.

2. **Sanitize once, as the first line of every `Document` component.** That is the only point both the server render and the in-browser download pass through. Sanitizing field by field or at one entry point leaves paths uncovered. Apply a deep sanitizer to the props (map known characters to WinAnsi equivalents, drop the rest) and make "every new `Document` calls it" a rule with a test that greps for it. Detect: a new `<Document>` without the sanitizer call.

3. **Pin renderer behavior with a test that renders and reads the bytes.** The character table is an opinion about the library; an upgrade can change it silently. Render a fixture containing the risky characters and assert the extracted text.

4. **Test PDF content by extracting text, not by snapshotting the component tree.** Keep one text-extraction helper for tests.

5. **Resize photos before embedding.** Sensor-size photos embedded as-is produce 20–50 MB PDFs that time out or truncate on mobile networks. Rotate by EXIF, fit inside ~1000 px, re-encode as JPEG around quality 75–80: a 35 MB report became under 2 MB with no visible loss. Keep PNG for signatures and logos (transparency). Use one shared image helper; copies drift and one of them will skip the resize.

6. **Cap the number of photos in the PDF, not in the upload.** Uploads are evidence and stay unlimited; the document shows N of M and says where the rest are.

7. **Keep content above the printer's dead zone.** Printers do not deposit ink in the last few millimeters even if the screen shows it. Use a shared bottom margin (around 40 pt) for every document.

### Delivery

8. **The browser download button must use the same auth as the page.** A client component that `fetch`es a token-only API route from a cookie session gets 401 every time, while the button next to it (a Server Action) works. Add a guard test: no client component calls the token-authenticated API namespace.

9. **Shared PDF links are public; give them an expiry and declare it in infrastructure code.** A lifecycle rule that exists only in the cloud console is deleted by the next unrelated infra apply.

### HTML to PDF with headless Chrome

10. **For full-bleed backgrounds, set `@page { margin: 0 }` and pad the content instead.** With page margins the background color stops short of the paper edge. Use padding plus `box-decoration-break: clone` so every page gets it, and `printBackground: true`.

11. **Prevent orphans.** Table rows and headings stranded at the bottom of a page: `break-inside: avoid` on rows and cards, `break-after: avoid` on headings. Look at every page of the output before delivering.

12. **Keep the HTML as the source and regenerate the PDF with a script.** Hand-edited PDFs drift from the source.

## Checks before calling it done

- [ ] The new or changed `Document` calls the sanitizer first; a fixture with `→`, `《`, an emoji and accented text renders correctly.
- [ ] Largest realistic PDF size measured with real photos.
- [ ] Download tested from the web button and from the share/mobile path.
- [ ] Every page of the output looked at, including the last line of each page.
