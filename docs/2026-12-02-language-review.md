# Sandy Sports language review

2 December 2026

Reviewed the 77 public HTML pages, their shared navigation and help text, and all 21 sport guides against GitHub main. The aim was a welcoming, well-organised Australian club voice for children, teens and adults.

## What changed

- Replaced planning jargon and vague headings with clear actions, named responsibilities and familiar words. Tidied member and organiser introductions and sign-in messages.
- Gave every sport a consistent beginner guide, illustrated steps, a separate rule reference, family guidance and equipment lists. Proposed sand adaptations are identified as club variations. AFL and rugby league retain their tackling formats.
- Clarified volleyball's block count, Beach Fives substitutions and tackling, AirBadminton serving, touch restarts and other rule explanations. Updated outdated governing-body links. Separated padded-suit activities from competition beach wrestling and removed the claim that nobody gets hurt.
- Made venue hire, the proposed film season, equipment plans and funding examples clearer about what is available now and what is still planned.
- Expanded Mozzie to 15 page-aware tours with 48 short steps. His voice is cheekier and quicker, with instructions first and jokes that make sense on their own. Removed the muddled ferry analogy after feedback.

| Before | After |
| --- | --- |
| A large opportunity register with accountable applicants | Find funding and keep each application on track |
| Keep it coherent | Keep the site running |
| Nobody gets hurt when they fall on soft sand | Suitable equipment, supervision and a clear distinction between the two activities |
| Packed isn't on the ferry yet | Check the prepared email, then press Send in your email app |

## Checks

All 76 existing static checks passed in a clean copy of the repository files, including public JavaScript syntax, navigation, source links, images and asset isolation. A separate interaction check exercised all tour topics, navigation controls and destinations across all 77 pages. Python sources compile; refreshing the sport guides a second time changes no files.

The visual browser preview could not connect, so this is not a completed visual acceptance review.

## Keeping the copies current

The work started from main at `17be8a89e009c61b297da68642311719958b31da`, preserving its newer sport changes. Shared sport copy now has a repeatable refresh command. Historical whole-site templates write to a preview folder rather than overwriting maintained pages.

The local website files are updated on G:. This session cannot write the primary checkout's Git metadata, whose main branch currently has no local commit. After the GitHub update, run `tools/Sync-Local-Main.ps1` in ordinary PowerShell to complete that history/index sync. It checks every tracked file against GitHub main before changing local history and preserves working files.
