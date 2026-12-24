# Third-party notices

IG Monitor Toys is licensed under GPL-3.0-or-later. See [LICENSE](LICENSE).

The libraries below are installed from PyPI under their own licenses. The bundled fonts are listed in [CREDITS.md](CREDITS.md).

## Runtime dependencies

| Component | Required version | License | Use |
| --- | --- | --- | --- |
| [instaloader](https://github.com/instaloader/instaloader) | >=4.16 | MIT | Instagram session handling, profile, post and story retrieval |
| [requests](https://github.com/psf/requests) | >=2.0 | Apache-2.0 | HTTP for notifications, media downloads and proxy IP lookups |
| [curl_cffi](https://github.com/lexiforest/curl_cffi) | >=0.7 | MIT | Browser TLS impersonation for the alternative HTTP backend |
| [python-dateutil](https://github.com/dateutil/dateutil) | >=2.8 | Apache-2.0 or BSD-3-Clause | Timestamp parsing and relative date arithmetic |
| [pytz](https://github.com/stub42/pytz) | >=2020.1 | MIT | Timezone conversion for displayed and logged times |
| [tzlocal](https://github.com/regebro/tzlocal) | >=4.0 | MIT | Local timezone detection |
| [python-dotenv](https://github.com/theskumar/python-dotenv) | >=0.19 | BSD-3-Clause | Reading secrets from `.env` |
| [tqdm](https://github.com/tqdm/tqdm) | >=4.0 | MPL-2.0 and MIT | Progress bars for follower and following downloads |
| [Flask](https://github.com/pallets/flask) | >=2.0 | BSD-3-Clause | Web Dashboard HTTP server and API |
| [Jinja2](https://github.com/pallets/jinja) | >=3.0 | BSD-3-Clause | Web Dashboard and HTML email templating |
| [Rich](https://github.com/Textualize/rich) | >=12.0 | MIT | Terminal dashboard rendering |
| [colorama](https://github.com/tartley/colorama) | >=0.4.6, Windows only | BSD-3-Clause | ANSI color support on Windows terminals |
| [pycookiecheat](https://github.com/n8henrie/pycookiecheat) | >=0.8, `browser` extra | MIT | Importing Chrome, Brave and Chromium sessions on macOS and Linux |

## Derived code

The Instagram GraphQL query handling in `src/igmonitortoys/engine.py` ports instaloader pull requests [#2696](https://github.com/instaloader/instaloader/pull/2696) and [#2706](https://github.com/instaloader/instaloader/pull/2706), which migrate profile and post metadata retrieval to current `doc_id` endpoints after Instagram removed the previous ones. instaloader is MIT licensed, which permits use in this GPL-3.0-or-later project. Both patches are applied at runtime and deactivate themselves once instaloader ships the equivalent fix upstream. Attribution and the reason for each patch are recorded at the call sites.
