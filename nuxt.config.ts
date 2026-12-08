import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2026-12-01",
  devtools: { enabled: false },
  css: ["~/assets/css/main.css"],
  vite: { plugins: [tailwindcss()] },
  app: {
    head: {
      htmlAttrs: { lang: "nl-BE" },
      meta: [
        {
          name: "description",
          content:
            "Elke Belgische gemeente in cijfers: bevolking, leeftijd, inkomen en vastgoedprijzen, op basis van open data van Statbel.",
        },
      ],
      link: [{ rel: "icon", href: "/favicon.ico" }],
    },
  },
});
