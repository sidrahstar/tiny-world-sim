# Tiny World: A Living Planet Simulator

An interactive ecosystem simulator that runs entirely in the browser (HTML5, CSS3, vanilla JavaScript, Canvas, SVG). No backend, no API keys.

## Run it
- **Locally:** open `index.html` in a modern browser (classic `<script>` files are used on purpose, so it works from `file://`).
- **GitHub Pages:** create a repository, upload the *contents* of this folder, then Settings → Pages → Deploy from branch → `main` / root. Open the URL shown.
- Chart.js loads from a CDN. If it is blocked or offline, the app falls back to a built-in canvas line chart automatically.

## How to use
1. Drag the Earth, scroll to zoom, click a glowing marker (or pick a biome from the list).
2. In the world: **Play/Pause/+1 day/Reset**, speed 1x–24x. Click any animal, plant, the water, or the city to inspect it (Add/Remove 10%).
3. Side panel: **Controls** (8 sliders, 11 events, cause-and-effect chain, ecosystem health), **Why?** (explanations per species), **Food web**, **Graphs** (time ranges), **Challenges**, **Journal**.
4. The world auto-saves to LocalStorage; use "Continue saved world" on the planet screen.

## How the simulation works
One step = one day. Each step: environment → plants → herbivores → carnivores → humans → decomposers → pollution → apply changes → measure health → record history. Seasons come from a sine wave of temperature (amplitude per biome); season index = day-of-year quarter.

### Models (all in `js/model.js`)
Let `T` = temperature, `Topt, w` = biome optimum and tolerance, `M` = soil moisture, `K` = carrying capacity = `K0 × habitat/100`.
- **Soil moisture:** `M += 0.15 (M* − M)`, `M* = (0.65 rain + 0.35 water)/100 × (1 − 0.012·max(0,T−25))`.
- **Plants:** `births = 3r·N·(1−N/K)·f_T·f_M·f_sun·f_fert·f_nutrient·(1−0.006·pollution)`, where `f_T = exp(−((T−Topt)/w)²)` and the moisture, sun and fertility factors are relative to the biome's normal conditions (local adaptation, capped at 1.2). `deaths = N(0.004 + drought term + temperature term + 0.0002·pollution)`; grazing is a saturating loss with a refuge at low density; overshoot above K is removed.
- **Herbivores:** `births = r·N·food·water·(1−N/K)·(1−0.6·stress)`; `deaths = N(0.004 + 0.03(1−food)² + 0.03·stress + 0.02(1−water)) + predation`. `food` = available plant fraction ÷ 0.3 (max 1).
- **Predation (saturating, Holling type II style):** `kills = 0.06 · P · N/(N+0.25K) / (number of prey types)`.
- **Carnivores:** `births = r·P·preyIndex·(1−P/K)·(1−0.6·stress)`; `deaths = P(0.005 + 0.03(1−preyIndex) + 0.03·stress)`.
- **Humans (urban only):** births limited by housing `cap = K0·habitat·(0.5+activity)` and resources (food, water, infrastructure); deaths rise with pollution and scarcity; migration depends on quality of life and crowding. Humans are **not** modelled like animals: they are constrained by housing/infrastructure, and urban pollution and habitat loss scale with how full the city is (development vs environment trade-off).
- **Decomposers:** grow with the supply of dead matter and return nutrients to soil (`nutrients += 0.006·D·supply`), which plants consume (`− 0.8·growth/K`).
- **Ecosystem health (0–100):** `0.20 biodiversity + 0.12 water + 0.12 soil + 0.16 vegetation + 0.14 stability + 0.14 (1−pollution) + 0.12 habitat`. Biodiversity = ½ richness + ½ Shannon evenness. Stability = how little populations changed in 30 days. Collapse warning when health < 38, a whole trophic group is extinct, or over half the species are gone.
- **Explanations (`js/explain.js`):** compares each species now vs 30 days ago and reads its stored factors (food, water, temperature suitability, predation share, births vs deaths, crowding, pollution). Every sentence is built from those numbers.
- **Events:** drought/heat/cold/flood/pollution are timed shocks added to the environment; fire severity depends on current dryness; disease hits the most crowded herbivore; invasive species adds a new fast-breeding grazer that predators can eat.

## Files
```
index.html            UI skeleton
css/main.css          all styling (responsive, reduced-motion aware)
js/data.js            8 biomes, species, climate settings
js/model.js           simulation engine (Sim class): population maths, events, health, save/load
js/explain.js         "Why is this happening?" generator
js/earth.js           procedural rotating Earth (canvas, clouds, lighting, markers)
js/world.js           layered cached backgrounds per biome/season, agents, water, weather
js/animals.js         species-specific animal drawings (rabbit, deer, fox, wolf, lion, zebra, fish, shark, turtle, parrot, butterfly...)
js/plants.js          detailed seasonal trees, ferns, cacti, flowers, kelp, mushrooms...
js/charts.js          Chart.js wrapper + fallback chart, SVG food web
js/main.js            UI controller, challenges, storage, main loop
assets/               reserved for optional icons/textures (all graphics are procedural)
```
Simulation (`model.js`, `explain.js`, `data.js`) is independent of rendering and UI.

## Limitations and assumptions
- A teaching model, not a calibrated scientific one. Rates are tuned so each biome is stable under default conditions for several years.
- Populations are well-mixed (no space, migration routes or age structure); herbivore food choice is evenly split across prey types.
- Animals drawn on screen are a sample proportional to the population (max ~14 per species); they illustrate, they do not drive the maths.
- Weather is derived from sliders and seasons, not a climate model. Humans are only simulated in the urban biome.
- Earth is a 2D-canvas 3D-style globe (no Three.js), so it works offline.
