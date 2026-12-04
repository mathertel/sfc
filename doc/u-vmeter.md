# Vertical Meter

`<u-vmeter>` displays one numeric value as a bottom-filled vertical SVG bar, with
an optional scale, color thresholds and an HTML `<output>` readout.

## Setup

```html
<script src="/loader.js"></script>
<script>
  window.loadComponent("u-vmeter");
</script>
```

```html
<u-vmeter id="temperature" min="-20" max="50" value="21"
  units="°C" show-scale show-value></u-vmeter>
```

## Instance Properties

These observed attributes can also be assigned as properties through the loader.
Boolean attributes are enabled by presence; remove them to disable.

* **`min`** -- lower bound, default `0`.
* **`max`** -- upper bound, default `100`.
* **`value`** -- finite numeric value; initially empty. Removing it clears the meter.
* **`units`** -- optional suffix for the current-value readout and accessible value.
* **`show-scale`** -- show ticks and numeric labels beside the bar; off by default.
* **`show-value`** -- show the HTML output below the bar; off by default.

Values outside the range fill an empty/full bar while the readout keeps the actual
value. An invalid attribute range (`max <= min` or non-finite range size) empties
the bar, hides scale ticks and sets `aria-invalid="true"` with an accessible error
description. Fixing the bounds restores the display. Non-numeric inputs throw.

## Instance Methods

* **`setOptions(options)`** -- merge configuration and redraw the current value.
  Supports numeric `min`/`max`, string `units`, boolean `showScale`/`showValue`,
  integer `steps` (number of scale intervals, default `5`, from `1` to `100`), and
  `segments` (default `[]`). Invalid options throw without changing configuration.
* **`draw(value)`** -- display a finite number or numeric string without changing
  the `value` attribute. Invalid values throw and leave the prior value unchanged.
* **`clear()`** -- empty the bar and readout, preserving configuration and scale.
* **`init()`** -- loader lifecycle hook; renders the initial state automatically.

```js
await customElements.whenDefined("u-vmeter");
const meter = document.querySelector("#temperature");
meter.setOptions({
  showScale: true,
  showValue: true,
  steps: 7,
  segments: [
    { value: 0, color: "royalblue" },
    { value: 30, color: "seagreen" },
    { value: 50, color: "tomato" }
  ]
});
meter.draw(32);
```

Each segment specifies an **inclusive upper threshold** for the whole filled bar.
Thresholds are sorted numerically. Above the last threshold its color remains in
use; without segments the CSS fill color applies. Options and attributes update
the same configuration; the latest change wins without reflecting into attributes.

## Styling and accessibility

The open shadow DOM exposes `track`, `fill`, `scale` and `value` parts.
The host defaults to `100px` wide; the SVG scales proportionally with its width.
Use `--vmeter-back` (default `#ddd`) and `--vmeter-color` (default `#357abd`) for
track and default fill colors.

The SVG has role `meter` and supplies range, clamped current value and an accessible
text value including units, even when the visible output is hidden.
