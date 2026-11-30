/* ==========================================================================
   Configuration du guide — LE SEUL fichier JavaScript à adapter par projet.
   Chargé avant assets/docs.js dans chaque page.
   ========================================================================== */
window.GUIDE = {
  project: 'E-Commerce CQRS',
  icon: 'bi-bag-check',
  tag: 'Guide',

  links: [{ href: '../README.md', label: 'README', icon: 'bi-file-earmark-text' }],

  footer: 'E-Commerce CQRS · Examen Systèmes Distribués · Guide technique pas à pas',

  nav: [
    {
      title: 'Démarrer',
      items: [
        { href: 'index.html', label: 'Introduction', icon: 'bi-house', keys: 'accueil présentation énoncé examen questions' },
        { href: 'quick-start.html', label: 'Démarrage rapide', icon: 'bi-lightning-charge', keys: 'installer lancer docker compose up comptes démo' },
        { href: 'architecture.html', label: 'Architecture & classes', icon: 'bi-diagram-3', keys: 'schéma architecture technique diagramme de classes flux ports' },
        { href: 'stack.html', label: 'Technologies', icon: 'bi-stack', keys: 'versions dépendances spring boot 3.5 axon 4.13 kafka mysql angular' },
      ],
    },
    {
      title: 'Pas à pas',
      items: [
        { href: '01-infrastructure.html', label: 'Axon Server, Kafka, MySQL', num: 1, keys: 'déployer axon server kafka broker kraft mysql docker' },
        { href: '02-discovery.html', label: 'Discovery (Eureka)', num: 2, keys: 'eureka server annuaire enableeurekaserver' },
        { href: '03-config.html', label: 'Config Service', num: 3, keys: 'spring cloud config server native config-repo refreshscope' },
        { href: '04-gateway.html', label: 'Gateway', num: 4, keys: 'spring cloud gateway discovery locator cors routes' },
        { href: '05-cqrs-axon.html', label: 'CQRS & Event Sourcing', num: 5, keys: 'axon commande événement requête agrégat projection command bus query bus event store' },
        { href: '06-customer-service.html', label: 'Customer-Service', num: 6, keys: 'client aggregate customeraggregate createcustomercommand projection' },
        { href: '07-inventory-service.html', label: 'Inventory-Service', num: 7, keys: 'produit catégorie stock état disponible rupture productaggregate' },
        { href: '08-order-service.html', label: 'Order-Service', num: 8, keys: 'commande ligne statut openfeign orderaggregate workflow' },
        { href: '09-analytics-service.html', label: 'Analytics (Kafka Streams)', num: 9, keys: 'kafka streams fenêtre 5 secondes windowed aggregate sse state store' },
        { href: '10-security.html', label: 'Sécurité JWT', num: 10, keys: 'auth-service spring security jwt hs256 resource server rôles admin user' },
        { href: '11-angular-setup.html', label: 'Angular : socle', num: 11, keys: 'angular 22 signals intercepteur guard services api.config' },
        { href: '12-angular-pages.html', label: 'Angular : pages', num: 12, keys: 'dashboard commandes produits clients sse fetch formulaire' },
      ],
    },
    {
      title: 'Déploiement',
      items: [
        { href: '13-docker.html', label: 'Docker Compose', num: 13, keys: 'dockerfile docker-compose healthcheck nginx volumes' },
      ],
    },
    {
      title: 'Référence',
      items: [
        { href: 'api-reference.html', label: 'Référence API', icon: 'bi-braces', keys: 'endpoints rest commands queries curl' },
        { href: 'troubleshooting.html', label: 'Dépannage', icon: 'bi-life-preserver', keys: 'erreurs bugs problèmes solutions' },
      ],
    },
  ],
};
