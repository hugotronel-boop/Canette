# Canette 🧵

Application web de couture personnelle. HTML, CSS, JavaScript et IndexedDB. Aucun service d’IA, compte applicatif ou serveur de données. Le code et les exemples peuvent être publics. Les fichiers importés sont conservés dans le navigateur, par origine. Ne jamais déposer de photos personnelles, de profils ni de sauvegardes dans le dépôt.

## Utilisation

Servir ce dossier sur HTTPS ou lancer `python3 -m http.server 8080` puis ouvrir http://localhost:8080. Pour GitHub Pages, utiliser la racine de la branche main. Sur iPhone, ajouter le site à l’écran d’accueil depuis Safari. Toujours utiliser la même adresse et le même mode d’ouverture. Avant un changement, exporter le ZIP complet depuis Réglages, puis le restaurer à destination. Tester une réouverture hors ligne avant de partir sans réseau.

Six exemples sont fournis, dont un cabas plat avec patron A4 et A3 à tester. Imprimer la page de contrôle seule à 100 % et vérifier un carré de 50 mm de côté avant toute découpe. Les autres fiches sont illustratives. Une réalisation conserve la version du patron utilisée à son démarrage. La progression compte les étapes déjà réalisées.

## Échanger un patron

Créer un ZIP standard (sans chiffrement, stockage ou Deflate) avec `projet.json` à la racine. Exemple de fiche en UTF-8

```json
{
  "name": "Pochette",
  "cat": "Accessoires",
  "level": "Débutant",
  "min": 45,
  "size": "20 × 12 cm",
  "margin": "1 cm inclus",
  "description": "Exemple à compléter",
  "photo": "photos/couverture.jpg",
  "cut": "Deux rectangles de 22 × 14 cm",
  "materials": "Coton | 30 | cm\nZip | 1 | pièce",
  "steps": [{"title":"Découper", "text":"Couper les deux rectangles.", "image":"etapes/01.png"}],
  "docs": [{"name":"Gabarit","size":"Unique","paper":"A4","src":"patron-a4.pdf"}]
}
```

Ajouter chaque fichier référencé ou omettre son champ. Pour plusieurs tailles, inclure un PDF par taille et format. Les unités des fournitures doivent correspondre à celles de l’inventaire. L’application n’effectue aucune gradation automatique. Le format de sauvegarde complète est distinct et inclut les pièces jointes dans `sauvegarde.json`. La fusion conserve les identifiants locaux en cas de conflit. Le ZIP n’est pas chiffré. Conserver une copie à part.

Poppins, licence OFL fournie. Illustrations vectorielles originales.
