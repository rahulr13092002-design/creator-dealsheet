# Creator Dealsheet

Check a creator's recent posts, see what their fee really buys, and keep every deal in one place.

It is one HTML file. There is no login, server or tracking, and it works offline.

## Use it

Download `index.html` and open it in a browser.

1. Enter the creator's handle, followers and last 6 to 12 posts (likes, comments, views).
2. Add the quoted fee to see the cost per view and per like or comment.
3. Add the creator to your deals, then track status, due date and budget.

Numbers can be written as `48500`, `48.5k`, `1.2L`, `1,20,000`, `2cr` or `1.5M`.

Deals are saved in your browser only. Clearing browser data deletes them, so export a CSV as a backup.

## How the numbers work

| Number | Formula |
| --- | --- |
| Engagement rate | median (likes + comments) ÷ followers |
| Cost per view | fee ÷ (median views × posts included) |
| Cost per like or comment | fee ÷ (median likes + comments × posts included) |
| Most to pay | your limit per view × median views × posts included |

It uses the median because one viral post can make an average look far better than a creator's usual post.

## What gets flagged

- Fewer than 6 posts entered
- A post with 3 times the median engagement or more
- Fewer than 0.5 comments per 100 likes
- Median views below 10% of followers
- Almost identical engagement on every post

These limits are rules of thumb, not industry benchmarks, and they do not prove fake followers. Change them in `RULES` in `index.html`.

## Limits

- You type the numbers in. It does not fetch data from Instagram or YouTube.
- Currencies are never converted. The budget counts only deals in the selected currency.

## Contribute

Issues and pull requests are welcome, especially better-evidenced limits for the flags. Run the tests with Node 20 or later:

```
node --test tests/*.test.mjs
```

## License

MIT
