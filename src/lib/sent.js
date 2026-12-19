// A public form was accepted by the server: say so on the page, with the program's name and nothing else (scripts/measure/measure.js listens).
export const sent = (program) => { if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('lp-sent', { detail: program })); };
