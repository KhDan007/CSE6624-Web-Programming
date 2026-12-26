# CSE6624 Exam Project · Satbayev Chess Ladder

| | |
| --- | --- |
| Student | Khamzin Daniyal |
| ID | 070301552252 |
| Group | SE-2401 |
| Project niche | #23 · Chess club with ladder board |
| Seed palette | Hue 43 · Accent 94 |

**Watermark** `CSE6624 | Khamzin Daniyal | 070301552252 | niche-23`

A static demo of a student chess club in Almaty. Visitors can explore sample standings, estimate Elo expected scores, read the club rules, and record a proposed match.

## Open the site

- Open [the live site on GitHub Pages](https://khdan007.github.io/cse6624-exam-khamzin/) or browse the [exam repository](https://github.com/KhDan007/cse6624-exam-khamzin).
- For an offline demo, extract the ZIP and open [`index.html`](index.html) in your browser. VS Code Live Server also works. The site uses HTML, CSS and vanilla JavaScript, with local image files and no build step.

## Personal seed

The last two ID digits are `52`, March gives `3`, and K is letter `11` in the Latin alphabet.

| Calculation | Result |
| --- | --- |
| Hue · `(52 × 7 + 3 × 13) mod 360` | `43` |
| Accent · `(43 + 40 + 11) mod 360` | `94` |
| Formula niche · `(52 + 3 + 11) mod 24 + 1` | `19`, Volunteer blood-donor drive |

This project uses **#23, Chess club with ladder board**, one of the niches listed in the brief. The seed hues stay tied to the student inputs. [`css/styles.css`](css/styles.css) uses them in `--primary` and `--accent` for the interface palette, with darker and lighter variants for readable contrast.

## Pages and interactions

- **[Home](index.html)** introduces the club, its example campus meetup and the two main visitor actions. CSS Grid lays out the cards. Flexbox aligns the navigation and controls. The keyboard-operable mobile menu opens at narrow widths and closes with Escape.
- **[Ladder](ladder.html)** combines division filters with search across six sample player cards. The Elo calculator uses `1 / (1 + 10^((Rb - Ra) / 400))` and previews changes with an illustrative K-factor of 20.
- **[Challenge](challenge.html)** validates required fields, the email format and the proposed future match date. The challenger confirms the three-rung rule. A valid record goes to the browser's local queue, where it can be removed or cleared. The form validates the email without saving it.
- **[Bylaws and FAQ](rules.html)** explains the fictional club rules, provides a keyboard-operated FAQ and shows credited chess photographs. The light/dark theme choice is saved across pages when local storage is available.

## Screenshots

- [VS Code](screenshots/vscode.png) shows the exam project and the footer watermark in the HTML source.
- [Mobile layout](screenshots/mobile.png) shows the Home page rendered at 375 px in Chromium.
- [Ladder filter](screenshots/filter-js.png) shows Premier plus `Catalan`, leaving one matching player.
- [Form error](screenshots/form-error.png) shows a rejected email with field-level feedback.
- [Form success](screenshots/form-valid.png) shows the confirmation and the newly saved challenge.

## Oral defence · 5–7 minutes

1. Show the README, the seed arithmetic and the Home footer. Explain the audience and the two calls to action.
2. Switch to a 375 px viewport. Show one-column cards and open the mobile menu. Explain why the cards use Grid and the navigation uses Flexbox.
3. On Ladder, choose **Premier**, then type `Catalan` to go from six players to two to one. In [`js/main.js`](js/main.js), explain how `data-division`, the search input and the `hidden` property work together.
4. On Challenge, submit an invalid email, then correct it and submit with a future date. Refresh to show the entry persisted in this browser.
5. For a live edit, change the challenge name field's `minlength` from `3` to `5`, show that a four-character name is rejected, and restore the original value.

## AI tools used

- Antigravity assisted with checking the seed arithmetic, scaffolding the early HTML and Grid layout, and reviewing the Elo formula.
- ChatGPT reviewed the exam rubric, added responsive navigation, refined accessibility and validation, verified the browser flows, and helped prepare the screenshot evidence and defence notes.

## Image credits

The local photos are resized copies. The site crops them to fit the layout.

- `assets/board1.jpg` by Wilfredo Rodríguez (Wilfredor), [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). [Modern Fianchetto Setup, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Modern_Fianchetto_Setup._Chess_game_Staunton_No._6.jpg)
- `assets/board2.jpg` by Ajepbah, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). [DGT 2010 digital chess clock, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:DGT_2010_digital_chess_clock.ajb.jpg)
- `assets/board3.jpg` by JFarbarik, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). [CFHS chess team practicing for the state tournament, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Members_of_the_CFHS_chess_team_are_practicing_for_the_state_tournament..jpg)
