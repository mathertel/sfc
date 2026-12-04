# Gauge Chart Web Component

The `<u-gauge>` component displays a numeric value on an SVG gauge with configurable colored segments.

## Setup

Include the loader and register the component:

```html
<script src="/loader.js"></script>
<script>
  const gaugeLoaded = window.loadComponent('u-gauge');
</script>
```

Place the element in the page and size it with CSS:

```html
<u-gauge id="cpu" style="width: 220px; height: 120px"></u-gauge>
```

Configure and draw it after the component has loaded and the element is in the page:

```javascript
await gaugeLoaded;
const gauge = document.querySelector('#cpu');
gauge.setOptions({
  title: 'CPU',
  minimum: 0,
  maximum: 100,
  units: '%',
  segments: [
    { value: 70, color: 'green' },
    { value: 90, color: 'orange' },
    { color: 'red' }
  ]
});
gauge.draw(42);
```

## Instance Properties

The component has no observed attributes. Use `setOptions()` to configure it.

## Instance Methods

* `setOptions(options)`: updates the configuration and draws the colored segments.
* `draw(value)`: displays a numeric value and moves the needle. Values outside the range move the needle beyond the corresponding endpoint.
* `clear()`: clears the displayed value and moves the needle beyond the lower endpoint; segments remain visible.

## Options

* `minimum`, `maximum`: numeric range endpoints; supply both before drawing.
* `title`, `units`: text displayed above and below the value.
* `segments`: array of `{ value, color }` entries. Each `value` is the upper endpoint of a segment; omit it for the final segment to use `maximum`.
* `fontSize`: size of the displayed value (default: `6px`).
* `strokeWidth`: segment border width (default: `0.2`).

See the [interactive test page](../test/test-gauge.htm) for an example.
