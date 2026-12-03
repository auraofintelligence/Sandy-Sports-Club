# Self-hosted QR encoder

`assets/vendor/qrcodegen-1.8.0.js` contains Project Nayuki's MIT-licensed QR Code generator, version 1.8.0.

Source: https://github.com/nayuki/QR-Code-generator/tree/720f62bddb7226106071d4728c292cb1df519ceb/typescript-javascript

The TypeScript namespace was compiled to ES2020 with esbuild 0.28.2, minified, and exported as `qrcodegen`. The complete upstream copyright and MIT notice are retained at the start of the file. No runtime package installation, CDN, remote QR service, analytics or network call is involved in encoding a member's card locator.

`card-art.js` supplies the application-specific SVG rendering, including a four-module white quiet zone and a black-on-white QR with medium error correction. Card locators are random identifiers, never authentication credentials. Card images contain the member's displayed name; the QR itself contains only the canonical Sandy lookup link and replaceable random locator.
