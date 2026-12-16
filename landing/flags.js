// What the landing shows (ours, data only; read before every other script).
// hide: app keys kept off every surface of the page (carousel, hero windows, search, View more, demo clip). Nothing is deleted: take a key out to bring it back.
// outcomes: the library, clips only. Each clip is real output of the pack or app named in `by`. null = the old packs shelf comes back.
//   files: assets/outcomes/<key>.mp4 (the frame), <key>.jpg (poster), <key>-l.mp4 (opened large)
window.LPflags = {
  hide: ['n8n', 'ai-calling', 'agent-pay', 'chat-app', 'ecommerce-store', 'meme-maker', 'video-gen', 'logicpacks-code', 'pointblank'],
  // the app carousel, its search and sheet, and the recorded app clip. false = off the page (2026-12-17: the only live demos here are Terminal, Python and Cyber)
  apps: false,
  // who can start what (launch spec 2026-12-17). guest: 15 minutes, no sign-in. signin: needs an account. Every other app says "Coming soon" and has
  // no button (seen only with apps on). Leave lineup out and every app with a launcher route is startable again.
  lineup: { guest: ['terminal', 'python', 'cyber', 'jupyter', 'excalidraw'], signin: ['opencode'] },
  outcomes: [
    { key: '3d', name: '3D', line: 'Rendering your 3D', shape: 0, by: '3d-blender-animation/blender-pipeline' },
    { key: 'launch-video', name: 'Launch video', line: 'Cutting your launch video', shape: 1, by: 'launch-skills/launch-film' },
    { key: 'product-photography', name: 'Product photography', line: 'Shooting your product', shape: 2, by: '70mm Studio' },
    { key: 'video-editing', name: 'Video editing', line: 'Cutting it for every screen', shape: 3, by: 'video-editing/vertical-crop-9x16, captions' },
  ],
};
