# UX research artifacts

A virtual panel for UX work on Namecada: who the product is for, and a
sample of them to reason about. Nothing here is measured from real
people; it is a model, built to be argued with.

## Files

- `generate-panel.mjs`: the model. Audience weights, wording pools and a
  seeded sampler. `node docs/ux/generate-panel.mjs` rewrites everything
  below it, deterministically.
- `audience.md`: the target audience as a flat list, ordered by share of
  the need, with the panel count per segment.
- `panel.csv` / `panel.json`: 500 profiles, one row each, 25 fields.
- `panel-summary.md`: how the sample is distributed.

## Method

Each segment's weight combines how many people do that kind of naming
and how often the name has to be checked. Weights are relative; the table
normalises them to 100.0%, and the sampler allocates 500 people by
largest remainder, so every segment gets at least one.

Profiles are composed: country (63, audience-weighted), name pool, age
band and tech literacy per group, then trigger, job, workaround, pain,
quote, must-have, budget, discovery and value from the group's pools.

## Read it as

- Percentages are share of the audience with the need, not of the
  population.
- A profile is a plausible point in the space, not a claim about a
  person. Quote lines are the kind of sentence the segment would say,
  written by us.
- The budget column is what someone would spend on a name; willingness
  says whether they would pay for a checker at all. Free dominates by
  design, so pricing conclusions need the group split, not the total.
- The panel is diverse on purpose (63 countries, 3 in 4 profiles outside
  the US and Western Europe) because the audience is.
