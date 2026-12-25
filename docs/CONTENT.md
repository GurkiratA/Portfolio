# Where the content comes from

Every claim on the site is from the resume, a project's repository, or running the code in December 2026. Nothing was taken from LinkedIn, which could not be read.

## Projects

| Project | Source of facts | Source of "What I did" |
| --- | --- | --- |
| Vela | Repository, including its tests | Resume. The repository holds one commit by Gurkirat |
| M.E.D.I.Q. | Repository | Resume. The repository holds no commits by Gurkirat. The voice check is matched to the earlier J.A.R.V.I.S. commit |
| HoloHand | Repository, including its tests | Resume and repository |
| J.A.R.V.I.S. | Repository | Commit history on top of the open-source base |
| VITAL OS | Repository and live demo | Gurkirat, December 2026: the front end, the presentation and the pitch. All commits are by Moosa Alam, and the page says so |
| Genomic Data Parser | Repository, compiled and run | File header. The course supplied the test program |
| Java Checkers | Repository, compiled and run | Repository |

Figures that were measured rather than quoted:

- Vela's 0.22 mm average and 0.49 mm worst error, and 14 of 16 clot photos measured: `measure.accuracy.test.ts`, on generated photos.
- HoloHand's 57 passing tests: its Vitest suite.
- Genomic Data Parser's 208 allocations and 208 frees: Valgrind on the sample data.
- J.A.R.V.I.S.'s 3,500 lines across 39 files: `git show --stat 700d5c0`.

## Screenshots

All are of the real apps running, with fictional patients. Images of M.E.D.I.Q. are brightened evenly for legibility, because the app is very dark. Vela's phone screens are cropped from its three-screen demo view. The J.A.R.V.I.S. interface, the Vela card the stage photo and the headshot were supplied by Gurkirat. The background was removed from the headshot, and the landing page shows it in black and white.

On the ability card, one rule sets every rating out of 99: 80, plus 3 for every project that uses the skill. Gurkirat asked for stats between 85 and 95 and an overall of 90, and the 80 and the 3 were picked to land there. The number of projects behind each stat is real. The projects are listed under `card.stats` in `lib/profile.ts`, the overall is the average, and the rule is printed on the back. "1st" and "2nd" on the back are hackathon placings. The crest is original artwork. Shirt numbers, positions, the match and its score are design, not claims. The two trophies in Recognition are original models in the style of football's best known ones, with no names or badges. They stand for the hackathon placings and nothing else. HoloHand's webcam pictures are from its repository.

The photo of the M.E.D.I.Q. team with their prizes at Hacktoberfest Hack Day was supplied by Gurkirat. It is cropped and otherwise unchanged. Soccer, basketball and cricket as pastimes are in their own words.

The resume is `docs/resume.html`. It follows the one Gurkirat supplied, with three changes made in December 2026: VITAL OS was added, the city was taken out, and J.A.R.V.I.S. now says what was added to the open-source project, as the site does.

The pictures in `public/images/certificates` were taken from the issuers' pages on 24 December 2026: Claude Academy's show the name on the certificate, OpenAI's are the badges. Google's is the badge from the PDF that Gurkirat sent. That PDF was issued to a school account code and not to a name, so the certificate and its verification link are not on the site.

The 18 entries, their dates and their links are from the list Gurkirat sent in December 2026. Sixteen are certificates. The two from Harvard are courses: Gurkirat finished both but didn't buy the certificate, so the site and the resume call them online courses. The 15 links were opened on 24 December 2026, and the course and date matched on each. OpenAI's three expire in June 2027, so update them then.

The four award photos are Gurkirat's own. The scholarship slide is squared up from a photo of a screen. The sentence that names a family member and the mouse pointer are painted out, and the person is as in the photo. The Athletic Achievement Award took the place of Varsity Tennis MVP on the awards board at Gurkirat's request, and is from 2025. Its photo is cropped to Gurkirat alone. Tennis MVP stays in the timeline and the resume.

## Left out on purpose

- C++, C#, Azure and Power Platform are on the resume but have no project or course to point to.
- Phone number, address and student number. The resume that visitors can download has none of them. GPA is in the resume and nowhere else.
- Club, sponsor and sportswear logos. The shirts carry each team's own name and badge, drawn for this site.
- Voice, gesture or AI triage in Vela. The app has none of these.

The Ontario Public Service co-op runs for four months, January to April 2027. Gurkirat gave these dates. The site says "Starting January 2027" because it has not begun. Change that line in `lib/profile.ts` once it has. The site does not say Gurkirat is looking for internships, at their request.
