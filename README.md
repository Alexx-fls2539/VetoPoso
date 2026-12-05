# VétoPoso — guide de démarrage

## 1. Essayer sur l’ordinateur

Place index.html, style.css, medicaments.js et README.md dans le même dossier. Double-clique sur index.html. Rien à installer ni à compiler. Si le navigateur affiche du code au lieu de la page, vérifie que le fichier s’appelle bien index.html, et non index.html.txt. Si la page signale que les données ne chargent pas, vérifie le nom et l’emplacement de medicaments.js.

### Vérifier la démo

- Tape « molecule » (sans accent) dans la recherche ; ouvre la fiche fictive et utilise son bouton de calcul.
- Saisis 12,5 kg et clique sur Calculer : le jeu fictif doit afficher 25 mg et 2,5 mL, par administration.
- Essaie 0, un poids négatif et 31 kg : aucun résultat numérique ne doit apparaître. Change le poids : le résultat précédent doit disparaître jusqu’au prochain calcul.
- NAVIGATION : essaie la recherche, les sections, la fermeture de fiche et le passage au calculateur sur téléphone.

## 2. Ajouter tes fiches

Ouvre medicaments.js dans un éditeur de texte brut. Garde une copie intacte du dossier de démonstration et travaille d’abord en local.

1. Remplis le bloc modèle (presentation-01), une fiche par présentation exacte et un identifiant unique. Écris les textes entre apostrophes ; garde les virgules entre les champs. Pour inclure une apostrophe dans un texte, utilise l’apostrophe typographique ’.
2. À l’intérieur de protocoles, prévois un bloc par espèce, indication, voie et phase. Les champs posologie, fréquence, durée et limites sont édités par toi. Garde le calcul désactivé pour les fourchettes, perfusions, associations ou schémas que ce prototype ne représente pas correctement.
3. Pour voir tes fiches dans ta copie locale, remplace modeDemo: true par modeDemo: false et mets publie: true pour les fiches à afficher. Le mode démo masque les fiches réelles ; l’autre mode masque les données fictives.
4. Pour un protocole fixe compatible et relu, renseigne la dose numérique en mg/kg, la base « administration » ou « jour », la plage de poids en kg, la fréquence, la source et la date de relecture, puis active calculAutorise. Pour une présentation liquide vérifiée, renseigne concentrationMgMl et concentrationVerifiee. Pour les nombres dans ce fichier, utilise un point décimal ; dans l’application, le poids accepte le point et la virgule. Le calculateur ne transforme pas une dose journalière en dose par prise, ne calcule pas les fractions de comprimé et ne vérifie pas les contre-indications. N’active pas de calcul avant d’avoir testé et fait relire les données et le fonctionnement indépendamment.

Important : ne place pas de données patient ou de notes confidentielles dans les fichiers. Les fiches masquées sont quand même présentes dans le fichier JavaScript publié. Pour une démo publique, dépose la copie fictive intacte, pas ta copie de travail.

## 3. Publier la démo sur GitHub Pages

1. Ouvre ton dépôt GitHub. À sa racine, choisis Add file → Upload files. Ajoute les quatre fichiers (pas le dossier ni un ZIP), puis clique sur Commit changes. Si les fichiers y sont déjà, garde une sauvegarde avant de les remplacer.
2. Ouvre Settings → Pages. Sous Source, choisis Deploy from a branch, puis main et /(root), et clique sur Save.
3. Après le déploiement, reviens dans Settings → Pages pour ouvrir le site. Si l’affichage est ancien, recharge la page. Vérifie que le déploiement a réussi si le lien n’apparaît pas.

## 4. Personnaliser l’apparence

Modifie les premières valeurs de style.css : --petrole (navigation), --sauge (tuiles), --fond (arrière-plan) et --arrondi (coins). Enregistre puis recharge index.html. Tu n’as pas à toucher aux fiches pour changer les couleurs.
