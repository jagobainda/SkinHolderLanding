# Reserve space for enlarged screenshots

With automatic width and height, the dialog collapsed until the lazy image loaded. Its focused close button
moved hundreds of pixels even with reduced motion enabled.

Keep the image dimensions supplied by Astro. Use the source aspect ratio to translate the available height into
a width limit. The dialog can then reserve its final size before the download finishes and still allow panning on mobile.
