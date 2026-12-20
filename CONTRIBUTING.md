# Contributing

Open a focused issue with reproduction steps. Branch from main, keep runtime dependencies optional and run `node test.cjs`. Check narrow and wide layouts, keyboard navigation, dark mode, invalid imports, planner totals and extracted ZIP hosting. Include screenshots for visual changes. Use only redistributable assets and preserve license notices. Submit a pull request describing the change and tests.

## Browser regression suite

With Chrome, Playwright for Node and unzip installed, serve the root with
`python3 -m http.server 8743 --bind 127.0.0.1`. In another terminal run
`node browser-test.cjs`. It checks four viewport widths, planner navigation,
slider keys, JSON round trips, text escaping, unsafe paths and ZIP integrity.
The test writes downloads to a new temporary folder. CI runs the dependency-free
suite on every push and pull request.
