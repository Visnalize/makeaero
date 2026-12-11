export const BANNER_DISMISSED_KEY = "aero-home-banner-dismissed";

// Runs before paint so a closed banner never flashes on load.
export const bannerInitScript = `try{if(localStorage.getItem("${BANNER_DISMISSED_KEY}"))document.documentElement.dataset.hideAeroHome=""}catch(e){}`;
