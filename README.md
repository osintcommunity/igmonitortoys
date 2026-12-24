<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="imgs/igmonitortoys-logo-light.png">
    <img src="imgs/igmonitortoys-logo.png" width="420" alt="IG Monitor Toys">
  </picture>
</p>
<p align="center"><code>#OSINTforGood</code></p>

IG Monitor Toys watches Instagram accounts and keeps a history of everything
that changes: followers, following, posts, reels, stories, bio, profile photo
and visibility. It runs in a local web panel. Every check is saved, so you can
see how an account grew, when it posts, who it started following and what it
changed, weeks later.

<p align="center"><img src="imgs/dashboard.png" alt="IG Monitor Toys dashboard"></p>

## Install

You need Linux or macOS, Python 3.10+ and git.

```shell
git clone https://github.com/osintcommunity/igmonitortoys
cd igmonitortoys
./igmonitortoys doctor
```

The first run creates a `.venv` in the folder and installs the requirements.
`doctor` then checks the packages, the data folder, the connection to
Instagram and the port.

With pipx instead:

```shell
pipx install git+https://github.com/osintcommunity/igmonitortoys
igmonitortoys doctor
```

## Run

```shell
./igmonitortoys            # or: igmonitortoys, after pipx install
./igmonitortoys demo       # try the panel with made-up accounts first
```

The panel opens at http://127.0.0.1:8785. Add a username or a profile link,
and monitoring starts.

Options: `--port 8795`, `--start` (start every saved target right away),
`--no-browser`, `--install-desktop`, `--uninstall-desktop`.

## Login or no login

Public accounts work **without a login**: counts, bio, profile photo, posts
and reels.

A login adds stories, follower and following lists, and follower churn (who
followed and who left). Sign in on the **Instagram Login** page or at the top
of **Settings**, in one of three ways:

- **Username and password**, with the two-factor code when Instagram asks for
  one. The password goes to Instagram once and is never stored.
- **Cookie**: paste the `sessionid` value, the whole `Cookie` header, or a
  JSON cookie export from your browser.
- **From a browser**: pick a Firefox, Chrome, Brave or Chromium profile that
  is already signed in to instagram.com.

Only the session file is kept, in `~/.config/instaloader`. Use a separate
research account, not your personal one.

<p align="center"><img src="imgs/login.png" alt="Instagram Login page"></p>

## What it does

| Page | What you get |
|---|---|
| **Dashboard** | Changes per day across all accounts, a watchlist with follower trends, the latest changes and captures |
| **Targets** | Add, start, stop and recheck accounts, with live status, counts and the next check time |
| **Live Activity** | The monitor's own log as it works |
| **Account** | Follower, following and post history as a chart, change over 24 hours, 7 and 30 days, posting hours, a case note, follow analysis and every capture |
| **Changes** | Every detected change, filtered by type and account, searchable |
| **Media** | Posts, reels and stories saved by the monitor. Stories stay after they expire on Instagram |
| **Compare** | Shared followers and followings of two accounts, and whether they follow each other |
| **Instagram Login** | Sign in with a username and password (two-factor supported), a cookie, or a browser session |
| **Settings** | Sign-in, check interval, quiet hours, what to fetch, Be human mode, email and webhook alerts |
| **Reports** | A printable HTML report with charts, a CSV of every change, or a JSON export of the full history |

<p align="center"><img src="imgs/account.png" alt="Account page"></p>

### Also new in IG Monitor Toys

- **History that lasts.** Every count and every change goes into a local
  SQLite file. Restart the panel and your targets and charts are still there.
- **Compare two accounts.** Shared followers often point to one circle, a sock
  puppet network or one person behind two profiles.
- **Screen-share mode.** One click (or `Shift+H`) hides your own Instagram
  login, so you can present or record the panel safely.
- **Demo mode.** `igmonitortoys demo` shows the panel with made-up accounts
  and sends nothing to Instagram.
- **`igmonitortoys doctor`.** Checks Python, the packages, the data folder,
  the connection to Instagram and the port.

<p align="center"><img src="imgs/compare.png" alt="Compare two accounts"></p>

<p align="center"><img src="imgs/media.png" alt="Captured posts, reels and stories"></p>

## Staying under the radar

Instagram may challenge or limit accounts that look automated. Keep the check
interval long (the default is 1.5 hours with a random offset), turn on
**Be human** and **Jitter** in Settings, set quiet hours, and watch only a few
accounts per login. Without a login, nothing of yours is at risk.

## Where data is stored

- `~/.local/share/igmonitortoys`: the history (`history.db`), downloaded
  captures, logs and `igmonitortoys.conf` (written by **Keep for next start**
  in Settings)
- `~/.config/instaloader`: the imported Instagram session (the standard
  place, shared with instaloader)

The web panel has no password and listens on 127.0.0.1 only. Requests from
other sites are refused.

## Command line

Everything the panel does is also available from the terminal:

```shell
./igmonitortoys engine --help
./igmonitortoys engine --doctor          # checks your Instagram login
./igmonitortoys engine --set-webhook-url  # Discord or ntfy alerts
```

## Responsible use

IG Monitor Toys is built for defensive OSINT, brand protection, fraud and
impersonation research. Investigate only what you are authorised to, respect
people's privacy, follow local law and Instagram's Terms of Use. Instagram is
a trademark of its owner; IG Monitor Toys is not affiliated with Instagram or
Meta.

## License

GPL-3.0-or-later. See [LICENSE](LICENSE), [NOTICE](NOTICE),
[CREDITS](CREDITS.md) and [THIRD_PARTY_NOTICES](THIRD_PARTY_NOTICES.md).

## Contributors

<p>
  <a href="https://github.com/emrekybs"><img src="https://github.com/emrekybs.png" width="64" alt="emrekybs"></a>
  <a href="https://github.com/dogucyber"><img src="https://github.com/dogucyber.png" width="64" alt="dogucyber"></a>
</p>

[@emrekybs](https://github.com/emrekybs) · [@dogucyber](https://github.com/dogucyber)

---

<p align="center">
  <b>Powered by OSINT Community</b><br>
  <code>#OSINTforGood</code><br><br>
  <img src="imgs/osint-community.jpg" width="220" alt="OSINT Community"><br><br>
  <a href="https://www.linkedin.com/company/osintcommunity">LinkedIn</a> ·
  <a href="https://osint.community/">osint.community</a>
</p>
