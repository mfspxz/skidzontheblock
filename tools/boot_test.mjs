// Exercise the actual loop and CPU raster. A stubbed canvas or a caught frame
// fault may never count as a successful boot. Run with Node 22+ and
// @napi-rs/canvas. Browser input and compositor coverage are separate.
await import('./play_canvas_test.mjs');
