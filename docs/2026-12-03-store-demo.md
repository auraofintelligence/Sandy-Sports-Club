# Store demo pricing and concept images

Updated 3 December 2026. Owner requested fundraising prices that allow for realistic small-run branded merchandise costs and images for every blank listing. The store remains a demo: no payment is taken.

All prices below are AUD planning figures. Landed cost allowances include small-run production, branding, packaging, GST and a delivery allowance. They are not supplier quotations, actual inventory purchases or guaranteed margins. Replace estimates with item-specific written quotes before ordering. Payment fees, event costs, unsold stock and other overhead still reduce the proceeds available for fundraising.

Current Australian supplier checks on 3 December 2026: [Printibly tees](https://printibly.com.au/collections/custom-printed-tshirts) lists a printed AS Colour Staple tee at $29.95 for one, $25.46 at 50; [Printibly hoodies](https://printibly.com.au/collections/custom-hoodies) lists a printed Supply hoodie at $56.95 for one, $48.41 at 50. These benchmarks explain why the previous $12 to $14 tee and $33 hoodie cost assumptions were replaced. No supplier has been selected and the estimates for other product types still need quotes.

| SKU | Public demo price | Member demo price | Estimated landed unit cost |
| --- | ---: | ---: | ---: |
| APP-TEE-FOUND | $65 | $60 | $32 |
| APP-RASH-ADULT | $95 | $85 | $45 |
| APP-RASH-KIDS | $80 | $70 | $36 |
| APP-SINGLET | $65 | $60 | $30 |
| APP-HOODIE | $125 | $115 | $65 |
| APP-TEE-MOZZIE | $65 | $60 | $32 |
| APP-BUCKET | $55 | $50 | $24 |
| APP-TRUCKER | $50 | $45 | $22 |
| APP-VISOR | $45 | $40 | $18 |
| GEAR-BOTTLE | $60 | $55 | $28 |
| GEAR-TOWEL | $75 | $70 | $36 |
| FILM-TEE | $65 | $60 | $32 |
| FILM-TOTE | $40 | $35 | $16 |
| FILM-PINS | $35 | $30 | $12 |
| COMM-STICKERS | $15 | $12 | $5 |
| COMM-POSTCARDS | $20 | $18 | $7 |

Existing member prices apply before the larger of the birthday discount or a valid discount code. The supplied merchandise allowances leave at least roughly one-third gross margin even if a 15% discount were applied to the member price. That is a planning check, not net fundraising profit.

The deployment refresh matches the exact previous public/member/cost triple and `demo=1` before updating an existing merchandise row. It preserves customised financial values, non-demo products, stock, uploaded images and existing order snapshots. A versioned marker makes retries harmless. New catalogues start with the new amounts.

The owner replaced the junior-kit fundraising listing with a China-made 40ft double-wing expandable prefab clubhouse component with air conditioning. The selected visual reference is Wanzhi's glass-fronted, timber-look-clad model. The two enclosed rooms become an equipment store and an office/meeting room; the kitchen/living space becomes the members bar/café and merch shop. See the [fit-out brief](40ft-expandable-clubhouse-brief.md). The new `DON-CLUBHOUSE` campaign has its own identity and the old demo campaign is archived. Earlier request lines retain their original purpose. The design, site, supplier, fit-out and landed cost remain proposed.

There are 19 separate AI concept images in `assets/store-demo/`, one per active demo SKU. Uploaded product photos take priority. Real products never acquire demo imagery just because their SKU matches. Store cards carry an AI demo concept caption and meaningful alt text. These are product/design concepts, not photos of stocked goods or approved facilities. The exact prompts and reference image are in [store-demo-image-prompts.json](store-demo-image-prompts.json); the Mozzie tee uses the established `assets/mozzie.webp` mascot.

Verification: existing store checkout/stock/report/CSV tests use the revised amounts. Integration scenarios cover upgrading an existing catalogue, preserving custom prices/photos/stock/order amounts, uploaded-photo priority, demo-only imagery and campaign replacement without changing prior request purposes. The public asset allowlist and Cloudflare packaging must include all 19 WebP files.
