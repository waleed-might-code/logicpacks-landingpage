// What the landing shows (ours, data only; read before every other script).
// 2026-12-17, Waleed: the hero says "Outcomes"; everything under it is the page as it was, with only these cards in the slider.
window.LPflags = {
  hide: ['n8n', 'ai-calling', 'agent-pay', 'chat-app', 'ecommerce-store', 'meme-maker', 'video-gen', 'logicpacks-code', 'pointblank'],   // app windows kept out of the hero only
  cards: ['python', 'cyber', 'terminal'],   // the slider, in this order. Leave it out and the slider picks apps by itself again
  // who can start what (launch spec 2026-12-17). guest: 10 active hours a month, no sign-in. signin: needs an account. Every other app says "Coming soon" and has
  // no button. Leave lineup out and every app with a launcher route is startable again.
  lineup: { guest: ['terminal', 'python', 'cyber', 'jupyter', 'excalidraw'], signin: ['opencode'] },
  outcomes: null,   // a list here turns the molecules into clips (assets/outcomes/<key>.mp4)
};
