# Film Dial

Free, open-source film simulation recipes for Fujifilm X cameras. Pick your camera once and you only see the recipes it can actually shoot, with a checklist for dialing each one in.

- **Free for everyone.** Search, filters and favorites included. No account, no ads, no subscription.
- **Honest about compatibility.** Every recipe is checked against what your camera's menu can set (Color Chrome FX Blue, Clarity, Classic Neg., grain size, D-Range Priority…).
- **Works offline.** Install it to your home screen on iPhone or Android.

## Run it

```bash
npm install
npm run dev
```

Next.js app, deployed on Vercel. No database: recipes and cameras are plain data in the repo.

## Where things live

| File | What it holds |
| --- | --- |
| `data/recipes.json` | Every recipe |
| `data/cameras.ts` | What each camera's JPEG menu can set |
| `data/films.ts` | Film simulations and their colors |
| `lib/compat.ts` | The rules that decide if a recipe works on a camera |

## Add or fix a recipe

Open a pull request that adds an entry to `data/recipes.json` (copy an existing one), or [open an issue](https://github.com/kekopeko/film-dial/issues/new) with the settings and the photographer's name. Only add recipes you made yourself or that their author shared openly, and always credit the author.

The camera table in `data/cameras.ts` decides what is shown as compatible. If your camera can set something we say it can't (or the other way round), please correct it and link a source.

## Credits

The first 204 recipes come from [Open Fuji Recipes](https://github.com/matthieurobin/open-fuji-recipes) by Matthieu Robin, licensed Apache 2.0, converted with `scripts/import-open-fuji-recipes.py`. Each recipe credits its photographer.

Not affiliated with or endorsed by FUJIFILM Corporation. Film simulation names are trademarks of their owners.

## License

Code: MIT. Recipe data imported from Open Fuji Recipes: Apache 2.0.
