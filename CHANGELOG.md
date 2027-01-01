# Changelog

The number comes from `package.json`. Every version published since 2.4.0 has its git tag (`vX.Y.Z`); earlier versions were published from a previous private repository.

## 2.6.2 (2027-01-01)

- **Italian buttons**: they now read *Giocare*, *Inviare*, *Iniziare* and so on, instead of the familiar *Gioca*, *Invia*, *Inizia*.

## 2.6.1 (2027-01-01)

- **Polite address in every language**: the game and the READMEs now speak to you politely, with *vous* in French, *Sie* in German, *usted* in Spanish, *Lei* in Italian, *Anda* in Indonesian and *您* in Chinese. Russian, Hindi, Brazilian Portuguese (*você*) and Arabic already did. Short button labels keep the usual form of each language.

## 2.6.0 (2027-01-01)

- **Tie-break**: when a game ends with a tie for first place, the podium offers a **Tie-break** button next to **New game**. Only the tied players or teams answer, and the first to send the right title wins. Everyone gets one try per round, and another clip is played if nobody finds it. Scores do not change: the winner simply ranks first. You can also keep the tie.
- During a tie-break, the other phones just watch and show who is playing. A title can still be corrected from the main screen after the reveal.
- On phones, a shared first place now reads “It's a tie at the top!” instead of “You win!”.

## 2.5.5 (2026-12-28)

- **Feedback by email**: the contact section of the legal notices and the READMEs now give an address to write to.

## 2.5.3 (2026-12-28)

- On phones, a long label above the year, such as “Ano de lançamento” in Portuguese or “Tahun tayang perdana” in Indonesian, now stays on one line and no longer pushes the answer button down. French and Hindi had the same fault on narrow phones.

## 2.5.2 (2026-12-28)

- The Deezer notice, in the legal notices and the READMEs, now matches what is known: in December, Deezer wrote on its forum that access to its public API without signing in would end in January 2027, then rewrote that reply to say the timeline is under review. Neither the closure nor a date is confirmed. The README links to an archived copy of the first reply and to the current one.

## 2.5.1 (2026-12-27)

- Every translation has been reread: clearer and more natural sentences on the screens, in the legal notices and in the READMEs, in all the languages besides English.
- French: the level above Medium is now called “Difficile”.
- Spanish: a list of names now reads “e Isabelle”, not “y Isabelle”.
- Arabic: a name written in Latin letters stays next to its colour, on the main screen and on phones.

## 2.5.0 (2026-12-27)

- **Changelog** on the main screen, at the bottom next to the legal notices: what changed in each version (in English).

## 2.4.1 (2026-12-27)

- A crafted message from a phone could stop the server: it is now ignored.
- An error page could show file paths of the computer running the game.
- A phone could show the picture of an earlier game during an image round.
- Guessing team codes or the password is limited per device, so one device no longer locks everyone out.
- Individual players: absent players without points give up their seat when the game is full, and a player joining during the reveal is saved to the history.
- A very long browser header no longer slows the game down.
- The installer asks for `unzip` before installing Bun on Linux.
- A release is published only after the tests pass.
- Histories from before 2.3.0 (`historique.json`) are no longer imported.
- A song listed twice was removed.

## 2.4.0 (2026-12-27)

- The README is available in the twelve languages of the game, with a language bar at the top.
- Small wording fixes in Italian, Russian and Chinese.

## 2.3.0 (2026-12-27)

- The code is sorted into folders: `src/`, `data/`, `tests/` and `catalogue/lists/`. Comments, identifiers, file names and project notes are now in English.
- The history file is now `history.json`. Your former `historique.json` is renamed at the first launch, and your past games are kept.
- The catalogue scripts no longer read Spotify playlists.

## 2.2.5 (2026-12-27)

- The game no longer freezes when Deezer fails. The main screen says what happened, and "Play without Deezer" carries on: with film images and video clips if "Film & TV" is part of the game, back to the settings otherwise.
- Any other clip that cannot be loaded can now be skipped.

## 2.2.4 (2026-12-26)

- The message shown when a clip does not start now stays until the clip plays, even when a phone joins or goes to sleep in the meantime.

## 2.2.3 (2026-12-26)

- When a clip does not start, the message that says so now stays on screen. It used to disappear at once.

## 2.2.2 (2026-12-26)

- The game keeps using Deezer for as long as it works. The README and the legal notices now add that another source of music will be looked for if Deezer closes this access.

## 2.2.1 (2026-12-26)

- The README and the legal notices now state that the game must only be played in private: at home, free of charge, among family and friends.
- They also warn that Deezer's public API, which songs and film music depend on, may close in January 2027.

## 2.2.0 (2026-12-26)

- **Film and series titles are now in English everywhere**, except in the language they were made in: "The Godfather" on a French, Italian or Chinese device, "Intouchables" on a French one, "La casa de papel" on a Spanish one. Japanese series follow the same rule ("Grendizer", not "Goldorak").
- The titles used in each country are still accepted as answers: "Le Parrain", "El padrino" and "Il padrino" all count.
- 151 wrong answers are no longer accepted (characters, jokes, episodes, other films), such as "Mad" for "Scream 4". Common short names now count: "Albator", "Se7en", "Mesrine".

## 2.1.0 (2026-12-26)

- **Twelve languages**: English, French, Spanish, German, Italian, Portuguese, Indonesian, Russian, Arabic, Hindi, Simplified and Traditional Chinese. Each device follows its browser, and the language can be changed in the settings or on the phone's welcome page. Arabic is laid out from right to left.
- Film and series titles are shown in the language of each device, and a correct answer counts in any of the twelve, including the titles used in Spain, Latin America, Portugal and Brazil.
- **New installation**: one command on macOS, Linux and Windows. The game then starts with `tubes`.
- **Updates**: when a new version exists, the game offers it as it starts and installs it in place. Past games are kept.
- **Settings** behind the gear icon: language, 4G / 5G, Wi-Fi QR code, control from an iPad.
- **Credits and legal notices** at the bottom left, with the version and the contents of the catalogue.
- Fixed: the knob of the "Internet access" switch sat above the middle.
- Fixed: the game no longer fails to start when another program answers on its port.
- Fixed: "The Woman in Red" was announced as a TV series.
- The double-click launchers are gone. Past games of a copy started that way are in its `historique.json`.

## 2.0.0 (2026-12-25)

- The game is now called **Tubes & Bobines** and becomes free software (MIT License).
- **macOS, Windows and Linux**: one file to double-click, which installs Bun if it is missing and opens the main screen.
- Film images are loaded from TMDB during the game: the folder goes from 120 MB to 3 MB. 66 images replaced, "Star Trek Beyond" removed for lack of an image. 1,543 remain.
- The address given to the phones is no longer that of a virtual machine, Docker or a VPN.

## 1.2.1 (2026-12-25)

- Videos: "Jumanji" removed (title readable on the box), other passages chosen for "The Blacklist" and "Riverdale" (creator in the credits). 743 remain: 609 films and 134 series.

## 1.2.0 (2026-12-25)

- **744 video clips**: 610 films and 134 series, all checked by reading the on-screen text automatically, then by eye.
- Series on video: the first answer is the creator or an actor.
- Lead actors completed for 1,100 images: "Jennifer Lawrence" is at last accepted for "The Hunger Games". Actors are listed in billing order.
- The game goes on even if the past games cannot be saved.

## 1.1.0 (2026-12-25)

- **New difficulty levels.** Each title has a mark that combines its success on release (French sales, number ones, American chart) and its presence today in French playlists for blind tests, parties, weddings and karaoke, plus its streams. The five levels mean the same thing in every genre: "Easy" now only contains hits that everyone recognises.
- 305 missing hits added ("Bohemian Rhapsody", "Voyage voyage", "Macarena"…).
- Films and series ranked by audience (votes, French box office, page views).
- **Multiple choice**: four options per answer, closer and closer as the level rises.
- **Film clips** on the main screen, taken from trailers, with no title or name on screen.
- **Past games**: scores, songs, films and answers, kept on the computer in `historique.json`. Titles already played come back as late as possible.
- Longer, softer fade at the end of the clips.
- The year only accepts digits.
- Version number shown on the main screen and on the phones.

## 1.0.0 (2026-12-25)

First version saved in this repository: the game as it already ran.

- 5,918 songs, 1,360 pieces of film and TV music, 1,544 film images
- Teams or individual players, QR codes, years, durations, five levels
- 4G / 5G access with a password, Wi-Fi QR code, control from an iPad
