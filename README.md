# hello friend

A professional, animated Blackjack game. Dark, elegant, quiet.

**Live:** https://sixteen.github.io/hello-friend/

## Play Locally

```bash
# Clone the repo
git clone https://github.com/sixteen/hello-friend.git
cd hello-friend

# Serve the files (any static server works)
python3 -m http.server 8000
# or
npx serve .
# or just open index.html in your browser
```

Open http://localhost:8000 in your browser.

## Rules

Standard Blackjack with a 6-deck shoe:

- **Goal:** Beat the dealer by getting closer to 21 without going over
- **Card values:** Face cards = 10, Aces = 1 or 11, others = face value
- **Blackjack (Ace + 10-value):** Pays 3:2
- **Dealer:** Stands on soft 17
- **Double down:** Available on first two cards

## Controls

| Action | Button | Keyboard |
|--------|--------|----------|
| Hit | Hit | `H` |
| Stand | Stand | `S` |
| Double | Double | `D` |
| Deal | Deal | `Enter` or `Space` |
| New Hand | New Hand | `Enter` or `Space` |

Click chips to bet. Min $5, Max $500.

## Features

- Smooth card dealing and flip animations
- 6-deck shoe with automatic reshuffle
- Bankroll persists in localStorage
- Respects `prefers-reduced-motion`
- Desktop-first, mobile-friendly

## Tech

Pure HTML, CSS, and JavaScript. No build step, no dependencies.
