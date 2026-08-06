---
title: Animating SVG on the web
author:
  name: Oskar
  description: spaghetti chef
  avatar:
    src: /blog/_meta/profiles/oskar.jpg
    alt: Oskar
  to: https://vaa.ski
  socials:
    - name: website
      url: https://vaa.ski
      icon: material-symbols:link-rounded
    - name: email
      url: mailto:noreply@vaa.ski
      icon: material-symbols:mail-outline-rounded
    - name: github
      url: https://github.com/vaaski
      icon: simple-icons:github

date: 2026-08-05
description: "spoiler: i hate everyone and everything sucks"
image: /blog/_meta/hero-placeholder-image.png
minRead: 69
---

# The Problem

Deserunt voluptatem ullam eveniet facere distinctio animi dolor suscipit. Tempore voluptate neque nisi hic velit commodi qui. Impedit ad est est veniam in blanditiis. Commodi ipsum omnis dolorum ipsa voluptas. Omnis soluta iste eos.

::code-group
  :::code-preview{icon="i-lucide-eye" label="Preview"}
    ::::branding-css-svg-animation-logo{.w-full .max-w-xl .h-auto}
    ::::
  :::

  ```html [template.html]
  <svg width="2507" height="250" viewBox="0 0 2507 250" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path class="frame" d="M1254.5 1H1302L1391 246H1328L1259 52H1246L1178 246H1115L1205 1Z" fill="currentColor" />
    <path class="bar" d="M1180.88 146H1323.68V197.1H1180.88V146Z" fill="currentColor" />
  </svg>
  ```

  ```css [styles.css]
  .frame {
    animation: morph-frame 1.5s cubic-bezier(0.87, 0, 0.13, 1) infinite alternate;
  }

  @keyframes morph-frame {
    from {
      d: path("MM1254.5 1H1302L1391 246H1328L1259 52H1246L1178 246H1115L1205 1Z");
    }

    to {
      d: path("M1254.5 2H1395L1484 247H1421L1352 53H1154L1086 247H1023L1113 2Z");
    }
  }

  .bar {
    animation: morph-bar 1.5s cubic-bezier(0.87, 0, 0.13, 1) infinite alternate;
  }

  @keyframes morph-bar {
    from {
      d: path("M1180.88 146H1323.68V197.1H1180.88V146Z");
    }

    to {
      d: path("M1088.45 147.1H1417.01V198.2H1088.45V147.1Z");
    }
  }
  ```
::

::u-collapsible
:::u-button{label="some shit" color="neutral" variant="subtle" trailing-icon="i-lucide-chevron-down" block}

# content
::steps{level="4"}
#### Add the Nuxt UI module in your `nuxt.config.ts`

```ts [nuxt.config.ts]
export default defineNuxtConfig({
  modules: ["@nuxt/ui"]
})
```

#### Import Tailwind CSS in your CSS

```css [app/assets/css/main.css]
@import "tailwindcss";
```

#### Start your development server

```bash
npm run dev
```
::
::

## Why I care

Laboriosam distinctio molestiae eius distinctio et. Est qui suscipit voluptatem nesciunt. Quidem consequatur veritatis reprehenderit voluptas est et et. Ipsum voluptate delectus aspernatur.

Autem porro quod. Dolorem et sed qui. Vitae recusandae ut voluptatem quae ut nostrum sint aut blanditiis. Libero quia voluptatem non nam. Est consequuntur cumque earum aut ut commodi vitae assumenda doloremque. Quasi sed et odio voluptatibus.

At consequuntur odio facere molestiae dolor tenetur incidunt. Quidem eius eligendi quia quia similique consequatur magnam temporibus. Rerum quae id quia. Optio blanditiis veritatis atque. Illo praesentium perferendis distinctio ab rem ipsum temporibus odio.

# The Solution

> nothing is easy or free or good ever
>
> \- me
