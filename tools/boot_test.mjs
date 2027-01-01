// Exercise the actual loop and CPU raster. A stubbed canvas or a caught frame
// fault may never count as a successful boot. Run with Node 22+ and
// @napi-rs/canvas. Browser input and compositor coverage are separate.
import { runRaster } from './play_canvas_test.mjs';
const ticks = await runRaster();
console.log('BOOT OK: main.js imported, game loop pumped ' + ticks + ' frames');
process.exit(0);
