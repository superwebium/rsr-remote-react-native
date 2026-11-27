# SmartShot Preview 0.0.1

Prototype Android indépendant dans ce répertoire, destiné à valider la compilation et l'installation. L'application d'origine et le moteur de calibration sont conservés à la racine.

Interface inspirée de la maquette validée : trois rendus, calibration rapide/avancée, rafale, paramètres. Les actions sont explicitement simulées. Pas de Bluetooth, Wi-Fi, vidéo, connexion GoPro, achats intégrés ni mise à jour automatique.

Le workflow `.github/workflows/smartshot-preview.yml` utilise le SDK Android préinstallé du runner au lieu de l'action setup-android qui a échoué sur le paquet obsolète tools. Il compile un APK autonome et vérifie sa signature. Le fichier de verrouillage npm généré est conservé dans les artefacts pour la prochaine étape.

Identifiant provisoire `com.superwebium.goprosmartshot.preview` et signature de test uniquement : ne pas diffuser ni utiliser cette version pour tester les mises à jour de production. Le futur APK utilisera l'identifiant convenu `com.superwebium.goprosmartshot` et une clé durable. Aucune donnée réelle n'est conservée dans ce prototype.

Installation : télécharger l'artefact GitHub Actions, extraire le ZIP, ouvrir l'APK sur Android et autoriser l'installation depuis cette source si nécessaire. Vérifier la version affichée, le changement des rendus, les trois actions simulées et la navigation dans les paramètres.
