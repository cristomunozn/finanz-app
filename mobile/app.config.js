// Extiende app.json. EXPO_BASE_URL permite publicar la versión web en una subcarpeta,
// por ejemplo en GitHub Pages: https://usuario.github.io/finanz-app/
module.exports = ({ config }) => ({
  ...config,
  web: { lang: 'es', ...config.web },
  experiments: {
    ...config.experiments,
    ...(process.env.EXPO_BASE_URL ? { baseUrl: process.env.EXPO_BASE_URL } : {}),
  },
});
