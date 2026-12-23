# Discord Embed Previewer
An open-source extension for previewing what your site's embed would look like when your site is shared in Discord.

Fork of [JohnyTheCarrot's Discord-Embed-Previewer](https://github.com/JohnyTheCarrot/discord-embed-previewer)

This fork/version of the original extension is NOT live on the Chrome Web Store or FireFox.
Either follow the steps below to build your own or download the .zip in the [releases](https://github.com/SerStars/discord-embed-previewer/releases) tab.

![](https://github.com/SerStars/discord-embed-previewer/blob/main/readme-example/example1.gif?raw=true)

## The problem & solution
<details>
<summary>JohnyTheCarrot had created the original extension because... (press to expand)</summary>
<em>"When I was working on the Rythm website I came across the problem that I couldn't test the Discord embed, as what I was building was not yet to be announced. If I put it under a URL, it would've leaked eventually. Even when this is not a problem, perhaps in the case of an open-source project, it is still annoying and time-consuming to have to deploy your site somewhere to find out what it looks like in Discord. Not to mention you'd have to keep adding to the query string to bypass Discord's caching systems."</em>
</details>

<details>
<summary>And their solution was... (press to expand)</summary>
<em>"I've made an extension that allows you to preview any site's Discord embed.
This should make checking what it roughly looks like on Discord a trivial process."</em>
</details>
<br>
While the extension is (still!) good for web developers, it's outdated and is missing Discord's new components and some minor additions.
<br><br>
Which is why I've forked their project and modified it to support Discord's new components (more info below) and made the development of this extension easier!

## Component Embeds
Discord's [Component Embeds](https://docs.discord.com/developers/link-previews/component-embeds) are supported! If a page supports one, either with `<script id="discord:component-embed">` or as a linked JSON with `<link rel="discord:component-embed">`, the extension renders it instead of the Open Graph preview.

The payload is checked against Discord's documented rules (size limit, component types, link-only buttons, media limits, etc). If it breaks any of them, the extension lists the problems and shows the Open Graph preview that Discord would fall back to.

When a page has a Component Embed, a switch above the preview appears and you can switch between Component Embed and the standard (Open Graph) embed.

## Known issues

* <strong>[WON'T FIX]</strong> YouTube and Twitter have custom embeds in-client, I do not plan to support these as these are out of scope of this project.

## Reporting inaccuracies

You can just open an issue.
Reporting inaccuracies is greatly appreciated.

## Browser Supports
Firefox & Chrome
Any browser that is based on either <em>should</em> work.

## Building
1. Install Node.js 22.22 or newer
2. Install [Bun](https://bun.sh) (or any package manager that works out for you)
3. Clone the repository
4. Run `bun install`
5. Run `bun run build`, alternatively use `bun run dev` for automatic rebuilding on file changes
6. The extension will be built in the `public` folder
7. Load the extension in your browser. Look up on how to do this in your browser

## Developing
* `bun run dev` copies the extension files into `public` and rebuilds the bundle whenever you save
* `bun run start` serves `public` on http://localhost:8080. Outside the extension the app previews the page it's running on, so the pages in `dev/` work as test fixtures: an inline Components Embed, a linked one, an invalid one and an Open Graph page. You can edit them to try out other embeds.
  `bun run dev` and `start` copy `dev` into `public`, `bun run build` leaves it out, so run `bun run start` again after a build.
