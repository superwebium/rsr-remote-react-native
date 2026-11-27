# SmartShot — journal de reprise

## 2026-11-27 — état vérifié et décisions

Ce document est le point d'entrée de reprise pour un humain ou un agent IA. Le [README de main](https://github.com/superwebium/rsr-remote-react-native/blob/main/README.md) porte le cahier des charges. Ne pas confondre conception, implémentation, compilation et validation sur matériel.

### Branches et sources
- `main` : cahier des charges et décisions produit les plus récentes ; conserver la documentation du fork MIT et les mentions d'origine.
- `smartshot/mvp` : moteur pur `src/smartshot/exposurePlanner.ts` et tests `exposurePlanner.test.ts` ; pas encore de communication caméra confirmée. Le moteur priorise le rendu du mouvement, puis l'erreur d'exposition et l'ISO. Il exige des capacités réelles et une correction EV fournie par un futur analyseur ; il ne mesure pas le JPEG lui-même.
- `smartshot/android-preview` : contient aussi le moteur et un prototype autonome sous `preview/` (App.js, strings.js, app.json, package.json) ; actions simulées, sans BLE, Wi-Fi, vidéo, achat ni persistance réelle.
- Les deux branches de développement divergent de main (comparaison du 27/11 : MVP +2/-6, preview +5/-6 avant cette documentation). Examiner les diffs et préserver les décisions de main lors de la future intégration ; ne pas fusionner aveuglément.

### Compilation Android
- Les essais initiaux ont échoué sur le SDK Android (paquet tools obsolète puis détection du chemin). Le workflow preview utilise le SDK préinstallé, recherche les répertoires platforms/build-tools, exporte ANDROID_HOME et ANDROID_SDK_ROOT ; la vérification sdkmanager n'est pas bloquante.
- Troisième essai : contrôle de compatibilité Expo ; correction de 56.0.9 vers 56.0.24, sans désactiver le contrôle.
- Quatrième essai [46015066160](https://github.com/superwebium/rsr-remote-react-native/actions/runs/46015066160) : succès de toutes les étapes, constaté via GitHub Actions. Commit source `038d1693567affcadda9a2c3ed955fbe4323de8d`. Runner Ubuntu 24.04, Node 22, Java Temurin 17 ; Expo 56.0.24, React 19.2.3, RN 0.85.3.
- Workflow : `.github/workflows/smartshot-preview.yml` ; dans preview : npm install, npx expo install --check, npx expo prebuild --platform android --clean --no-install, puis dans android : ./gradlew :app:assembleRelease --no-daemon. Vérification apksigner et génération SHA256SUMS.
- [Artefact ZIP](https://github.com/superwebium/rsr-remote-react-native/actions/runs/46015066160/artifacts/15206137638) : APK, package-lock.json généré, SHA256SUMS ; expiration annoncée le 11/12/2026 à 14:27 UTC. Récupérer le lockfile et le versionner avant de passer à npm ci ; ne pas assimiler cet artefact temporaire à une release stable.
- Preview 0.0.1 : identifiant provisoire com.superwebium.goprosmartshot.preview, versionCode 1, signature de test. La signature durable, les releases, l'updater et le rollback ne sont pas implémentés. La compatibilité de mises à jour avec le futur identifiant n'est pas garantie.

### Matériel et prochaine étape
- HERO11 Black de référence ; Redmi Note 13 personnel pour les essais, car le Fairphone professionnel interdit les APK externes. Respecter cette politique, sans contournement. Pas de publication Play Store prévue actuellement.
- Installer le ZIP décompressé sur le Redmi, vérifier lancement hors ligne, rendu, navigation, trois actions simulées, relever Android/HyperOS et anomalies. Aucun résultat d'installation ou de test caméra n'est encore confirmé.
- Ensuite figer le build reproductible, établir l'identité définitive com.superwebium.goprosmartshot et la signature durable, valider mises à jour/rollback selon README, puis réintroduire progressivement BLE, appairage Labs, Wi-Fi, transfert JPEG/EXIF, capacités, calibration et rafale. Tester chaque étape séparément.
- Distribution publique éventuelle, pas un objectif actuel ; architecture multi-modèle, aucune promesse de compatibilité avant validation matérielle.

## Règle de tenue du journal
Après chaque changement significatif, ajouter une entrée datée : objectif, décision et justification technique concise, alternatives écartées et pourquoi, fichiers/branche/commit ou PR, commandes/tests exécutés et résultats observés, limites, prochaine étape. Ajouter aux commentaires de code les invariants, unités, hypothèses, contraintes matérielles et comportements non évidents ; ne pas commenter mécaniquement chaque ligne. Ne jamais stocker de secret, clé de signature, jeton ou donnée personnelle inutile. Toute hypothèse non testée reste explicitement une hypothèse. Garder le README, ce journal et AGENTS.md cohérents ; ne pas dépendre d'un historique de chat.
