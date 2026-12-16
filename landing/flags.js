// What the landing shows (ours, data only; read before every other script).
// hide: app keys kept off every surface of the page (carousel, hero windows, search, View more, demo clip). Nothing is deleted: take a key out to bring it back.
// outcomes: the library. null = the old packs shelf comes back.
//   run:  https://machines.techrealm.online/?run=<key>, only when that route opens THIS pack.
//   ran:  the date of a recorded real run of the pack through that route.
//   Both present = "Verified" and a Run button. Anything else says "Coming soon"; the page enforces it.
window.LPflags = {
  hide: ['n8n', 'ai-calling', 'agent-pay', 'chat-app', 'ecommerce-store', 'meme-maker', 'video-gen', 'logicpacks-code', 'pointblank'],
  outcomes: [
    { key: 'launch-video', name: 'Launch video', line: 'Cutting your launch video', shape: 0, video: true, pack: 'launch-skills-public/launch-film', run: null, ran: null },
    { key: '3d', name: '3D', line: 'Rendering your 3D', shape: 1, video: true, pack: '3d-blender-animation-public/headless-blender-render', run: null, ran: null },
    { key: 'product-photography', name: 'Product photography', line: 'Shooting your product', shape: 3, video: true, pack: null, run: null, ran: null },
    { key: 'social-media', name: 'Social media', line: 'Posting everywhere', shape: 2, video: false, pack: 'social-automation-public/make-verified-social-posting', run: null, ran: null },
    { key: 'video-rendering', name: 'Video rendering', line: 'Rendering the heavy video', shape: 0, video: true, pack: 'video-editing-public/delivery-variants', run: null, ran: null },
    { key: 'seo', name: 'SEO', line: 'Ranking you on Google', shape: 1, video: false, pack: null, run: null, ran: null },
    { key: 'email-marketing', name: 'Email marketing', line: 'Sending the campaign', shape: 2, video: false, pack: 'email-marketing-public/cold-outreach-campaign', run: null, ran: null },
  ],
};
