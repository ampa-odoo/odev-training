/* Odev training slides: all content as data.
   Edit this file to change the deck. Each entry in window.SLIDES is one slide,
   in order. app.js renders them. Inline text supports `code`, **bold** and bare URLs. */
(function () {
  'use strict';

  /* ---------- block helpers ---------- */
  function list(title, items) { return { t: 'list', title: title, items: items }; }
  // items: strings, or [text, command] to show a copyable command under the step
  function steps(title, items) { return { t: 'steps', title: title, items: items }; }
  // rows: [key, value]; keys render as code unless plain is true
  function kv(title, rows, plain) { return { t: 'kv', title: title, rows: rows, plain: !!plain }; }
  function code(title, lang, src, text) { return { t: 'code', title: title, lang: lang, src: src, text: text || '' }; }
  function note(kind, text) { return { t: 'note', kind: kind, text: text }; }
  function mermaid(title, src) { return { t: 'mermaid', title: title, src: src }; }
  function chips(title, items, text) { return { t: 'chips', title: title, items: items, text: text || '' }; }
  // items starting with Expected:, If it fails:, Tip:, AI:, Rule: get a coloured label
  function checks(items, title) { return { t: 'checks', title: title || 'Checks and cautions', items: items }; }

  /* ---------- slide helpers ---------- */
  function page(o) {
    return {
      kind: 'content', section: o.section, nav: o.nav, navMono: !!o.navMono,
      kicker: o.kicker || '', title: o.title, titleMono: !!o.titleMono, tags: o.tags || [],
      lead: o.lead || '', cols: o.cols || [], below: o.below || [], cmdId: o.cmdId || null
    };
  }

  function tagsFor(o) {
    var tags = [];
    if (o.alias) tags.push({ kind: 'alias', text: 'alias: ' + o.alias });
    if (o.plugin) tags.push({ kind: 'plugin', text: 'plugin: ' + o.plugin });
    return tags;
  }

  // One slide per demo step
  function cmd(o) {
    var left = [list('What it does', o.what)];
    if (o.flags) left.push(kv(o.flagsTitle || 'Key flags', o.flags));
    if (o.left) left = left.concat(o.left);
    var right = [code('Live demo: copy and run', 'bash', o.demo)];
    if (o.right) right = right.concat(o.right);
    right.push(checks(o.checks));
    return page({
      section: o.phase, nav: 'odev ' + o.name, navMono: true,
      kicker: 'Step ' + o.step + '/40 · ' + o.phase,
      title: 'odev ' + o.name, titleMono: true, tags: tagsFor(o),
      lead: o.lead, cols: [left, right], cmdId: o.name
    });
  }

  // "Every option" table for a command
  function options(o) {
    return {
      kind: 'options', section: o.phase, nav: 'odev ' + o.name + ' options', navMono: true,
      kicker: 'Step ' + o.step + '/40 · ' + o.phase,
      title: 'odev ' + o.name, titleMono: true, tags: tagsFor(o),
      lead: o.lead || ('Every option of odev ' + o.name + ', with an example you can run.'),
      rows: o.rows, foot: o.foot || ''
    };
  }

  function section(sec, nav, kicker, title, sub) {
    return { kind: 'section', section: sec, nav: nav, kicker: kicker, title: title, lead: sub };
  }
  function center(sec, nav, title, url, gradient) {
    return { kind: 'center', section: sec, nav: nav, title: title, url: url || '', gradient: !!gradient };
  }

  var S = window.SLIDES = [];

  /* =============== Introduction =============== */
  S.push({
    kind: 'title', section: 'Introduction', nav: 'Title and agenda',
    titleMono: 'Odev:', title: 'A Practical Developer Toolkit for Odoo',
    lead: 'What it does in daily Odoo development, who benefits, and whether to pilot it.',
    author: 'Aman Patel', role: 'Software developer, Odoo IN',
    agenda: [
      'What Odev does in daily work',
      'Who benefits, and when',
      'AI agents and cautions',
      'Recommendation for Odoo India',
      'Appendix: install and references'
    ]
  });
  S.push(center('Introduction', 'Q&A', 'Q&A', 'https://pad.odoo.com/p/odev-ampa'));

  /* =============== What Odev does =============== */
  var WD = 'What Odev does';
  S.push(section(WD, 'Part 1: What Odev does', 'Part 1', 'What Odev does',
    'Daily workflows: databases, versions, testing and Studio export'));

  S.push(page({
    section: WD, nav: 'What is Odev?', kicker: 'What Odev does', title: 'What is Odev?',
    cols: [
      [
        list('What it is', [
          'A Python command line tool: `odev <command> <args>`',
          'Wrapper scripts around everyday tasks on local Odoo development databases',
          'Core plus plugins loaded from GitHub repositories',
          'Self-updating, with release channels `main` and `beta`'
        ]),
        list('Who it is for', [
          'Obviously Developers',
          'Teams working on several versions and customer databases',
          'Developers who want repeatable commands instead of long `odoo-bin` lines'
        ])
      ],
      [
        list('What Odev is not', [
          '**Not Odoo itself:** it launches `odoo-bin` from source checkouts it manages.',
          '**Not Odoo.sh or Odoo Online:** core works on local databases; remote platforms need a separate plugin.',
          '**Not an AI model:** AI plugins orchestrate an external AI CLI (`claude`, `agy`, `copilot`, `opencode-cli`) which calls a provider\'s model.',
          '**Not a replacement** for VS Code, PostgreSQL, git or your own review.'
        ]),
        note('info', '**Lifecycle role:** set up, run, test, debug, customize, translate, upgrade. Each stage is a command or a plugin.')
      ]
    ],
    below: [
      mermaid('Lifecycle role', [
        'flowchart LR',
        '  A[Set up] --> B[Run] --> C[Test] --> D[Debug] --> E[Customize] --> F[Translate] --> G[Upgrade]'
      ].join('\n'))
    ]
  }));

  S.push(page({
    section: WD, nav: 'Repositories and setup', kicker: 'What Odev does', title: 'Odev repositories and setup',
    cols: [
      [
        list('GitHub repositories', [
          'Organisation: https://github.com/odoo-odev',
          'Core: `odoo-odev/odev` (self-updating, `main` and `beta` channels)'
        ]),
        chips('Plugins', [
          'odev-plugin-project', 'odev-plugin-editor-base', 'odev-plugin-editor-vscode',
          'odev-plugin-export', 'odev-plugin-template', 'odev-plugin-ai',
          'odev-plugin-ai-scaffold', 'odev-plugin-ai-translation', 'odev-plugin-ai-upgrade'
        ], 'Enabled with `odev plugin -e odoo-odev/<plugin>`:')
      ],
      [
        steps('Setup steps', [
          'Prerequisites: Python 3.10.12+ with virtualenv, PostgreSQL, git with SSH access to GitHub',
          ['Clone Odev', 'git clone https://github.com/odoo-odev/odev.git && cd odev'],
          ['`./install.sh` (venv in `~/.config/odev/venv`, `odev` on PATH)', './install.sh'],
          ['`odev setup` (paths, Odoo repositories, update mode, completion)', 'odev setup'],
          ['Enable plugins (as needed)', 'odev plugin -e odoo-odev/odev-plugin-editor-vscode'],
          ['`odev version`, then a first database', 'odev version\nodev create demo -V 19.0']
        ])
      ]
    ]
  }));

  S.push(page({
    section: WD, nav: 'Code locations and worktrees', kicker: 'What Odev does',
    title: 'Where the code lives and how worktrees work',
    cols: [
      [
        code('Where the Odoo code lives', 'plaintext', [
          '~/odoo/repositories/          # full clones',
          '  odoo/odoo/                  # Community',
          '  odoo/enterprise/            # Enterprise',
          '  <org>/<addons-repo>/        # odev clone',
          '~/odoo/dumps/                 # odev dump',
          '~/odev/worktrees/<version>/   # per version',
          '  odoo/  enterprise/  design-themes/',
          '~/odev/virtualenvs/<version>/ # one venv each'
        ].join('\n')),
        list('Worktrees: one checkout per version', [
          'Odev clones `odoo/odoo` and `odoo/enterprise` once, then adds a git worktree per Odoo version',
          'Each worktree is its own folder on its own branch, sharing the clone\'s history: no re-cloning per version',
          '`odev create -V 18.0` picks the 18.0 worktree and venv, so versions run side by side',
          '`odev worktree -l` lists, `-C 18.0` creates, `-r 18.0` removes',
          '`odev pull` and `odev fetch` keep the worktrees up to date'
        ])
      ],
      [
        mermaid('Full clones, worktrees, venvs, databases', [
          'flowchart LR',
          '  O["odoo/odoo<br/>full clone"]',
          '  E["odoo/enterprise<br/>full clone"]',
          '  W18["worktree 18.0"]',
          '  W19["worktree 19.0"]',
          '  V18["venv 18.0"]',
          '  V19["venv 19.0"]',
          '  D18[("database on 18.0")]',
          '  D19[("database on 19.0")]',
          '  O --> W18',
          '  O --> W19',
          '  E --> W18',
          '  E --> W19',
          '  W18 --> V18 --> D18',
          '  W19 --> V19 --> D19'
        ].join('\n')),
        note('info', 'Paths per Odev README and GitHub issues. Older installs use `~/odev` for worktrees and venvs; PR #221 proposes `~/odoo`. Check with `odev config`.')
      ]
    ]
  }));

  S.push(page({
    section: WD, nav: 'Already have Odoo sources?', kicker: 'What Odev does',
    title: 'Already have Odoo sources? Where Odev fits',
    cols: [
      [
        code('Recommended layout', 'plaintext', [
          '# Odev itself: outside your Odoo folder',
          '~/src/odev/           # clone of odoo-odev/odev',
          '# Your folder becomes the repositories root',
          '~/odoo/repositories/',
          '  odoo/               # GitHub organisation',
          '    odoo/             # Community',
          '    enterprise/       # Enterprise',
          '    design-themes/    # Design themes',
          '  <org>/<addons>/     # your addon repos',
          '~/odoo/dumps/         # created by Odev'
        ].join('\n')),
        checks([
          'Rule: Move the clones before the first `odev create`: worktrees and venvs store absolute paths',
          'Rule: Do not clone Odev into `~/odev`: older installs keep worktrees and venvs there',
          'Tip: Rename a community folder to `odoo`, so its path matches the `odoo/odoo` remote'
        ], 'Before you start')
      ],
      [
        steps('Setup steps', [
          ['Clone Odev outside the Odoo folder', 'git clone https://github.com/odoo-odev/odev.git ~/src/odev'],
          ['Put your clones in the `<org>/<repo>` layout',
            'mkdir -p ~/odoo/repositories/odoo\nmv ~/odoo/community ~/odoo/repositories/odoo/odoo\nmv ~/odoo/enterprise ~/odoo/design-themes ~/odoo/repositories/odoo/'],
          ['Check each remote points to the odoo organisation', 'git -C ~/odoo/repositories/odoo/odoo remote -v'],
          ['Install, then run the interactive setup', 'cd ~/src/odev && ./install.sh && odev setup'],
          'In setup: repositories folder `~/odoo/repositories`; let the odoo step import the existing repositories',
          ['Create a worktree and a first database', 'odev worktree -C 19.0 && odev create demo -V 19.0']
        ]),
        note('info', 'Repository layout `<repositories>/<organization>/<repository>` per Odev source (PR #181). Confirm the result with `odev config` and `odev worktree -l`.')
      ]
    ]
  }));

  /* =============== Command reference =============== */
  var CR = 'Command reference';
  S.push(section(CR, 'Part 1: Odev commands', 'Part 1', 'Odev commands',
    'Overview of all commands, then one slide per command'));

  // [name, alias, description, plugin]
  S.push({
    kind: 'reference', section: CR, nav: 'All commands at a glance',
    kicker: 'Command reference', title: 'All Odev commands at a glance',
    groups: [
      { name: 'Database', col: 0, items: [
        ['create', 'cr', 'New local database'],
        ['run', '', 'Run odoo-bin on a database'],
        ['test', 'tests', 'Tests on a fresh database'],
        ['shell', '', 'Odoo shell on a database'],
        ['dump', '', 'Back up a database'],
        ['restore', '', 'Restore and neutralize'],
        ['delete', 'rm', 'Drop or prune databases'],
        ['rename', 'mv', 'Rename with its filestore'],
        ['kill', '', 'Stop a running database'],
        ['info', 'i', 'Show database details'],
        ['database', 'db', 'Edit database links'],
        ['neutralize', 'cl', 'Make a copy safe locally'],
        ['standardize', 'std', 'Strip customizations'],
        ['quickstart', 'qs', 'Create or copy a database'],
        ['cloc', '', 'Count custom lines of code'],
        ['deploy', '', 'Import a local module'],
        ['upgrade-code', '', 'Scripted upgrade, Odoo 18+']
      ] },
      { name: 'Git and sources', col: 1, items: [
        ['clone', '', 'Clone a repository'],
        ['fetch', '', 'Fetch worktrees'],
        ['pull', '', 'Pull worktrees'],
        ['worktree', 'wt', 'Version worktrees']
      ] },
      { name: 'Scripts', col: 1, items: [
        ['assets', '', 'Clear stale assets'],
        ['pathfinder', 'pf', 'Path between models']
      ] },
      { name: 'Utilities', col: 2, items: [
        ['setup', '', 'Interactive setup'],
        ['config', 'cfg', 'Read or set options'],
        ['plugin', '', 'Manage plugins'],
        ['venv', '', 'Virtual environments'],
        ['list', 'ls', 'List local databases'],
        ['history', '', 'Past command runs'],
        ['update', 'u', 'Update Odev, plugins'],
        ['version', 'v', 'Version and channel'],
        ['help', 'h', 'Help for commands']
      ] },
      { name: 'Plugin commands', col: 3, items: [
        ['code', '', 'VS Code workspace', 'editor-vscode'],
        ['pre-commit', '', 'Pre-commit hooks', 'project'],
        ['export', '', 'Studio to code', 'export'],
        ['ai', '', 'Sandboxed AI CLI', 'ai'],
        ['analyze', '', 'AI task analysis', 'ai-scaffold'],
        ['scaffold', '', 'AI-generated module', 'ai-scaffold'],
        ['translate', 'trad', 'AI .po translation', 'ai-translation'],
        ['upgrade', '', 'AI code upgrade', 'ai-upgrade']
      ] }
    ],
    foot: 'Aliases in brackets. Purple: the plugin to enable first, with `odev plugin -e odoo-odev/odev-plugin-<name>`.'
  });

  /* =============== Live demo plan =============== */
  var LD = 'Live demo plan';
  S.push({
    kind: 'phases', section: LD, nav: 'Demo run order',
    kicker: 'Live demo', title: 'Demo run order: from setup to implementation',
    phases: [
      [1, 'Install and orient', 'Steps 1-6', ['version', 'help', 'setup', 'config', 'update', 'plugin']],
      [2, 'Sources and environments', 'Steps 7-10', ['fetch', 'pull', 'worktree', 'venv']],
      [3, 'First database', 'Steps 11-16', ['create', 'list', 'info', 'run', 'shell', 'kill']],
      [4, 'Develop and test', 'Steps 17-25', ['clone', 'database', 'code', 'test', 'pre-commit', 'assets', 'pathfinder', 'cloc', 'history']],
      [5, 'Safe copies of data', 'Steps 26-31', ['dump', 'restore', 'neutralize', 'standardize', 'rename', 'quickstart']],
      [6, 'Ship and migrate', 'Steps 32-34', ['deploy', 'export', 'upgrade-code']],
      [7, 'AI helpers', 'Steps 35-39', ['ai', 'analyze', 'scaffold', 'translate', 'upgrade']],
      [8, 'Clean up', 'Step 40', ['delete']]
    ],
    foot: 'Each command slide carries its step number. Plugins are enabled in step 6, before `code`, `pre-commit`, `export` and the AI commands need them.'
  });

  S.push(page({
    section: LD, nav: 'Before the demo', kicker: 'Live demo',
    title: 'Before the demo: set three values, open two terminals',
    cols: [
      [
        code('Paste in both terminals', 'bash', [
          '# edit the three values first',
          'export REPO=my-org/my-addons',
          'export MODULE=my_module',
          'export TASK=12345',
          '# REPO: addons repo you can clone over SSH,',
          '#   with 19.0 and 18.0 branches',
          '# MODULE: a module in that repo (19.0)',
          '# TASK: an Odoo task id you can read'
        ].join('\n')),
        kv('Names used on every slide', [
          ['odev_demo', 'main 19.0 database, steps 11-40'],
          ['odev_demo_bare', 'empty database, step 11'],
          ['odev_demo_copy', 'restored copy, renamed `odev_demo_copy2`'],
          ['odev_demo_qs, odev_demo_qs2', 'quickstart databases'],
          ['~/odev_demo_export', 'export target folder'],
          ['odev-demo-upgrade', 'git branch for step 39']
        ])
      ],
      [
        list('Run checklist', [
          'Terminal 2 runs the server: step 14 starts it, step 16 stops it, step 32 starts it again, step 40 stops it',
          'Steps follow each other: step 14 installs `sale` for pathfinder and tests, step 18 installs `$MODULE` for translate and deploy',
          'Step 26 prints the dump path: paste it into `DUMP` before step 27',
          'Steps 35-39 need an AI CLI installed and logged in (`claude` by default); steps 36-37 also need an odoo.com API key',
          'Steps 18-21, 32 and 38-39 need `$REPO` cloned in step 17',
          'Step 33 exports Studio customizations: the demo database has none, so expect little output'
        ]),
        note('warn', 'Rehearse once on the demo laptop: these commands were assembled from the deck\'s verified syntax, not run here.')
      ]
    ]
  }));

  /* =============== Install and orient =============== */
  var P1 = 'Install and orient';
  S.push(cmd({
    step: 1, phase: P1, name: 'version', alias: 'v',
    lead: 'Prints the Odev version and release channel.',
    what: ['Name, version and channel in brackets', '`-p` adds the versions of enabled plugins'],
    flags: [['-p', 'include plugin versions']],
    demo: '# version and release channel\n$ odev version\n# plus the version of every enabled plugin\n$ odev version -p',
    checks: ['Expected: 4.33.2 at time of research, with the channel']
  }));
  S.push(cmd({
    step: 2, phase: P1, name: 'help', alias: 'h',
    lead: 'Shows grouped help for all commands, or extended help for one command.',
    what: ['Groups commands and shows aliases', '`-1` prints names only, one per line', '`odev <command> --help` also shows help for one command'],
    flags: [['<command>', 'help for one command'], ['-1', 'names only, one per line']],
    demo: '# all commands, grouped, with aliases\n$ odev help\n# names only, one per line\n$ odev help -1\n# extended help for one command\n$ odev help create\n# same, from the command itself\n$ odev create --help',
    checks: ['Tip: `odev help -1` is the quickest way to see every command']
  }));
  S.push(cmd({
    step: 3, phase: P1, name: 'setup',
    lead: 'Runs the interactive setup, all categories or one at a time.',
    what: ['Configures paths, update mode and shell integration', 'Can be re-run later for one category',
      'Opt-in choices: automatic Odev updates, automatic pull of the Odoo repositories, automatic cleanup (prune)'],
    flagsTitle: 'Setup categories',
    flags: [
      ['symlink', 'shell command symlink for odev'],
      ['directories', 'working directories (repos, dumps)'],
      ['odoo', 'import existing Odoo repositories'],
      ['update', 'self-update behaviour'],
      ['completion', 'shell completion'],
      ['telemetry', 'telemetry behaviour (sends data to https://odev-telemetry.odoo.com)']
    ],
    demo: '# first install only: every category\n# odev setup\n# one category: self-update behaviour\n$ odev setup update\n# one category: shell completion\n$ odev setup completion',
    checks: ['Expected: prompts for each category; defaults are safe', 'If it fails: `odev: command not found`? Open a new shell']
  }));
  S.push(cmd({
    step: 4, phase: P1, name: 'config', alias: 'conf, cfg',
    lead: 'Reads or writes Odev configuration keys in section.option form.',
    what: ['No argument: prints the whole configuration', 'One key: reads it; key and value: sets it'],
    flagsTitle: 'Useful keys',
    flags: [
      ['paths.repositories', 'where repositories live'],
      ['update.mode', 'e.g. never'],
      ['update.release', 'main or beta channel'],
      ['ai.favorite_cli', 'default AI CLI (ai plugin)']
    ],
    demo: '# whole configuration\n$ odev config\n# where repositories live\n$ odev config paths.repositories\n# self-update mode\n$ odev config update.mode\n# release channel: main or beta\n$ odev config update.release',
    checks: ['Tip: read the key first, then set it and read it back']
  }));
  S.push(cmd({
    step: 5, phase: P1, name: 'update', alias: 'u',
    lead: 'Forces an update of Odev and every enabled plugin.',
    what: ['Odev also self-updates, depending on `update.mode`', 'Release channels: `main` (stable) and `beta`'],
    flagsTitle: 'Related settings',
    flags: [['update.mode', 'e.g. never'], ['update.release', 'main or beta']],
    demo: '# update Odev and every enabled plugin now\n$ odev update',
    checks: ['Expected: \'Fetched changes\' lines for core and plugins',
      'If it fails: odd behaviour after update? `odev version -p`, then switch `update.release`']
  }));
  S.push(cmd({
    step: 6, phase: P1, name: 'plugin', alias: 'plugins',
    lead: 'Lists, searches, shows and enables Odev plugins from GitHub.',
    what: ['Plugins add commands such as `code`, `export` and `ai`', 'Enabling a plugin also enables its dependencies', 'Only one editor plugin may be enabled'],
    flags: [['-l, --list', 'plugins available locally'], ['--show', 'state of enabled plugins'], ['-S, --search', 'search GitHub'], ['-e, --enable', 'enable a plugin']],
    demo: [
      '# plugins available locally',
      '$ odev plugin -l',
      '# search GitHub for a plugin',
      '$ odev plugin -S export',
      '# enable (dependencies come along)',
      '$ odev plugin -e odoo-odev/odev-plugin-editor-vscode',
      '$ odev plugin -e odoo-odev/odev-plugin-project',
      '$ odev plugin -e odoo-odev/odev-plugin-export',
      '$ odev plugin -e odoo-odev/odev-plugin-ai-scaffold',
      '$ odev plugin -e odoo-odev/odev-plugin-ai-translation',
      '$ odev plugin -e odoo-odev/odev-plugin-ai-upgrade',
      '# state of enabled plugins',
      '$ odev plugin --show'
    ].join('\n'),
    checks: ['Expected: new commands appear in `odev --help`', 'If it fails: missing or shadowed? Re-enable; resolve duplicate names', 'Tip: review plugin code before enabling it']
  }));

  /* =============== Sources and environments =============== */
  var P2 = 'Sources and environments';
  S.push(cmd({
    step: 7, phase: P2, name: 'fetch',
    lead: 'Fetches changes in the Odoo worktrees that Odev manages.',
    what: ['Fetches all managed Odoo worktrees', '`-w` limits it to one worktree'],
    flags: [['-w, --worktree', 'one worktree, e.g. 19.0']],
    demo: '# fetch every managed worktree\n$ odev fetch\n# only the 19.0 worktree\n$ odev fetch -w 19.0',
    checks: ['Expected: changes fetched for the worktrees', 'Tip: run before a version demo or before creating a worktree']
  }));
  S.push(cmd({
    step: 8, phase: P2, name: 'pull',
    lead: 'Pulls changes in the Odoo worktrees that Odev manages.',
    what: ['Updates the managed worktrees to the latest commits', 'Fast when they are already up to date'],
    flagsTitle: 'Arguments',
    flags: [['(none)', 'pulls every managed worktree']],
    demo: '# pull every managed worktree\n$ odev pull',
    checks: ['Expected: worktrees up to date']
  }));
  S.push(cmd({
    step: 9, phase: P2, name: 'worktree', alias: 'wt',
    lead: 'Lists, creates, removes, prunes and checks out Odoo worktrees, one per version.',
    what: ['One git worktree per Odoo version for the Odoo repositories', 'Several versions side by side without re-cloning', 'Databases use the worktree of their version'],
    flags: [['-l, --list', 'list worktrees'], ['-C, --create', 'create a worktree'], ['-r, --remove', 'remove a worktree'], ['-p, --prune', 'prune worktrees'], ['-c, --checkout', 'check out a worktree']],
    demo: '# list worktrees\n$ odev worktree -l\n# create the 19.0 worktree (used from step 11)\n$ odev worktree -C 19.0\n# create a second version, list, then remove it\n$ odev worktree -C 18.0\n$ odev worktree -l\n$ odev worktree -r 18.0',
    checks: ['Expected: new 18.0 worktree for the Odoo repositories', 'If it fails: run `odev fetch` first; check the network']
  }));
  S.push(cmd({
    step: 10, phase: P2, name: 'venv', alias: 'virtualenv',
    lead: 'Lists, creates or removes the Python virtualenvs Odev uses.',
    what: ['One venv per Odoo version; created on demand too', 'Lists venvs and their properties'],
    flags: [['-l', 'list virtualenvs'], ['-C, --create', 'create a virtualenv'], ['-V, --version', 'Python version']],
    demo: '# list virtualenvs and their properties\n$ odev venv -l\n# the 19.0 venv is created by odev create if missing',
    checks: ['Expected: virtual envs and their properties', 'If it fails: missing headers? Odev prints the install command; then recreate', 'Tip: creation is slow; list during demos']
  }));

  /* =============== First database =============== */
  var P3 = 'First database';
  S.push(cmd({
    step: 11, phase: P3, name: 'create', alias: 'cr',
    lead: 'Creates a new local Odoo database on the worktree and virtualenv of the chosen version.',
    what: ['Builds the database with `odoo-bin` from the Odoo worktree for that version', 'Uses the virtualenv for that version; the first run sets both up, so it is slow', '`--bare` creates only the empty PostgreSQL database'],
    flags: [['-V, --version', 'Odoo version, e.g. 19.0'], ['-T, --create-template', 'template database'], ['--no-filestore', 'skip the filestore'], ['--bare', 'empty PostgreSQL database only']],
    demo: '# main demo database on 19.0\n$ odev create odev_demo -V 19.0\n# empty PostgreSQL database only (dropped in step 40)\n$ odev create odev_demo_bare -V 19.0 --bare',
    checks: ['Expected: database created from the 19.0 worktree and venv',
      'If it fails: is PostgreSQL running and reachable by your user? Is the version\'s venv ready?',
      'Tip: pre-create demo databases; the first create is slow',
      'Tip: error while creating an Odoo 20.0 database? Install pgvector with `sudo apt install postgresql-17-pgvector`']
  }));
  S.push(cmd({
    step: 12, phase: P3, name: 'list', alias: 'ls',
    lead: 'Lists local databases with repository, venv, worktree, size and last use.',
    what: ['One line per local Odoo database', 'Shows the PID of running databases'],
    flags: [['-e <regex>', 'filter by expression'], ['-a', 'include all databases']],
    demo: '# all local Odoo databases\n$ odev list\n# filter by expression\n$ odev list -e \'^odev_demo\'\n# include all databases\n$ odev list -a',
    checks: ['Expected: `odev_demo` with version, size and last used', 'Tip: run before and after create']
  }));
  S.push(cmd({
    step: 13, phase: P3, name: 'info', alias: 'i',
    lead: 'Shows hosting, database, git revision and process details for one database.',
    what: ['Tables for hosting, database, git revisions and local process', 'Shows which worktree and venv the database uses', 'Useful to compare two versions side by side'],
    flagsTitle: 'Arguments',
    flags: [['<database>', 'database to inspect']],
    demo: [
      '# hosting, database, git revisions, process',
      '$ odev info odev_demo',
      '# run custom addons',
      '$ odev run odev_20.0_database /home/odoo/odoo/repositories/odoo-india/payment_gateway -i sale_management --dev=all --http-port=8079',
      '# ai check',
      '$ cd ~/odoo/repositories/odoo/payment_gateway',
      '$ odev run odev_20.0_database . -u odoo_payment_easebuzz --dev=all --http-port=8079'
    ].join('\n'),
    checks: ['Expected: different worktree and venv per database', 'If it fails: database not found? List all with `odev list -a`']
  }));
  S.push(cmd({
    step: 14, phase: P3, name: 'run',
    lead: 'Runs odoo-bin on a database in the right virtualenv and worktree.',
    what: ['Picks the venv and worktree linked to the database', 'Passes every extra argument to `odoo-bin` unchanged',
      '`--ai` (ai plugin): the agent reads the boot traceback, fixes the module and restarts until Odoo boots'],
    flagsTitle: 'Flags and pass-through arguments',
    flags: [
      ['-i <modules>', 'install modules (odoo-bin)'],
      ['-u <modules>', 'update modules (odoo-bin)'],
      ['--dev=xml', 'reload XML views on the fly (odoo-bin)'],
      ['--stop-after-init', 'exit after loading (odoo-bin)'],
      ['--log-level=debug', 'more logging (odoo-bin)'],
      ['--community', 'run without enterprise addons'],
      ['--ai', 'AI help on failures (ai plugin)']
    ],
    demo: [
      '# install sale (pathfinder needs it), then exit',
      '$ odev run odev_demo -i sale --stop-after-init',
      '# update sale with debug logging, then exit',
      '$ odev run odev_demo -u sale --log-level=debug --stop-after-init',
      '# optional, rehearse first: AI fixes boot errors',
      '$ odev run odev_demo --ai',
      '# terminal 2: dev mode, XML views reload live;',
      '# leave it running for step 16',
      '$ odev run odev_demo --dev=xml',
      '# open http://localhost:8069'
    ].join('\n'),
    checks: ['Expected: odoo-bin starts on port 8069; open http://localhost:8069',
      'If it fails: port busy? Stop the other database with `odev kill another_db`',
      'Tip: read the terminal logs when the page does not load',
      'AI: review `git diff` before keeping any fix from `--ai`']
  }));
  S.push(cmd({
    step: 15, phase: P3, name: 'shell',
    lead: 'Opens the odoo-bin shell on a database, with env ready to use.',
    what: ['Interactive Python shell inside the database', 'Standard Odoo ORM calls work as in `odoo-bin shell`', 'The VS Code launch config uses `odev shell <db> --no-http`'],
    flagsTitle: 'Arguments',
    flags: [['<database>', 'database to open'], ['--no-http', 'shell without the HTTP server']],
    demo: '# terminal 1, while step 14 keeps running\n$ odev shell odev_demo\n# shell without the HTTP server\n$ odev shell odev_demo --no-http\n>>> env[\'sale.order\'].search_count([])\n>>> exit()',
    checks: ['Expected: Python shell with `env` available', 'If it fails: is the database running elsewhere? Start again from `odev run`', 'Tip: keep queries read-only on shared demo data']
  }));
  S.push(cmd({
    step: 16, phase: P3, name: 'kill',
    lead: 'Stops a running local database.',
    what: ['Stops the `odoo-bin` process of that database', '`-H` sends SIGKILL to a stuck process', '`odev list` shows the PID of running databases'],
    flags: [['<database>', 'database to stop'], ['-H', 'hard kill (SIGKILL)']],
    demo: '# stop the server started in step 14\n$ odev kill odev_demo\n# stuck process only: odev kill odev_demo -H',
    checks: ['Expected: the database process stops', 'If it fails: use `-H` for a stuck process', 'Tip: use it when port 8069 is busy']
  }));

  /* =============== Develop and test =============== */
  var P4 = 'Develop and test';
  S.push(cmd({
    step: 17, phase: P4, name: 'clone',
    lead: 'Clones a repository under the Odev path, or the repository linked to a database.',
    what: ['Clones `<org>/<repo>` from GitHub over SSH', 'With a database name: clones the repository linked to it', 'Repositories land under the Odev repositories path'],
    flags: [['<org>/<repo>', 'repository to clone'], ['<database>', 'clone the repo linked to it'], ['-b, --branch', 'branch to check out']],
    demo: '# clone your addons repo on its 19.0 branch\n$ odev clone $REPO --branch 19.0\n# odev clone odev_demo clones the repo linked\n# to a database (linked in step 18)',
    checks: ['Expected: repository cloned under the odev path', 'If it fails: check your SSH key and access to the GitHub organization']
  }));
  S.push(cmd({
    step: 18, phase: P4, name: 'database', alias: 'db',
    lead: 'Shows a database\'s parameters and edits its repository, venv, worktree and whitelist links.',
    what: ['Without flags: prints the database parameters', 'Links a database to an addons repository', 'Whitelisted databases are protected from pruning'],
    flags: [['--set-repo <org>/<repo>', 'link a repository'], ['--whitelist', 'protect from odev delete pruning']],
    demo: '# link the database to your repo\n$ odev database odev_demo --set-repo $REPO\n# protect it from pruning\n$ odev database odev_demo --whitelist\n# show its parameters and links\n$ odev database odev_demo\n# install your module (translate and deploy use it)\n$ odev run odev_demo -i $MODULE --stop-after-init',
    checks: ['Expected: database linked to the repository', 'Tip: `code`, `pre-commit` and `clone <db>` use the linked repository']
  }));
  S.push(cmd({
    step: 19, phase: P4, name: 'code', plugin: 'editor-vscode',
    lead: 'Writes .vscode workspace and launch files for a database and opens VS Code.',
    what: ['Renders Jinja templates into `.vscode` files, then runs `code` on the workspace', 'Launch configs: run, test and shell under debugpy, plus no-Odev variants', 'Needs editor-base plus exactly one editor plugin'],
    flagsTitle: 'Arguments',
    flags: [['<database>', 'database linked to a repo'], ['<org>/<repo>', 'also links that repository'], ['-V <version>', 'browse a bare Odoo version']],
    demo: '# workspace for the database and its linked repo\n$ odev code odev_demo\n# browse a bare Odoo 19.0 checkout\n$ odev code -V 19.0',
    checks: ['Expected: VS Code opens with `.vscode` files; F5 on Run hits breakpoints', 'If it fails: `code: command not found`? Install the VS Code shell command', 'Tip: set `odoo.modules` in the workspace file before launching']
  }));
  S.push(cmd({
    step: 20, phase: P4, name: 'test', alias: 'tests',
    lead: 'Runs Odoo tests on a fresh database created on the fly.',
    what: ['Creates a throwaway test database, installs the modules and runs the tests', 'Tag syntax is Odoo\'s: `/module`, `:Class.method`',
      '`--ai` (ai plugin): the agent analyzes failures, fixes the code and reruns until the tests pass'],
    flags: [['-i, --init', 'modules to install'], ['-t, --tags', 'test tags to run'], ['--no-auto-tags', 'do not add tags automatically'], ['--ai', 'AI help on failures (ai plugin)']],
    demo: [
      '# sale tests on a fresh test database',
      '$ odev test odev_demo -i sale -t /sale',
      '# your module\'s tests',
      '$ odev test odev_demo -i $MODULE -t /$MODULE',
      '# optional, rehearse first: AI fixes failures',
      '$ odev test odev_demo -i sale -t /sale --ai',
      '$ odev test odev_20.0_database --tags /base_setup:TestResConfig.test_create_user_default_user_groups --ai'
    ].join('\n'),
    checks: ['Expected: tests run on a fresh database', 'If it fails: check the module name and the tag syntax', 'Tip: a full suite takes long: always pass `-t`', 'AI: review `git diff` before keeping any fix from `--ai`']
  }));
  S.push(cmd({
    step: 21, phase: P4, name: 'pre-commit', plugin: 'project',
    lead: 'Installs or updates pre-commit hooks for the repository linked to a database.',
    what: ['Clones a tooling repository with copier config and hooks', 'Installs the hooks into the linked repository', 'The AI plugin adds `--ai` and `--run`'],
    flags: [['<database | repository>', 'target to set up'], ['-V', 'Odoo version'], ['--ai, --run', 'AI options (ai plugin)']],
    demo: '# install hooks in the repo linked to odev_demo\n$ odev pre-commit odev_demo',
    checks: ['Expected: hooks installed from the tooling repo', 'If it fails: needs the linked repository and access to the tooling repo']
  }));
  S.push(cmd({
    step: 22, phase: P4, name: 'assets',
    lead: 'Deletes a database\'s asset files so Odoo regenerates them on the next run.',
    what: ['Removes the generated asset bundles', 'Odoo rebuilds them on the next `odev run`'],
    flagsTitle: 'Arguments',
    flags: [['<database>', 'database to clean']],
    demo: '# delete asset bundles; rebuilt on next run\n$ odev assets odev_demo',
    checks: ['Expected: assets regenerated on the next run', 'Tip: use when the UI looks stale or styles are broken']
  }));
  S.push(cmd({
    step: 23, phase: P4, name: 'pathfinder', alias: 'pf',
    lead: 'Finds the shortest relation path between two models in a database (BFS).',
    what: ['Walks Many2one, One2many and Many2many fields', 'Answers: how do I get from model A to model B?'],
    flagsTitle: 'Arguments (positional)',
    flags: [['<database>', 'database to read'], ['<origin model>', 'start model, e.g. sale.order'], ['<destination model>', 'target model']],
    demo: '# who is the customer of an order?\n$ odev pathfinder odev_demo sale.order res.partner\n# from an order line to the invoice\n$ odev pathfinder odev_demo sale.order.line account.move\n# same command, short alias\n$ odev pf odev_demo sale.order res.country',
    checks: ['Expected: `sale.order` to `res.partner` in 1 step: `partner_id`, Many2one', 'Tip: try `sale.order` to `res.country`']
  }));
  S.push(cmd({
    step: 24, phase: P4, name: 'cloc',
    lead: 'Counts the custom lines of code in the modules installed on a database.',
    what: ['Counts lines in custom installed modules', '`--csv` prints the result as CSV'],
    flags: [['<database>', 'database to analyse'], ['--csv', 'CSV output']],
    demo: '# custom lines of code per module\n$ odev cloc odev_demo\n# same, as CSV\n$ odev cloc odev_demo --csv',
    checks: ['Expected: a table of custom lines per module', 'Tip: most useful on a database with custom modules']
  }));
  S.push(cmd({
    step: 25, phase: P4, name: 'history',
    lead: 'Shows past runs of Odev commands, or clears the history.',
    what: ['Finds the flags you used last time', '`-C` clears the stored history'],
    flags: [['-c <command>', 'history of one command'], ['-C', 'clear the history']],
    demo: '# past runs of odev run, with their flags\n$ odev history -c run\n# past runs of odev test\n$ odev history -c test\n# odev history -C clears all history',
    checks: ['Tip: handy to recall the last test or run arguments']
  }));

  /* =============== Safe copies of data =============== */
  var P5 = 'Safe copies of data';
  S.push(cmd({
    step: 26, phase: P5, name: 'dump',
    lead: 'Backs up a local database to the dumps folder, with or without its filestore.',
    what: ['Writes the dump to the path set in `paths.dumps`', '`-F` includes the filestore', 'Prints the dump file path when done'],
    flags: [['<database>', 'database to back up'], ['-F, --filestore', 'include the filestore']],
    demo: '# database only, no filestore\n$ odev dump odev_demo\n# with the filestore: use this dump in step 27\n$ odev dump odev_demo -F\n# copy the last printed path, then:\n$ export DUMP=\'<paste the printed path>\'',
    checks: ['Expected: dump path printed', 'If it fails: does the database exist? Check with `odev list`', 'Tip: dump before any risky change; keep dumps outside the AI sandbox']
  }));
  S.push(cmd({
    step: 27, phase: P5, name: 'restore',
    lead: 'Restores a dump into a target database and neutralizes it by default.',
    what: ['Replaces the data in the target database', 'Neutralizes the result unless told otherwise', 'Asks before overwriting an existing database'],
    flags: [['<database> <dump file>', 'target and dump to restore'], ['--no-neutralize', 'keep data un-neutralized (risky)']],
    demo: '# restore as a copy; neutralized by default\n$ odev restore odev_demo_copy "$DUMP"\n# --no-neutralize keeps production settings:\n# never on customer data',
    checks: ['Expected: `odev_demo_copy` created, then neutralized', 'If it fails: check the dump path printed by `odev dump`', 'Tip: answer the overwrite prompt carefully', 'Tip: avoid `--no-neutralize` on customer data']
  }));
  S.push(cmd({
    step: 28, phase: P5, name: 'neutralize', alias: 'clean, cl',
    lead: 'Makes a database copy safe to run locally.',
    what: ['Disables crons and mail servers', 'Clears website domains', 'Sets the admin login to `admin:admin` and prints the credentials',
      'Outgoing mail servers have been disabled and a new one has been added to \'localhost:1025\'.'],
    flagsTitle: 'Arguments',
    flags: [['<database>', 'database to neutralize']],
    demo: '# crons and mail off, admin:admin\n$ odev neutralize odev_demo_copy',
    right: [code('Catch local mail with Mailpit', 'bash', '$ docker run -d --name mailpit -p 1025:1025 -p 8025:8025 axllent/mailpit')],
    checks: ['Expected: prints admin:admin and mail server info', 'If it fails: local databases only', 'Tip: `odev restore` already neutralizes by default']
  }));
  S.push(cmd({
    step: 29, phase: P5, name: 'standardize', alias: 'std, standard',
    lead: 'Removes customizations from a database copy.',
    what: ['Removes customizations from the database', '`--no-studio` also removes Studio customizations'],
    flags: [['<database>', 'database to standardize'], ['--no-studio', 'also remove Studio data']],
    demo: '# copies only: remove customizations\n$ odev standardize odev_demo_copy\n# also remove Studio customizations\n$ odev standardize odev_demo_copy --no-studio',
    checks: ['Expected: customizations and Studio data removed', 'If it fails: run it only on a copy', 'Tip: dump first if you may need the customizations']
  }));
  S.push(cmd({
    step: 30, phase: P5, name: 'rename', alias: 'mv',
    lead: 'Renames a local database and moves its filestore with it.',
    what: ['Renames the PostgreSQL database', 'Moves the filestore to the new name', 'Stops if the database is running'],
    flagsTitle: 'Arguments',
    flags: [['<old> <new>', 'current and new name'], ['-f', 'proceed when the database is running']],
    demo: '# rename the copy and move its filestore\n$ odev rename odev_demo_copy odev_demo_copy2\n$ odev list -e \'^odev_demo\'',
    checks: ['Expected: renamed, filestore moved', 'If it fails: stop the database first or pass `-f`']
  }));
  S.push(cmd({
    step: 31, phase: P5, name: 'quickstart', alias: 'qs',
    lead: 'Creates a database, or copies one and clones its repository, in one command.',
    what: ['With `-V`: creates a new local database', 'With a source database: dump, restore, neutralize and clone the repository', 'The ai-scaffold plugin also provides quickstart'],
    flags: [['-V <version>', 'create a new database on that version'], ['-n <name>', 'name of the new database']],
    left: [note('warn', 'If `odoo-ps/odev-plugin-hosted` is enabled, there is an ongoing issue when using quickstart.')],
    demo: '# new database in one command\n$ odev quickstart odev_demo_qs -V 19.0\n# copy of odev_demo: dump, restore, neutralize,\n# clone its repo\n$ odev qs odev_demo -n odev_demo_qs2\n$ odev list -e \'^odev_demo\'',
    checks: ['Expected: a working local database, neutralized when copied', 'Tip: use `-V` for a safe local demo']
  }));

  /* =============== Ship and migrate =============== */
  var P6 = 'Ship and migrate';
  S.push(cmd({
    step: 32, phase: P6, name: 'deploy',
    lead: 'Imports a local module into a running database through base_import_module.',
    what: ['Uploads a local module folder to the database', 'Uses Odoo\'s `base_import_module`'],
    flagsTitle: 'Arguments',
    flags: [['<database>', 'running target database'], ['<module path>', 'local module folder']],
    demo: '# terminal 2: start the database again\n$ odev run odev_demo\n# terminal 1: import your module into it\n$ odev deploy odev_demo ~/odoo/repositories/$REPO/$MODULE',
    checks: ['If it fails: needs a running database with `base_import_module`']
  }));
  S.push(cmd({
    step: 33, phase: P6, name: 'export', alias: 'search, read, records', plugin: 'export',
    lead: 'Turns Studio customizations into module source code, or exports records to files.',
    what: ['Exports `studio_customization` and `export_module` by default', 'Writes manifest, models, views, security and data, plus migration scripts when needed', 'Rule-based (`export.yaml`), not AI', 'The database must be running'],
    flags: [['--path', 'target folder (emptied after a prompt)'], ['-V', 'Odoo version'], ['-t', 'format: xml (default), json, csv, py'], ['-m', 'model, for record export'], ['--modules', 'extra modules to export'], ['-c', 'custom export.yaml']],
    demo: '# Studio customizations to module code\n$ mkdir -p ~/odev_demo_export\n$ odev export odev_demo --path ~/odev_demo_export -V 19.0\n$ git -C ~/odev_demo_export status\n# records of one model, as CSV\n$ odev export odev_demo -m res.partner -t csv',
    checks: ['Expected: one folder per exported module', 'If it fails: existing `--path` content is removed: use an empty folder', 'Tip: install the result on a fresh database, then test it']
  }));
  S.push(cmd({
    step: 34, phase: P6, name: 'upgrade-code',
    lead: 'Applies Odoo\'s upgrade_code scripts to source code; deterministic, not AI.',
    what: ['Runs Odoo\'s scripted code rewrites (Odoo 18+)', 'Narrow the run with `--script` or `--glob`', 'Different from `odev upgrade` (AI) and Odoo\'s database upgrade service'],
    flags: [['--from / --to', 'source and target versions'], ['--dry-run', 'preview, write nothing'], ['-V, --venv, -w', 'version, venv, worktree'], ['--script', 'limit to one script'], ['--glob', 'limit the files']],
    demo: '# preview scripted 18.0 to 19.0 rewrites\n$ odev upgrade-code odev_demo --from 18.0 --to 19.0 --dry-run',
    checks: ['Expected: preview of source rewrites, nothing written', 'If it fails: needs Odoo 18+', 'Tip: always start with `--dry-run`']
  }));

  /* =============== AI helpers =============== */
  var P7 = 'AI helpers';
  S.push(cmd({
    step: 35, phase: P7, name: 'ai', plugin: 'ai',
    lead: 'Launches an external AI coding CLI in a sandbox, with Odoo context.',
    what: ['Drives `claude`, `agy`, `copilot` or `opencode-cli`; the provider\'s model does the work',
      'Sandbox: bubblewrap on Linux, sandbox-exec on macOS, with a limited set of tools',
      'Throwaway PostgreSQL cluster per session; no access to your local databases',
      'Loads the team\'s PS-Tech / Odoo skills on demand'],
    flagsTitle: 'Options shared by AI commands',
    flags: [['--cli', 'which AI CLI (choose from \'claude\', \'agy\', \'copilot\', \'opencode-cli\')'], ['--model', 'model to use'], ['-H, --headless', 'no interactive session'], ['--resume', 'resume a session'], ['-d, --dirs', 'extra directories'], ['-y, --yolo', 'auto-accept (avoid)']],
    demo: '# default AI CLI for every AI command\n$ odev config ai.favorite_cli claude\n# one question, then exit the agent\n$ odev ai --cli claude "explain the models in sale"\n# agent session with odev_demo context\n$ odev ai odev_demo',
    checks: ['Expected: sandboxed CLI answers using Odoo context', 'If it fails: is the CLI installed and logged in? Is `bwrap` installed?',
      'Rule: always start the agent with `odev ai`, never `claude` directly', 'Tip: no customer data or secrets in prompts']
  }));
  S.push(options({
    step: 35, phase: P7, name: 'ai', plugin: 'ai',
    rows: [
      ['[database]', 'Starts the agent with that database\'s Odoo context', '$ odev ai odev_demo'],
      ['"prompt"', 'Asks one question, then exits the agent', '$ odev ai "explain the models in sale"'],
      ['--cli', 'AI CLI to drive: claude, agy, copilot or opencode-cli', '$ odev ai --cli copilot'],
      ['--model', 'Model the chosen CLI uses', '$ odev ai --cli claude --model $MODEL'],
      ['-H, --headless', 'Runs with no interactive session', '$ odev ai -H "list the fields of sale.order"'],
      ['--resume', 'Resumes an earlier session instead of starting a new one', '$ odev ai --resume'],
      ['-d, --dirs', 'Adds folders to the sandbox, comma-separated, read-write', '$ odev ai odev_demo -d ~/Downloads,~/other/project'],
      ['-y, --yolo', 'Auto-accepts every action. Avoid: you lose the review step', '$ odev ai odev_demo -y'],
      ['ai.favorite_cli', 'Config: default CLI for every AI command, so --cli can be dropped', '$ odev config ai.favorite_cli claude']
    ],
    foot: 'Replace `$MODEL` and `$REPO` with your own values. Always start the agent with `odev ai`, never with `claude` directly.'
  }));
  S.push(page({
    section: P7, nav: 'odev ai sandbox', navMono: true,
    kicker: 'Step 35/40 · AI helpers', title: 'odev ai', titleMono: true,
    tags: [{ kind: 'plugin', text: 'plugin: ai' }],
    lead: 'What the sandbox can reach by default, and how to add a folder.',
    cols: [
      [
        kv('Read-write', [
          ['~/odoo/community', 'the current project'],
          ['~/odoo/repositories/odoo/{odoo,enterprise,design-themes}', ''],
          ['~/odoo/repositories/odoo-ps/ps-ai-skills', ''],
          ['~/odev/worktrees, ~/odev/virtualenvs', ''],
          ['~/.local/share/Odoo', 'the Odoo filestore, plus the PostgreSQL socket'],
          ['~/.claude, ~/.claude.json, ~/.config/claude, ~/.config/rtk, ~/.cache, ~/.nvm, ~/.gitconfig, ~/.agents, ~/.antigravity', 'tool config and cache'],
          ['/tmp', 'a private temporary folder for this session']
        ])
      ],
      [
        kv('Read-only', [
          ['/usr', 'system programs and libraries'],
          ['~/.local/bin, ~/.local/share/claude', ''],
          ['~/odoo-odev/odev*', 'and the odev plugin repos'],
          ['~/.config/odev/{venv,plugins}, ~/odev/browsers', '']
        ]),
        code('Add a folder: pass -d / --dirs at launch', 'bash',
          '$ odev ai odev_demo -d ~/Downloads,~/some/other/project',
          'Comma-separated, mounted read-write, for that launch only.')
      ]
    ]
  }));

  S.push(cmd({
    step: 36, phase: P7, name: 'analyze', plugin: 'ai-scaffold',
    lead: 'Reads an Odoo task and writes an analysis with the AI CLI, without code.',
    what: ['Reads the task over RPC from `ai_scaffold.task_url`', 'Needs an odoo.com API key: My profile › Preferences › Account security', 'Prints an analysis; writes no files; needs the ai and project plugins'],
    flags: [['<task id>', 'task to analyse'], ['-V', 'Odoo version'], ['--hosting', 'sh, saas or op']],
    demo: '# where tasks are read from\n$ odev config ai_scaffold.task_url https://www.odoo.com\n# analysis of the task, no files written\n$ odev analyze $TASK -V 19.0\n# same, for an Odoo.sh project\n$ odev analyze $TASK -V 19.0 --hosting sh',
    checks: ['Expected: analysis printed, no files', 'If it fails: task not readable? Check `task_url`, access and the API key', 'Tip: the API key is a secret: never in a prompt, commit or message']
  }));
  S.push(options({
    step: 36, phase: P7, name: 'analyze', plugin: 'ai-scaffold',
    rows: [
      ['<task id>', 'Odoo task to analyse, read over RPC', '$ odev analyze $TASK -V 19.0'],
      ['-V', 'Odoo version the analysis targets', '$ odev analyze $TASK -V 18.0'],
      ['--hosting', 'Hosting type: sh (Odoo.sh), saas or op (on-premise)', '$ odev analyze $TASK -V 19.0 --hosting saas'],
      ['--cli, --model', 'Shared AI options: CLI and model for this run', '$ odev analyze $TASK -V 19.0 --cli copilot'],
      ['ai_scaffold.task_url', 'Config: Odoo instance the task is read from', '$ odev config ai_scaffold.task_url https://www.odoo.com']
    ],
    foot: 'Needs the ai and project plugins and an odoo.com API key (My profile › Preferences › Account security). Prints an analysis; writes no files.'
  }));

  S.push(cmd({
    step: 37, phase: P7, name: 'scaffold', plugin: 'ai-scaffold',
    lead: 'Generates a module from an Odoo task with the AI CLI and checks that it installs.',
    what: ['Uses the task as the spec, not free-form text', 'Generates the addon, checks it installs, then makes a local git commit; never pushes', '`--format xml` targets importable data-only modules'],
    flags: [['<task id>', 'task to implement'], ['-V', 'Odoo version'], ['--tests', 'generate tests'], ['--demo', 'generate demo data'], ['--comment', 'extra instructions']],
    demo: '# module from the task, with tests; local commit\n$ odev scaffold $TASK -V 19.0 --tests\n# add --demo for demo data,\n# --comment "..." for extra instructions\n$ git -C ~/odoo/repositories/$REPO log --oneline -3',
    checks: ['Expected: module generated, installable and committed locally', 'If it fails: start with a small task; check the odoo.com API key', 'Tip: review `git diff` and `git log`, run `odev test` before trusting it']
  }));
  S.push(options({
    step: 37, phase: P7, name: 'scaffold', plugin: 'ai-scaffold',
    rows: [
      ['<task id>', 'Odoo task used as the module spec', '$ odev scaffold $TASK -V 19.0'],
      ['-V', 'Odoo version the module targets', '$ odev scaffold $TASK -V 18.0'],
      ['--tests', 'Also generates tests for the module', '$ odev scaffold $TASK -V 19.0 --tests'],
      ['--demo', 'Also generates demo data', '$ odev scaffold $TASK -V 19.0 --demo'],
      ['--comment', 'Extra instructions for the AI, on top of the task', '$ odev scaffold $TASK -V 19.0 --comment "no new menus"'],
      ['--format xml', 'Targets an importable, data-only module', '$ odev scaffold $TASK -V 19.0 --format xml'],
      ['--cli, --model', 'Shared AI options: CLI and model for this run', '$ odev scaffold $TASK -V 19.0 --cli claude']
    ],
    foot: 'Generates the addon, checks it installs, then commits locally; never pushes. Review with `git -C ~/odoo/repositories/$REPO log --oneline -3`.'
  }));

  S.push(cmd({
    step: 38, phase: P7, name: 'translate', alias: 'trad', plugin: 'ai-translation',
    lead: 'Exports a module\'s .po file and lets the AI CLI translate it.',
    what: ['Exports the `.po` through `base.language.export`', 'The AI edits the file; you confirm the write', 'Handling of existing translations is unverified'],
    flags: [['-m, --module', 'module to translate'], ['-l, --lang', 'language, e.g. fr_FR'], ['--path', 'addons repository path']],
    demo: '# French .po for your module, written to the repo\n$ odev translate odev_demo -m $MODULE -l fr_FR --path ~/odoo/repositories/$REPO\n$ git -C ~/odoo/repositories/$REPO diff --stat',
    checks: ['Expected: `$MODULE/i18n/fr.po` written', 'If it fails: is the module installed in the database?', 'Tip: check the diff and test in the UI']
  }));

  S.push(cmd({
    step: 39, phase: P7, name: 'upgrade', plugin: 'ai-upgrade',
    lead: 'Upgrades addon source code to a newer Odoo version with the AI CLI, in atomic [UPG] commits.',
    what: ['The agent works in the sandbox and commits each change as `[UPG]`', 'Writes `UPGRADE.md` and `TASKS.md` for review', 'Needs a clean git tree on a non-protected branch'],
    flags: [['--path', 'addon repository'], ['--from / --to', 'source and target versions'], ['--task-id', 'related task'], ['-c, --comment', 'extra instructions'], ['--submodules', 'include submodules'], ['--no-ruff', 'skip ruff']],
    demo: '# work on a branch from 18.0\n$ git -C ~/odoo/repositories/$REPO switch -c odev-demo-upgrade origin/18.0\n# AI upgrade to 19.0, one [UPG] commit per change\n$ odev upgrade --path ~/odoo/repositories/$REPO --from 18.0 --to 19.0\n$ git -C ~/odoo/repositories/$REPO log --oneline -5',
    checks: ['Expected: a series of `[UPG]` commits to review', 'If it fails: refuses to run? Clean the tree and use a feature branch', 'Tip: run `odev upgrade-code --dry-run` first; review every commit']
  }));
  S.push(options({
    step: 39, phase: P7, name: 'upgrade', plugin: 'ai-upgrade',
    rows: [
      ['--path', 'Addon repository to upgrade', '$ odev upgrade --path ~/odoo/repositories/$REPO …'],
      ['--from / --to', 'Source and target Odoo versions', '$ odev upgrade … --from 18.0 --to 19.0'],
      ['--task-id', 'Related Odoo task', '$ odev upgrade … --task-id $TASK'],
      ['-c, --comment', 'Extra instructions for the agent', '$ odev upgrade … -c "keep field names"'],
      ['--submodules', 'Includes the repository\'s submodules', '$ odev upgrade … --submodules'],
      ['--no-ruff', 'Skips the ruff pass', '$ odev upgrade … --no-ruff'],
      ['--cli, --model', 'Shared AI options: CLI and model for this run', '$ odev upgrade … --cli claude']
    ],
    foot: '`…` = `--path ~/odoo/repositories/$REPO --from 18.0 --to 19.0`. Needs a clean git tree on a non-protected branch; run `odev upgrade-code --dry-run` first.'
  }));

  // Deck slide 45, moved here so the AI helpers section stays contiguous
  S.push({
    kind: 'skills', section: P7, nav: 'More skills: ps-ai-skills',
    kicker: 'AI helpers · Skills', title: 'More Skills from the ps-ai-skills Repo',
    lead: 'Available in `odoo-ps/ps-ai-skills`: load them into Claude Code by symlinking into `~/.claude/skills/`',
    cats: ['Analysis', 'Development', 'Upgrade', 'Testing'],
    skills: [
      ['odoo_task_analysis', 'Analysis', 'Analyses an Odoo task, grounding its estimate in standard source code. Used by `odev analyze`.'],
      ['odev-ai', 'Analysis', 'Turns a functional/technical analysis into presales.analysis records and spec lines via MCP.'],
      ['odoo_saas_development', 'Development', 'Rules for data-only (importable) modules: no Python, logic as XML records.'],
      ['odoo_commit_message_guidelines', 'Development', 'Writes and checks Odoo-style commits: `[TAG][ID] module: summary`, 50/72 limits, WHY-first body.'],
      ['odoo_upgrade_skill', 'Upgrade', 'Step-by-step module upgrade workflow: version bump, `odev upgrade-code`, atomic commits.'],
      ['odoo_upgrade_utils', 'Upgrade', 'Standard upgrade-util helpers: rename/remove fields and models, rename XMLIDs, patch views.'],
      ['custom_util', 'Upgrade', 'PS-specific migration helpers: rename custom/Studio fields and models, transfer fields.'],
      ['test_skill', 'Testing', 'Three rules for test failures: fix custom code, monkey-patch standard tests, or skip the test.']
    ],
    foot: 'Already active by default: `odev`, `odoo_coding_guidelines`'
  });

  /* =============== Clean up =============== */
  S.push(cmd({
    step: 40, phase: 'Clean up', name: 'delete', alias: 'remove, rm',
    lead: 'Drops a local database, or prunes every database that is not whitelisted.',
    what: ['With a name: drops that database after confirmation', 'Without a name: prunes non-whitelisted databases', 'Whitelist with `odev database <db> --whitelist`'],
    flags: [['<database>', 'database to drop'], ['-e <regex>', 'match databases by expression'], ['-k venv', 'see `odev delete --help`']],
    demo: '# stop odev_demo in terminal 2 first (Ctrl+C)\n$ odev delete odev_demo_copy2\n$ odev delete odev_demo_qs2\n$ odev delete odev_demo_qs\n$ odev delete odev_demo_bare\n$ odev delete odev_demo\n# never run a bare odev delete: it prunes\n# every database that is not whitelisted',
    checks: ['Expected: asks to confirm, then drops the database', 'If it fails: answer no if unsure', 'Tip: never run a bare `odev delete` in a demo']
  }));

  /* =============== Wrap-up =============== */
  S.push(center('Wrap-up', 'Quiz', 'Quiz', 'https://forms.gle/2dKWj6EDXGgrAAAaA'));
  S.push(center('Wrap-up', 'Q&A', 'Q&A', 'https://pad.odoo.com/odev-ampa'));
  S.push(center('Wrap-up', 'Thank you', 'Thank you!', '', true));
})();
