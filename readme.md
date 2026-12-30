# [![unified][github-unified-logo]][unifiedjs]

[![Build][badge-build-image]][badge-build-url]
[![Coverage][badge-coverage-image]][badge-coverage-url]
[![Downloads][badge-downloads-image]][badge-downloads-url]
[![Size][badge-size-image]][badge-size-url]

**unified** lets you inspect and transform content with plugins.

## Contents

* [What is this?](#what-is-this)
* [When should I use this?](#when-should-i-use-this)
* [Install](#install)
* [Use](#use)
* [Overview](#overview)
* [API](#api)
  * [`processor()`](#processor)
  * [`processor.compiler`](#processorcompiler)
  * [`processor.data([key[, value]])`](#processordatakey-value)
  * [`processor.freeze()`](#processorfreeze)
  * [`processor.parse(file)`](#processorparsefile)
  * [`processor.parser`](#processorparser)
  * [`processor.process(file[, done])`](#processorprocessfile-done)
  * [`processor.processSync(file)`](#processorprocesssyncfile)
  * [`processor.run(tree[, file][, done])`](#processorruntree-file-done)
  * [`processor.runSync(tree[, file])`](#processorrunsynctree-file)
  * [`processor.stringify(tree[, file])`](#processorstringifytree-file)
  * [`processor.use(plugin[, options])`](#processoruseplugin-options)
  * [`CompileResultMap`](#compileresultmap)
  * [`CompileResults`](#compileresults)
  * [`Compiler`](#compiler)
  * [`Data`](#data)
  * [`Parser`](#parser)
  * [`Pluggable`](#pluggable)
  * [`PluggableList`](#pluggablelist)
  * [`Plugin`](#plugin)
  * [`PluginTuple`](#plugintuple)
  * [`Preset`](#preset)
  * [`ProcessCallback`](#processcallback)
  * [`Processor`](#processor-1)
  * [`RunCallback`](#runcallback)
  * [`Settings`](#settings)
  * [`TransformCallback`](#transformcallback)
  * [`Transformer`](#transformer)
* [Compatibility](#compatibility)
* [Contribute](#contribute)
* [Sponsor](#sponsor)
* [Acknowledgments](#acknowledgments)
* [License](#license)

## What is this?

unified is two things:

* **unified** is a collective of 500+ free and open source packages that work
  with content as structured data (ASTs)
* `unified` (this project) is the core package,
  used in 2.1m+ projects on GH,
  to process content with plugins

Several ecosystems are built on unified around different kinds of content.
Notably, [remark][github-remark] (markdown),
[rehype][github-rehype] (HTML),
and [retext][github-retext] (natural language).
These ecosystems can be connected together.

* for more about us, see [`unifiedjs.com`][unifiedjs]
* for questions, see [support][health-support]
* to help,
  see [contribute][section-contribute] and [sponsor][section-sponsor] below

## When should I use this?

In some cases, you are already using unified.
For example, it’s used in MDX, Gatsby, Docusaurus, etc.
In those cases,
you don’t need to add `unified` yourself but you can include plugins into those
projects.

But the real fun (for some) is to get your hands dirty and work with syntax
trees and build with it yourself.
You can create those projects,
or things like Prettier,
or your own site generator.
You can connect utilities together and make your own plugins that check for
problems and transform from one thing to another.

When you are dealing with one type of content (such as markdown),
you can use the main package of that ecosystem instead (so `remark`).
When you are dealing with different kinds of content (such as markdown and
HTML),
it’s recommended to use `unified` itself,
and pick and choose the plugins you need.

## Install

This package is [ESM only][github-gist-esm].
In Node.js (version 16+), install with [npm][npmjs-install]:

```sh
npm install unified
```

In browsers with [`esm.sh`][esmsh]:

```html
<script type="module">
  import {unified} from 'https://esm.sh/unified@11?bundle'
</script>
```

## Use

```js
import rehypeDocument from 'rehype-document'
import rehypeFormat from 'rehype-format'
import rehypeStringify from 'rehype-stringify'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import {unified} from 'unified'
import {reporter} from 'vfile-reporter'

const file = await unified()
  .use(remarkParse)
  .use(remarkRehype)
  .use(rehypeDocument, {title: '👋🌍'})
  .use(rehypeFormat)
  .use(rehypeStringify)
  .process('# Hello world!')

console.error(reporter(file))
console.log(String(file))
```

Yields:

```text
no issues found
```

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>👋🌍</title>
    <meta name="viewport" content="width=device-width, initial-scale=1">
  </head>
  <body>
    <h1>Hello world!</h1>
  </body>
</html>
```

<!-- Old name: -->

<a name="description"></a>

## Overview

`unified` is an interface for processing content with syntax trees.
Syntax trees are a representation of content understandable to programs.
Those programs, called *[plugins][api-plugin]*,
take these trees and inspect and modify them.
To get to the syntax tree from text, there is a *[parser][api-parser]*.
To get from that back to text, there is a *[compiler][api-compiler]*.
This is the *[process][api-processor-process]* of a *processor*.

```text
| ........................ process ........................... |
| .......... parse ... | ... run ... | ... stringify ..........|

          +--------+                     +----------+
Input ->- | Parser | ->- Syntax Tree ->- | Compiler | ->- Output
          +--------+          |          +----------+
                              X
                              |
                       +--------------+
                       | Transformers |
                       +--------------+
```

###### Processors

Processors process content.
On its own, `unified` (the root processor) doesn’t work.
It needs to be configured with plugins to work.
For example:

```js
const processor = unified()
  .use(remarkParse)
  .use(remarkRehype)
  .use(rehypeDocument, {title: '👋🌍'})
  .use(rehypeFormat)
  .use(rehypeStringify)
```

That processor can do different things.
It can:

* …parse markdown (`parse`)
* …turn parsed markdown into HTML and format the HTML (`run`)
* …compile HTML (`stringify`)
* …do all of the above (`process`)

Every processor implements another processor.
To create a processor, call another processor.
The new processor is configured to work the same as its ancestor.
But when the descendant processor is configured in the future it does not affect
the ancestral processor.

When processors are exposed from a module (for example, `unified` itself) they
should not be configured directly,
as that would change their behavior for all module users.
Those processors are *[frozen][api-processor-freeze]* and they should be called
to create a new processor before they are used.

###### File

When processing a document, metadata is gathered about that document.
[`vfile`][github-vfile] is the file format that stores data,
metadata, and messages about files for unified and plugins.

There are several [utilities][github-vfile-utilities] for working with these
files.

###### Syntax tree

The syntax trees used in unified are [unist][github-unist] nodes.
A tree represents a whole document and each [node][github-unist-node] is a plain
JavaScript object with a `type` field.
The semantics of nodes and the format of syntax trees is defined by other
projects:

* [esast][github-esast]
  — JavaScript
* [hast][github-hast]
  — HTML
* [mdast][github-mdast]
  — markdown
* [nlcst][github-nlcst]
  — natural language
* [xast][github-xast]
  — XML

There are many utilities for working with trees listed in each aforementioned
project and maintained in the [`syntax-tree`][github-syntax-tree] organization.
These utilities are a level lower than unified itself and are building blocks
that can be used to make plugins.

<!-- Old name: -->

<a name="list-of-processors"></a>

###### Ecosystems

Around each syntax tree is an ecosystem that focusses on that particular kind of
content.
At their core, they parse text to a tree and compile that tree back to text.
They also provide plugins that work with the syntax tree,
without requiring that the end user has knowledge about that tree.

* [rehype][github-rehype] (hast)
  — HTML
* [remark][github-remark] (mdast)
  — markdown
* [retext][github-retext] (nlcst)
  — natural language

<a name="list-of-plugins"></a>

###### Plugins

Each aforementioned ecosystem comes with a large set of plugins that you can
pick and choose from to do all kinds of things.

* [List of remark plugins][github-remark-plugins] ·
  [`remarkjs/awesome-remark`][github-awesome-remark] ·
  [`remark-plugin` topic][github-topic-remark-plugin]
* [List of rehype plugins][github-rehype-plugins] ·
  [`rehypejs/awesome-rehype`][github-awesome-rehype] ·
  [`rehype-plugin` topic][github-topic-rehype-plugin]
* [List of retext plugins][github-retext-plugins] ·
  [`retextjs/awesome-retext`][github-awesome-retext] ·
  [`retext-plugin` topic][github-topic-retext-plugin]

There are also a few plugins that work in any ecosystem:

* [`unified-diff`](https://github.com/unifiedjs/unified-diff)
  — ignore unrelated messages in GitHub Actions and Travis
* [`unified-infer-git-meta`](https://github.com/unifiedjs/unified-infer-git-meta)
  — infer metadata of a document from Git
* [`unified-log-tree`](https://github.com/ipikuka/unified-log-tree)
  — log abstract syntax trees (ASTs) without mutating for debugging
* [`unified-message-control`](https://github.com/unifiedjs/unified-message-control)
  — enable, disable, and ignore messages from content

###### Configuration

Processors are configured with [plugins][api-plugin] or with the
[`data`][api-processor-data] method.
Most plugins also accept configuration through options.
See each plugin’s readme for more info.

###### Integrations

unified can integrate with the file system through
[`unified-engine`][github-unified-engine].
CLI apps can be created with [`unified-args`][github-unified-args],
Gulp plugins with [`unified-engine-gulp`][github-unified-engine-gulp],
and language servers with
[`unified-language-server`][github-unified-language-server].
A streaming interface can be created with
[`unified-stream`][github-unified-stream].

###### Programming interface

The [API][section-api] provided by `unified` allows multiple files to be
processed and gives access to metadata (such as lint messages):

```js
import rehypeStringify from 'rehype-stringify'
import remarkParse from 'remark-parse'
import remarkPresetLintMarkdownStyleGuide from 'remark-preset-lint-markdown-style-guide'
import remarkRehype from 'remark-rehype'
import remarkRetext from 'remark-retext'
import retextEnglish from 'retext-english'
import retextEquality from 'retext-equality'
import {unified} from 'unified'
import {reporter} from 'vfile-reporter'

const file = await unified()
  .use(remarkParse)
  .use(remarkPresetLintMarkdownStyleGuide)
  .use(remarkRetext, unified().use(retextEnglish).use(retextEquality))
  .use(remarkRehype)
  .use(rehypeStringify)
  .process('*Emphasis* and _stress_, you guys!')

console.error(reporter(file))
console.log(String(file))
```

Yields:

```text
1:16-1:24 warning Emphasis should use `*` as a marker                                 emphasis-marker remark-lint
1:30-1:34 warning `guys` may be insensitive, use `people`, `persons`, `folks` instead gals-man        retext-equality

⚠ 2 warnings
```

```html
<p><em>Emphasis</em> and <em>stress</em>, you guys!</p>
```

<!-- Old name: -->

<a name="processing-between-syntaxes"></a>

###### Transforming between ecosystems

Ecosystems can be combined in two modes.

**Bridge** mode transforms the tree from one format (*origin*) to another
(*destination*).
A different processor runs on the destination tree.
Afterwards, the original processor continues with the origin tree.

**Mutate** mode also transforms the syntax tree from one format to another.
But the original processor continues transforming the destination tree.

In the previous example (“Programming interface”),
`remark-retext` is used in bridge mode: the origin syntax tree is kept after
retext is done;
whereas `remark-rehype` is used in mutate mode: it sets a new syntax tree and
discards the origin tree.

The following plugins let you combine ecosystems:

* [`remark-retext`][github-remark-retext]
  — turn markdown into natural language
* [`remark-rehype`][github-remark-rehype]
  — turn markdown into HTML
* [`rehype-retext`][github-rehype-retext]
  — turn HTML into natural language
* [`rehype-remark`][github-rehype-remark]
  — turn HTML into markdown

## API

This package exports the identifier [`unified`][api-processor] (the root
`processor`).
There is no default export.

It exports the additional [TypeScript][] types
[`CompileResultMap`][api-compile-result-map],
[`CompileResults`][api-compile-results],
[`Compiler`][api-compiler],
[`Data`][api-data],
[`Parser`][api-parser],
[`Pluggable`][api-pluggable],
[`PluggableList`][api-pluggable-list],
[`Plugin`][api-plugin],
[`PluginTuple`][api-plugin-tuple],
[`Preset`][api-preset],
[`ProcessCallback`][api-process-callback],
[`Processor`][api-processor-type],
[`RunCallback`][api-run-callback],
[`Settings`][api-settings],
[`TransformCallback`][api-transform-callback],
and [`Transformer`][api-transformer].

### `processor()`

Create a new processor.

###### Returns

New *[unfrozen][api-processor-freeze]* processor ([`processor`][api-processor]).

This processor is configured to work the same as its ancestor.
When the descendant processor is configured in the future it does not affect the
ancestral processor.

###### Example

This example shows how a new processor can be created (from `remark`) and linked
to **stdin**(4) and **stdout**(4).

```js
import process from 'node:process'
import {text} from 'node:stream/consumers'
import {remark} from 'remark'

const value = await text(process.stdin)

process.stdout.write(String(remark().processSync(value)))
```

### `processor.compiler`

Compiler to use ([`Compiler`][api-compiler], optional).

### `processor.data([key[, value]])`

Configure the processor with info available to all plugins.
Information is stored in an object.

Typically, options can be given to a specific plugin,
but sometimes it makes sense to have information shared with several plugins.
For example, a list of HTML elements that are self-closing,
which is needed during all [phases][section-overview].

> 👉 **Note**: setting information cannot occur on
> *[frozen][api-processor-freeze]* processors.
> Call the processor first to create a new unfrozen processor.

> 👉 **Note**: to register custom data in TypeScript,
> augment the [`Data`][api-data] interface.

###### Signatures

* `processor = processor.data(key, value)`
* `processor = processor.data(dataset)`
* `value = processor.data(key)`
* `dataset = processor.data()`

###### Parameters

* `key` ([`keyof Data`][api-data], optional)
  — key to get or set
* `value` ([`Data[key]`][api-data], optional)
  — value to set
* `dataset` ([`Data`][api-data])
  — entire dataset to set

###### Returns

The current processor when setting ([`processor`][api-processor]),
the value at `key` when getting ([`Data[key]`][api-data]),
or the entire dataset when getting without key ([`Data`][api-data]).

###### Example

This example shows how to get and set info:

```js
import {unified} from 'unified'

const processor = unified().data('alpha', 'bravo')

processor.data('alpha') // => 'bravo'

processor.data() // => {alpha: 'bravo'}

processor.data({charlie: 'delta'})

processor.data() // => {charlie: 'delta'}
```

### `processor.freeze()`

Freeze a processor.

Frozen processors are meant to be extended and not to be configured directly.

When a processor is frozen it cannot be unfrozen.
New processors working the same way can be created by calling the processor.

It’s possible to freeze processors explicitly by calling `.freeze()`.
Processors freeze automatically when `.parse()`, `.run()`, `.runSync()`,
`.stringify()`, `.process()`, or `.processSync()` are called.

###### Returns

The current processor ([`processor`][api-processor]).

###### Example

This example, `index.js`, shows how `rehype` prevents extensions to itself:

```js
import rehypeParse from 'rehype-parse'
import rehypeStringify from 'rehype-stringify'
import {unified} from 'unified'

export const rehype = unified().use(rehypeParse).use(rehypeStringify).freeze()
```

That processor can be used and configured like so:

```js
import {rehype} from 'rehype'
import rehypeFormat from 'rehype-format'
// …

rehype()
  .use(rehypeFormat)
  // …
```

A similar looking example is broken as it operates on the frozen interface.
If this behavior was allowed it would result in unexpected behavior so an error
is thrown.
**This is not valid**:

```js
import {rehype} from 'rehype'
import rehypeFormat from 'rehype-format'
// …

rehype
  .use(rehypeFormat)
  // …
```

Yields:

```text
~/node_modules/unified/index.js:426
    throw new Error(
    ^

Error: Cannot call `use` on a frozen processor.
Create a new processor first, by calling it: use `processor()` instead of `processor`.
    at assertUnfrozen (~/node_modules/unified/index.js:426:11)
    at Function.use (~/node_modules/unified/index.js:165:5)
    …
```

### `processor.parse(file)`

Parse text to a syntax tree.

> 👉 **Note**: `parse` freezes the processor if not already
> *[frozen][api-processor-freeze]*.

> 👉 **Note**: `parse` performs the [parse phase][section-overview],
> not the run phase or other phases.

###### Parameters

* `file` ([`Compatible`][github-vfile-compatible], optional)
  — file to parse;
  typically `string` or [`VFile`][github-vfile];
  any value accepted as `x` in `new VFile(x)`

###### Returns

Syntax tree representing `file` ([`Node`][github-unist-node]).

###### Example

This example shows how `parse` can be used to create a tree from a file.

```js
import remarkParse from 'remark-parse'
import {unified} from 'unified'

const tree = unified().use(remarkParse).parse('# Hello world!')

console.log(tree)
```

Yields:

```js
{
  type: 'root',
  children: [
    {type: 'heading', depth: 1, children: [Array], position: [Object]}
  ],
  position: {
    start: {line: 1, column: 1, offset: 0},
    end: {line: 1, column: 15, offset: 14}
  }
}
```

### `processor.parser`

Parser to use ([`Parser`][api-parser], optional).

### `processor.process(file[, done])`

Process the given file as configured on the processor.

> 👉 **Note**: `process` freezes the processor if not already
> *[frozen][api-processor-freeze]*.

> 👉 **Note**: `process` performs the
> [parse, run, and stringify phases][section-overview].

###### Signatures

* `processor.process(file, done)`
* `Promise<VFile> = processor.process(file?)`

###### Parameters

* `file` ([`Compatible`][github-vfile-compatible], optional)
  — file; typically `string` or [`VFile`][github-vfile];
  any value accepted as `x` in `new VFile(x)`
* `done` ([`ProcessCallback`][api-process-callback], optional)
  — callback

###### Returns

Nothing if `done` is given (`undefined`).
Otherwise a promise,
rejected with a fatal error or resolved with the processed file
([`Promise<VFile>`][github-vfile]).

The parsed, transformed,
and compiled value is available at `file.value` (see note).

> 👉 **Note**: unified typically compiles by serializing: most compilers return
> `string` (or `Uint8Array`).
> Some compilers,
> such as the one configured with [`rehype-react`][github-rehype-react],
> return other values (in this case, a React tree).
> If you’re using a compiler that doesn’t serialize,
> expect different result values.
>
> To register custom results in TypeScript,
> add them to [`CompileResultMap`][api-compile-result-map].

###### Example

This example shows how `process` can be used to process a file:

```js
import rehypeDocument from 'rehype-document'
import rehypeFormat from 'rehype-format'
import rehypeStringify from 'rehype-stringify'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import {unified} from 'unified'

const file = await unified()
  .use(remarkParse)
  .use(remarkRehype)
  .use(rehypeDocument, {title: '👋🌍'})
  .use(rehypeFormat)
  .use(rehypeStringify)
  .process('# Hello world!')

console.log(String(file))
```

Yields:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>👋🌍</title>
    <meta name="viewport" content="width=device-width, initial-scale=1">
  </head>
  <body>
    <h1>Hello world!</h1>
  </body>
</html>
```

### `processor.processSync(file)`

Process the given file as configured on the processor.

An error is thrown if asynchronous transforms are configured.

> 👉 **Note**: `processSync` freezes the processor if not already
> *[frozen][api-processor-freeze]*.

> 👉 **Note**: `processSync` performs the
> [parse, run, and stringify phases][section-overview].

###### Parameters

* `file` ([`Compatible`][github-vfile-compatible], optional)
  — file; typically `string` or [`VFile`][github-vfile];
  any value accepted as `x` in `new VFile(x)`

###### Returns

The processed file ([`VFile`][github-vfile]).

The parsed, transformed,
and compiled value is available at `file.value` (see note).

> 👉 **Note**: unified typically compiles by serializing: most compilers return
> `string` (or `Uint8Array`).
> Some compilers,
> such as the one configured with [`rehype-react`][github-rehype-react],
> return other values (in this case, a React tree).
> If you’re using a compiler that doesn’t serialize,
> expect different result values.
>
> To register custom results in TypeScript,
> add them to [`CompileResultMap`][api-compile-result-map].

###### Example

This example shows how `processSync` can be used to process a file,
if all transformers are synchronous.

```js
import rehypeDocument from 'rehype-document'
import rehypeFormat from 'rehype-format'
import rehypeStringify from 'rehype-stringify'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import {unified} from 'unified'

const processor = unified()
  .use(remarkParse)
  .use(remarkRehype)
  .use(rehypeDocument, {title: '👋🌍'})
  .use(rehypeFormat)
  .use(rehypeStringify)

console.log(String(processor.processSync('# Hello world!')))
```

Yields:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>👋🌍</title>
    <meta name="viewport" content="width=device-width, initial-scale=1">
  </head>
  <body>
    <h1>Hello world!</h1>
  </body>
</html>
```

### `processor.run(tree[, file][, done])`

Run *[transformers][api-transformer]* on a syntax tree.

> 👉 **Note**: `run` freezes the processor if not already
> *[frozen][api-processor-freeze]*.

> 👉 **Note**: `run` performs the [run phase][section-overview],
> not other phases.

###### Signatures

* `processor.run(tree, done)`
* `processor.run(tree, file, done)`
* `Promise<Node> = processor.run(tree, file?)`

###### Parameters

* `tree` ([`Node`][github-unist-node])
  — tree to transform and inspect
* `file` ([`Compatible`][github-vfile-compatible], optional)
  — file associated with `tree`; any value accepted as `x` in `new VFile(x)`
* `done` ([`RunCallback`][api-run-callback], optional)
  — callback

###### Returns

Nothing if `done` is given (`undefined`).
Otherwise,
a promise rejected with a fatal error or resolved with the transformed tree
([`Promise<Node>`][github-unist-node]).

###### Example

This example shows how `run` can be used to transform a tree:

```js
import remarkReferenceLinks from 'remark-reference-links'
import {unified} from 'unified'
import {u} from 'unist-builder'

const tree = u('root', [
  u('paragraph', [
    u('link', {url: 'https://example.com'}, [u('text', 'Example Domain')])
  ])
])

const changedTree = await unified().use(remarkReferenceLinks).run(tree)

console.log(changedTree)
```

Yields:

```js
{
  type: 'root',
  children: [
    {type: 'paragraph', children: [Array]},
    {
      type: 'definition',
      identifier: '1',
      title: undefined,
      url: 'https://example.com'
    }
  ]
}
```

### `processor.runSync(tree[, file])`

Run *[transformers][api-transformer]* on a syntax tree.

An error is thrown if asynchronous transforms are configured.

> 👉 **Note**: `runSync` freezes the processor if not already
> *[frozen][api-processor-freeze]*.

> 👉 **Note**: `runSync` performs the [run phase][section-overview],
> not other phases.

###### Parameters

* `tree` ([`Node`][github-unist-node])
  — tree to transform and inspect
* `file` ([`Compatible`][github-vfile-compatible], optional)
  — file associated with `tree`; any value accepted as `x` in `new VFile(x)`

###### Returns

Transformed tree ([`Node`][github-unist-node]).

### `processor.stringify(tree[, file])`

Compile a syntax tree.

> 👉 **Note**: `stringify` freezes the processor if not already
> *[frozen][api-processor-freeze]*.

> 👉 **Note**: `stringify` performs the [stringify phase][section-overview],
> not the run phase or other phases.

###### Parameters

* `tree` ([`Node`][github-unist-node])
  — tree to compile
* `file` ([`Compatible`][github-vfile-compatible], optional)
  — file associated with `tree`; any value accepted as `x` in `new VFile(x)`

###### Returns

Textual representation of the tree (`Uint8Array` or `string`, see note).

> 👉 **Note**: unified typically compiles by serializing: most compilers return
> `string` (or `Uint8Array`).
> Some compilers,
> such as the one configured with [`rehype-react`][github-rehype-react],
> return other values (in this case, a React tree).
> If you’re using a compiler that doesn’t serialize,
> expect different result values.
>
> To register custom results in TypeScript,
> add them to [`CompileResultMap`][api-compile-result-map].

###### Example

This example shows how `stringify` can be used to serialize a syntax tree:

```js
import {h} from 'hastscript'
import rehypeStringify from 'rehype-stringify'
import {unified} from 'unified'

const tree = h('h1', 'Hello world!')

const document = unified().use(rehypeStringify).stringify(tree)

console.log(document)
```

Yields:

```html
<h1>Hello world!</h1>
```

### `processor.use(plugin[, options])`

Configure the processor to use a plugin, a list of usable values, or a preset.

If the processor is already using a plugin,
the previous plugin configuration is changed based on the options that are
passed in.
In other words, the plugin is not added a second time.

> 👉 **Note**: `use` cannot be called on [*frozen*][api-processor-freeze]
> processors.
> Call the processor first to create a new unfrozen processor.

###### Signatures

* `processor.use(preset?)`
* `processor.use(list)`
* `processor.use(plugin[, ...parameters])`

###### Parameters

* `preset` ([`Preset`][api-preset], optional)
  — plugins and settings
* `list` ([`PluggableList`][api-pluggable-list])
  — list of usable things
* `plugin` ([`Plugin`][api-plugin])
  — plugin
* `parameters` (`Array<unknown>`)
  — configuration for `plugin`, typically a single options object

###### Returns

Current processor ([`processor`][api-processor]).

###### Example

There are many ways to pass plugins to `.use()`.
This example gives an overview:

```js
import {unified} from 'unified'

unified()
  // Plugin with options:
  .use(pluginA, {x: true, y: true})
  // Passing the same plugin again merges configuration (to `{x: true, y: false, z: true}`):
  .use(pluginA, {y: false, z: true})
  // Plugins:
  .use([pluginB, pluginC])
  // Two plugins, the second with options:
  .use([pluginD, [pluginE, {}]])
  // Preset with plugins and settings:
  .use({plugins: [pluginF, [pluginG, {}]], settings: {position: false}})
  // Settings only:
  .use({settings: {position: false}})
```

### `CompileResultMap`

Interface of known results from compilers (TypeScript type).

Normally, compilers result in text ([`Value`][github-vfile-value] of `vfile`).
When you compile to something else,
such as a React node (as in, `rehype-react`),
you can augment this interface to include that type.

```ts
import type {ReactNode} from 'somewhere'

declare module 'unified' {
  interface CompileResultMap {
    // Register a new result (value is used, key should match it).
    ReactNode: ReactNode
  }
}

export {} // You may not need this, but it makes sure the file is a module.
```

Use [`CompileResults`][api-compile-results] to access the values.

###### Type

```ts
interface CompileResultMap {
  // Note: if `Value` from `VFile` is changed, this should too.
  Uint8Array: Uint8Array
  string: string
}
```

### `CompileResults`

Acceptable results from compilers (TypeScript type).

To register custom results,
add them to [`CompileResultMap`][api-compile-result-map].

###### Type

```ts
type CompileResults = CompileResultMap[keyof CompileResultMap]
```

### `Compiler`

A **compiler** handles the compiling of a syntax tree to something else (in most
cases, text) (TypeScript type).

It is used in the stringify phase and called with a [`Node`][github-unist-node]
and [`VFile`][github-vfile] representation of the document to compile.
It should return the textual representation of the given tree (typically
`string`).

> 👉 **Note**: unified typically compiles by serializing: most compilers return
> `string` (or `Uint8Array`).
> Some compilers,
> such as the one configured with [`rehype-react`][github-rehype-react],
> return other values (in this case, a React tree).
> If you’re using a compiler that doesn’t serialize,
> expect different result values.
>
> To register custom results in TypeScript,
> add them to [`CompileResultMap`][api-compile-result-map].

###### Type

```ts
type Compiler<
  Tree extends Node = Node,
  Result extends CompileResults = CompileResults
> = (tree: Tree, file: VFile) => Result
```

### `Data`

Interface of known data that can be supported by all plugins (TypeScript type).

Typically, options can be given to a specific plugin,
but sometimes it makes sense to have information shared with several plugins.
For example, a list of HTML elements that are self-closing,
which is needed during all phases.

To type this, do something like:

```ts
declare module 'unified' {
  interface Data {
    htmlVoidElements?: Array<string> | undefined
  }
}

export {} // You may not need this, but it makes sure the file is a module.
```

###### Type

```ts
interface Data {
  settings?: Settings | undefined
}
```

See [`Settings`][api-settings] for more info.

### `Parser`

A **parser** handles the parsing of text to a syntax tree (TypeScript type).

It is used in the parse phase and is called with a `string` and
[`VFile`][github-vfile] of the document to parse.
It must return the syntax tree representation of the given file
([`Node`][github-unist-node]).

###### Type

```ts
type Parser<Tree extends Node = Node> = (document: string, file: VFile) => Tree
```

### `Pluggable`

Union of the different ways to add plugins and settings (TypeScript type).

###### Type

```ts
type Pluggable =
  | Plugin<Array<any>, any, any>
  | PluginTuple<Array<any>, any, any>
  | Preset
```

See [`Plugin`][api-plugin],
[`PluginTuple`][api-plugin-tuple],
and [`Preset`][api-preset] for more info.

### `PluggableList`

List of plugins and presets (TypeScript type).

###### Type

```ts
type PluggableList = Array<Pluggable>
```

See [`Pluggable`][api-pluggable] for more info.

### `Plugin`

Single plugin (TypeScript type).

Plugins configure the processors they are applied on in the following ways:

* they change the processor,
  such as the parser, the compiler, or by configuring data
* they specify how to handle trees and files

In practice,
they are functions that can receive options and configure the processor
(`this`).

> 👉 **Note**: plugins are called when the processor is *frozen*,
> not when they are applied.

###### Type

```ts
type Plugin<
  PluginParameters extends Array<unknown> = [],
  Input extends Node | string | undefined = Node,
  Output = Input
> = (
  this: Processor,
  ...parameters: PluginParameters
) => Input extends string // Parser.
  ? Output extends Node | undefined
    ? undefined | void
    : never
  : Output extends CompileResults // Compiler.
  ? Input extends Node | undefined
    ? undefined | void
    : never
  : // Inspect/transform.
      | Transformer<
          Input extends Node ? Input : Node,
          Output extends Node ? Output : Node
        >
      | undefined
      | void
```

See [`Transformer`][api-transformer] for more info.

###### Typing plugins

For TypeScript to work,
it is particularly important to type your plugins correctly.
We strongly recommend using the `Plugin` type with its generics and to use the
node types for the syntax trees provided by our packages (as in,
[`@types/hast`][github-types-hast], [`@types/mdast`][github-types-mdast],
[`@types/nlcst`][github-types-nlcst]).

```js
/**
 * @import {Root as HastRoot} from 'hast'
 * @import {Root as MdastRoot} from 'mdast'
 * @import {Plugin} from 'unified'
 */

/**
 * @typedef Options
 *   Configuration (optional).
 * @property {boolean | null | undefined} [someField]
 *   Some option (optional).
 */

// To type options:
/** @type {Plugin<[(Options | null | undefined)?]>} */
export function myPluginAcceptingOptions(options) {
  const settings = options || {}
  // `settings` is now `Options`.
}

// To type a plugin that works on a certain tree, without options:
/** @type {Plugin<[], MdastRoot>} */
export function myRemarkPlugin() {
  return function (tree, file) {
    // `tree` is `MdastRoot`.
  }
}

// To type a plugin that transforms one tree into another:
/** @type {Plugin<[], MdastRoot, HastRoot>} */
export function remarkRehype() {
  return function (tree) {
    // `tree` is `MdastRoot`.
    // Result must be `HastRoot`.
  }
}

// To type a plugin that defines a parser:
/** @type {Plugin<[], string, MdastRoot>} */
export function remarkParse(options) {}

// To type a plugin that defines a compiler:
/** @type {Plugin<[], HastRoot, string>} */
export function rehypeStringify(options) {}
```

###### Example

`move.js`:

```js
/**
 * @import {Plugin} from 'unified'
 */

/**
 * @typedef Options
 *   Configuration (required).
 * @property {string} extname
 *   File extension to use (must start with `.`).
 */

/** @type {Plugin<[Options]>} */
export function move(options) {
  if (!options || !options.extname) {
    throw new Error('Missing `options.extname`')
  }

  return function (_, file) {
    if (file.extname && file.extname !== options.extname) {
      file.extname = options.extname
    }
  }
}
```

`example.md`:

```markdown
# Hello, world!
```

`example.js`:

```js
import rehypeStringify from 'rehype-stringify'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import {read, write} from 'to-vfile'
import {unified} from 'unified'
import {reporter} from 'vfile-reporter'
import {move} from './move.js'

const file = await unified()
  .use(remarkParse)
  .use(remarkRehype)
  .use(move, {extname: '.html'})
  .use(rehypeStringify)
  .process(await read('example.md'))

console.error(reporter(file))
await write(file) // Written to `example.html`.
```

Yields:

```text
example.md: no issues found
```

…and in `example.html`:

```html
<h1>Hello, world!</h1>
```

### `PluginTuple`

Tuple of a plugin and its configuration (TypeScript type).

The first item is a plugin, the rest are its parameters.

###### Type

```ts
type PluginTuple<
  TupleParameters extends Array<unknown> = [],
  Input extends Node | string | undefined = undefined,
  Output = undefined
> = [
  plugin: Plugin<TupleParameters, Input, Output>,
  ...parameters: TupleParameters
]
```

See [`Plugin`][api-plugin] for more info.

### `Preset`

Sharable configuration (TypeScript type).

They can contain plugins and settings.

###### Fields

* `plugins` ([`PluggableList`][api-pluggable-list], optional)
  — list of plugins and presets
* `settings` ([`Settings`][api-settings], optional)
  — shared settings for parsers and compilers

###### Example

`preset.js`:

```js
/**
 * @import {Preset} from 'unified'
 */

import remarkCommentConfig from 'remark-comment-config'
import remarkLicense from 'remark-license'
import remarkPresetLintConsistent from 'remark-preset-lint-consistent'
import remarkPresetLintRecommended from 'remark-preset-lint-recommended'
import remarkToc from 'remark-toc'

/** @type {Preset} */
const preset = {
  plugins: [
    remarkPresetLintRecommended,
    remarkPresetLintConsistent,
    remarkCommentConfig,
    [remarkToc, {maxDepth: 3, tight: true}],
    remarkLicense
  ],
  settings: {bullet: '*', emphasis: '*', fences: true},
}

export default preset
```

`example.md`:

```markdown
# Hello, world!

_Emphasis_ and **importance**.

## Table of contents

## API

## License
```

`example.js`:

```js
import {remark} from 'remark'
import {read, write} from 'to-vfile'
import {reporter} from 'vfile-reporter'
import preset from './preset.js'

const file = await remark()
  .use(preset)
  .process(await read('example.md'))

console.error(reporter(file))
await write(file)
```

Yields:

```text
example.md: no issues found
```

`example.md` now contains:

```markdown
# Hello, world!

*Emphasis* and **importance**.

## Table of contents

* [API](#api)
* [License](#license)

## API

## License

[MIT](license) © [Titus Wormer](https://wooorm.com)
```

### `ProcessCallback`

Callback called when the process is done (TypeScript type).

Called with either an error or a result.

###### Parameters

* `error` (`Error`, optional)
  — fatal error
* `file` ([`VFile`][github-vfile], optional)
  — processed file

###### Returns

Nothing (`undefined`).

###### Example

This example shows how `process` can be used to process a file with a callback.

```js
import remarkGithub from 'remark-github'
import remarkParse from 'remark-parse'
import remarkStringify from 'remark-stringify'
import {unified} from 'unified'
import {reporter} from 'vfile-reporter'

unified()
  .use(remarkParse)
  .use(remarkGithub)
  .use(remarkStringify)
  .process('@unifiedjs', function (error, file) {
    if (error) throw error
    if (file) {
      console.error(reporter(file))
      console.log(String(file))
    }
  })
```

Yields:

```text
no issues found
```

```markdown
[**@unifiedjs**](https://github.com/unifiedjs)
```

### `Processor`

Type of a [`processor`][api-processor] (TypeScript type).

### `RunCallback`

Callback called when transformers are done (TypeScript type).

Called with either an error or results.

###### Parameters

* `error` (`Error`, optional)
  — fatal error
* `tree` ([`Node`][github-unist-node], optional)
  — transformed tree
* `file` ([`VFile`][github-vfile], optional)
  — file

###### Returns

Nothing (`undefined`).

### `Settings`

Interface of known extra options that can be supported by parsers and compilers
(TypeScript type).

This exists so that users can use packages such as `remark`,
which configure both parsers and compilers (in this case `remark-parse` and
`remark-stringify`),
and still provide options for them.

When you make parsers or compilers that could be packaged up together,
you should support `this.data('settings')` as input and merge it with explicitly
passed `options`.
Then, to type it, using `remark-stringify` as an example, do something like:

```ts
declare module 'unified' {
  interface Settings {
    bullet: '*' | '+' | '-'
    // …
  }
}

export {} // You may not need this, but it makes sure the file is a module.
```

###### Type

```ts
interface Settings {}
```

### `TransformCallback`

Callback passed to transforms (TypeScript type).

If the signature of a `transformer` accepts a third argument,
the transformer may perform asynchronous operations,
and must call it.

###### Parameters

* `error` (`Error`, optional)
  — fatal error to stop the process
* `tree` ([`Node`][github-unist-node], optional)
  — new, changed, tree
* `file` ([`VFile`][github-vfile], optional)
  — new, changed, file

###### Returns

Nothing (`undefined`).

### `Transformer`

Transformers handle syntax trees and files (TypeScript type).

They are functions that are called each time a syntax tree and file are passed
through the run phase.
When an error occurs in them (either because it’s thrown, returned, rejected, or
passed to `next`),
the process stops.

The run phase is handled by [`trough`][github-trough-middleware],
see its documentation for the exact semantics of these functions.

> 👉 **Note**: you should likely ignore `next`: don’t accept it.
> It supports callback-style async work.
> But promises are likely easier to reason about.

###### Type

```ts
type Transformer<
  Input extends Node = Node,
  Output extends Node = Input
> = (
  tree: Input,
  file: VFile,
  next: TransformCallback<Output>
) =>
  | Promise<Output | undefined>
  | Output
  | Error
  | undefined
```

If you accept `next`, return nothing.
Otherwise:

* `Error`
  — fatal error to stop the process
* `Promise<undefined>` or `undefined`
  — the next transformer keeps using the same tree
* `Promise<Node>` or `Node`
  — new, changed, tree

## Compatibility

Projects maintained by the unified collective are compatible with maintained
versions of Node.js.

When we cut a new major release,
we drop support for unmaintained versions of Node.
This means we try to keep the current release line, `unified@11`,
compatible with Node.js 16.

## Contribute

See [`contributing.md`][health-contributing] in [`unifiedjs/.github`][health]
for ways to get started.
See [`support.md`][health-support] for ways to get help.

This project has a [code of conduct][health-coc].
By interacting with this repository, organization,
or community you agree to abide by its terms.

For info on how to submit a security report,
see our [security policy][health-security].

## Sponsor

Support this effort and give back by sponsoring on [OpenCollective][]!

<table>
<tr valign="middle">
<td width="20%" align="center" rowspan="2" colspan="2">
  <a href="https://vercel.com">Vercel</a><br><br>
  <a href="https://vercel.com"><img src="https://avatars1.githubusercontent.com/u/14985020?s=256&v=4" width="128"></a>
</td>
<td width="20%" align="center" rowspan="2" colspan="2">
  <a href="https://www.gatsbyjs.com">Gatsby</a><br><br>
  <a href="https://www.gatsbyjs.com"><img src="https://avatars1.githubusercontent.com/u/12551863?s=256&v=4" width="128"></a>
</td>
<td width="20%" align="center" rowspan="2" colspan="2">
  <a href="https://motif.land">Motif</a><br><br>
  <a href="https://motif.land"><img src="https://avatars1.githubusercontent.com/u/74457950?s=256&v=4" width="128"></a>
</td>
<td width="20%" align="center" rowspan="2" colspan="2">
  <a href="https://www.hashicorp.com">HashiCorp</a><br><br>
  <a href="https://www.hashicorp.com"><img src="https://avatars1.githubusercontent.com/u/761456?s=256&v=4" width="128"></a>
</td>
<td width="20%" align="center" rowspan="2" colspan="2">
  <a href="https://www.gitbook.com">GitBook</a><br><br>
  <a href="https://www.gitbook.com"><img src="https://avatars1.githubusercontent.com/u/7111340?s=256&v=4" width="128"></a>
</td>
</tr>
<tr valign="middle"></tr>
<tr valign="middle">
<td width="20%" align="center" rowspan="2" colspan="2">
  <a href="https://americanexpress.io">American Express</a><br><br>
  <a href="https://americanexpress.io"><img src="https://avatars1.githubusercontent.com/u/3853301?s=256&v=4" width="128"></a>
</td>
<td width="20%" align="center" rowspan="2" colspan="2">
  <a href="https://www.netlify.com">Netlify</a><br><br>
  <!--OC has a sharper image-->
  <a href="https://www.netlify.com"><img src="https://images.opencollective.com/netlify/4087de2/logo/256.png" width="128"></a>
</td>
<td width="10%" align="center">
  <a href="https://themeisle.com">ThemeIsle</a><br><br>
  <a href="https://themeisle.com"><img src="https://avatars1.githubusercontent.com/u/58979018?s=128&v=4" width="64"></a>
</td>
<td width="10%" align="center">
  <a href="https://mochajs.org">Mocha</a><br><br>
  <a href="https://mochajs.org"><img src="https://avatars1.githubusercontent.com/u/8770005?s=128&v=4" width="64"></a>
</td>
<td width="10%" align="center">
  <a href="https://www.val.town">Val Town</a><br><br>
  <a href="https://www.val.town"><img src="https://avatars1.githubusercontent.com/u/114268765?s=128&v=4" width="64"></a>
</td>
<td width="10%" align="center">
  <a href="https://expo.dev">Expo</a><br><br>
  <a href="https://expo.dev"><img src="https://avatars1.githubusercontent.com/u/12504344?s=128&v=4" width="64"></a>
</td>
<td width="10%" align="center">
  <a href="https://markdown.space">Markdown Space</a><br><br>
  <a href="https://markdown.space"><img src="https://images.opencollective.com/markdown-space/e1038ed/logo/128.png" width="64"></a>
</td>
<td width="10%" align="center">
  <a href="https://mintlify.com">Mintlify</a><br><br>
  <a href="https://mintlify.com"><img src="https://avatars1.githubusercontent.com/u/93011474?s=128&v=4" width="64"></a>
</td>
</tr>
<tr valign="middle">
<td width="10%" align="center">
  <a href="https://gusto.com">Gusto</a><br><br>
  <a href="https://gusto.com"><img src="https://avatars1.githubusercontent.com/u/3697270?s=128&v=4" width="64"></a>
</td>
<td width="10%" align="center">
  Boost Note<br><br>
  <img src="https://images.opencollective.com/boosthub/6318083/logo/128.png" width="64">
</td>
<td width="10%" align="center">
  <a href="https://torutek.com">Torutek</a><br><br>
  <a href="https://torutek.com"><img src="https://images.opencollective.com/torutek/logo/128.png" width="64"></a>
</td>
<td width="10%" align="center">
  <a href="https://stackblitz.com">StackBlitz</a><br><br>
  <a href="https://stackblitz.com"><img src="https://avatars1.githubusercontent.com/u/28635252?s=128&v=4" width="64"></a>
</td>
<td width="10%" align="center">
  <a href="https://www.holloway.com">Holloway</a><br><br>
  <a href="https://www.holloway.com"><img src="https://avatars1.githubusercontent.com/u/35904294?s=128&v=4" width="64"></a>
</td>
<td width="10%" align="center">
  <a href="https://www.coinbase.com">Coinbase</a><br><br>
  <a href="https://www.coinbase.com"><img src="https://avatars1.githubusercontent.com/u/1885080?s=128&v=4" width="64"></a>
</td>
</tr>
<tr valign="middle">
<td width="100%" align="center" colspan="10">
  <br>
  <a href="https://opencollective.com/unified"><strong>You?</strong></a>
  <br><br>
</td>
</tr>
</table>

## Acknowledgments

Preliminary work for unified was done [in 2014][github-commit-preliminary] for
**[retext][github-retext]** and inspired by [`ware`][github-ware].
Further incubation happened in **[remark][github-remark]**.
The project was finally [externalised][github-commit-externalised] in 2015 and
[published][github-commit-published] as `unified`.
The project was authored by **[@wooorm](https://github.com/wooorm)**.

Although `unified` since moved its plugin architecture to
[`trough`][github-trough],
thanks to **[@calvinfo](https://github.com/calvinfo)**,
**[@ianstormtaylor](https://github.com/ianstormtaylor)**,
and others for their work on [`ware`][github-ware],
as it was a huge initial inspiration.

## License

[MIT][file-license] © [Titus Wormer][wooorm]

<!-- Definitions -->

[api-compile-result-map]: #compileresultmap

[api-compile-results]: #compileresults

[api-compiler]: #compiler

[api-data]: #data

[api-parser]: #parser

[api-pluggable]: #pluggable

[api-pluggable-list]: #pluggablelist

[api-plugin]: #plugin

[api-plugin-tuple]: #plugintuple

[api-preset]: #preset

[api-process-callback]: #processcallback

[api-processor]: #processor

[api-processor-data]: #processordatakey-value

[api-processor-freeze]: #processorfreeze

[api-processor-process]: #processorprocessfile-done

[api-processor-type]: #processor-1

[api-run-callback]: #runcallback

[api-settings]: #settings

[api-transform-callback]: #transformcallback

[api-transformer]: #transformer

[badge-build-image]: https://github.com/unifiedjs/unified/workflows/main/badge.svg

[badge-build-url]: https://github.com/unifiedjs/unified/actions

[badge-coverage-image]: https://img.shields.io/codecov/c/github/unifiedjs/unified.svg

[badge-coverage-url]: https://codecov.io/github/unifiedjs/unified

[badge-downloads-image]: https://img.shields.io/npm/dm/unified.svg

[badge-downloads-url]: https://www.npmjs.com/package/unified

[badge-size-image]: https://img.shields.io/bundlejs/size/unified

[badge-size-url]: https://bundlejs.com/?q=unified

[esmsh]: https://esm.sh

[file-license]: license

[github-awesome-rehype]: https://github.com/rehypejs/awesome-rehype

[github-awesome-remark]: https://github.com/remarkjs/awesome-remark

[github-awesome-retext]: https://github.com/retextjs/awesome-retext

[github-commit-externalised]: https://github.com/remarkjs/remark/commit/9892ec

[github-commit-preliminary]: https://github.com/retextjs/retext/commit/8fcb1f

[github-commit-published]: https://github.com/unifiedjs/unified/commit/2ba1cf

[github-esast]: https://github.com/syntax-tree/esast

[github-gist-esm]: https://gist.github.com/sindresorhus/a39789f98801d908bbc7ff3ecc99d99c

[github-hast]: https://github.com/syntax-tree/hast

[github-mdast]: https://github.com/syntax-tree/mdast

[github-nlcst]: https://github.com/syntax-tree/nlcst

[github-rehype]: https://github.com/rehypejs/rehype

[github-rehype-plugins]: https://github.com/rehypejs/rehype/blob/main/doc/plugins.md#list-of-plugins

[github-rehype-react]: https://github.com/rehypejs/rehype-react

[github-rehype-remark]: https://github.com/rehypejs/rehype-remark

[github-rehype-retext]: https://github.com/rehypejs/rehype-retext

[github-remark]: https://github.com/remarkjs/remark

[github-remark-plugins]: https://github.com/remarkjs/remark/blob/main/doc/plugins.md#list-of-plugins

[github-remark-rehype]: https://github.com/remarkjs/remark-rehype

[github-remark-retext]: https://github.com/remarkjs/remark-retext

[github-retext]: https://github.com/retextjs/retext

[github-retext-plugins]: https://github.com/retextjs/retext/blob/main/doc/plugins.md#list-of-plugins

[github-syntax-tree]: https://github.com/syntax-tree

[github-topic-rehype-plugin]: https://github.com/topics/rehype-plugin

[github-topic-remark-plugin]: https://github.com/topics/remark-plugin

[github-topic-retext-plugin]: https://github.com/topics/retext-plugin

[github-trough]: https://github.com/wooorm/trough

[github-trough-middleware]: https://github.com/wooorm/trough#middleware

[github-types-hast]: https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/hast

[github-types-mdast]: https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/mdast

[github-types-nlcst]: https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/nlcst

[github-unified-args]: https://github.com/unifiedjs/unified-args

[github-unified-engine]: https://github.com/unifiedjs/unified-engine

[github-unified-engine-gulp]: https://github.com/unifiedjs/unified-engine-gulp

[github-unified-language-server]: https://github.com/unifiedjs/unified-language-server

[github-unified-logo]: https://raw.githubusercontent.com/unifiedjs/unified/93862e5/logo.svg?sanitize=true

[github-unified-stream]: https://github.com/unifiedjs/unified-stream

[github-unist]: https://github.com/syntax-tree/unist

[github-unist-node]: https://github.com/syntax-tree/unist#node

[github-vfile]: https://github.com/vfile/vfile

[github-vfile-compatible]: https://github.com/vfile/vfile#compatible

[github-vfile-utilities]: https://github.com/vfile/vfile#list-of-utilities

[github-vfile-value]: https://github.com/vfile/vfile#value

[github-ware]: https://github.com/segmentio/ware

[github-xast]: https://github.com/syntax-tree/xast

[health]: https://github.com/unifiedjs/.github

[health-coc]: https://github.com/unifiedjs/.github/blob/main/code-of-conduct.md

[health-contributing]: https://github.com/unifiedjs/.github/blob/main/contributing.md

[health-security]: https://github.com/unifiedjs/.github/blob/main/security.md

[health-support]: https://github.com/unifiedjs/.github/blob/main/support.md

[npmjs-install]: https://docs.npmjs.com/cli/install

[opencollective]: https://opencollective.com/unified

[section-api]: #api

[section-contribute]: #contribute

[section-overview]: #overview

[section-sponsor]: #sponsor

[typescript]: https://www.typescriptlang.org

[unifiedjs]: https://unifiedjs.com

[wooorm]: https://wooorm.com
