# Vertical Slider

`<u-vslider>` provides a form-associated vertical range input for values from
`0` through `100`.

## Setup

Load the SFC loader and register the component:

```html
<script src="/loader.js"></script>
<script>
  window.loadComponent("u-vslider");
</script>
```

Instantiate the slider with a form submit name:

```html
<u-vslider name="volume" value="50" step="1"></u-vslider>
```

## Example code how to use it

```html
<form>
  <u-vslider name="level" value="35"></u-vslider>
</form>
```

```js
const slider = document.querySelector("u-vslider");
slider.addEventListener("input", event => {
  console.log(event.target.getValue?.() ?? slider.value);
});
```

## Instance Properties

* **`name`** -- form-control name used as the key in `FormData`.
* **`value`** -- numeric value from `0` to `100`; the default is `50`.
* **`step`** -- positive range step from `0.01` to `100`; the default is `1`.
* **`disabled`** -- presence disables the native range input and excludes the value from form data.

## Instance Methods

* **`setValue(value)`** -- sets a finite value, clamped to the `0...100` range.
* **`getValue()`** -- returns the current numeric value.
* **`reset()`** -- restores the value that was present when the component initialized.
* **`init()`** -- loader lifecycle hook that synchronizes the initial state.

## Styling

The host defaults to `display: inline-block`, `width: 4em`, and `height: 12em`.
Set `width` or `height` on the host for an explicitly sized vertical control,
for example `<u-vslider style="height: 8em"></u-vslider>`.
The native range input is rotated by `-90deg`, so `0` appears at the bottom and
`100` appears at the top.
