# SmartShot — assistant photo running pour GoPro

Fork indépendant de RS-R Remote, destiné à la photographie sportive sur Android, en priorité avec la HERO11 Black. Le projet ne vise pas à reproduire une télécommande généraliste : le code amont sert de référence et de source de briques de communication réutilisables.

## Reprise du développement

Le [journal de reprise SmartShot](./SMARTSHOT-HANDOFF.md) centralise l'état vérifié, les branches, les décisions techniques, la compilation et les prochaines étapes. Les consignes de documentation pour les contributeurs humains et IA figurent dans [AGENTS.md](./AGENTS.md). Les maintenir à jour à chaque évolution significative.

## Expérience cible

En une à deux minutes sur le terrain : allumer et positionner la caméra, ouvrir l'application, se reconnecter, choisir un rendu (mémorisé), calibrer, puis déclencher une rafale de 60 photos en 6 secondes après un retardateur de 10 secondes.

- **Calibration rapide** : une photo JPEG de mesure, analyse locale puis application des réglages. Objectif indicatif : 5–10 s.
- **Calibration avancée** : 2 à 4 photos au maximum, avec contrôle de l'exposition après chaque ajustement, arrêt anticipé et budget de temps indicatif de 20 s.
- **Rendu** : Figé (1/500–1/1000 s), Dynamique (1/125–1/250 s), Artistique (1/30–1/60 s). Vitesses cibles, pas garanties par le matériel. Garder le dernier choix.
- **Rafale** : décompte 10 s, puis 60/6 s si réellement disponible. Relancer sans recalibrer tant que la scène et la connexion restent stables.
- **Balance des blancs** : automatique en rapide ; en avancé, estimation de dominante seulement si une référence neutre ou une estimation fiable existe, sinon conserver Auto. Fixer la température si supportée et pertinente.
- **Retour utilisateur** : état de connexion, calibration en cours, prêt, compromis (flou/bruit/exposition), erreur explicite, annulation. Aucun réglage manuel obligatoire.

- **Association Bluetooth sans écran arrière (MVP)** : dans Paramètres → Connexion GoPro → Appairage par QR code (GoPro Labs), afficher hors ligne un QR code fixe valide encodant exactement `!PA` (sans guillemets ni saut de ligne), noir sur blanc avec marge de sécurité, accessible même si aucune caméra n'est connectée. Indiquer que le firmware GoPro Labs doit déjà être installé. Sur cet écran, sous le QR code, afficher un lien « Comment installer GoPro Labs ? » vers le [guide officiel d'installation](https://gopro.github.io/labs/install/) et un lien « Télécharger le firmware pour ma GoPro » vers la [liste officielle des modèles et téléchargements](https://gopro.github.io/labs/). Expliquer que Labs est un firmware officiel expérimental de GoPro, nécessaire pour l'appairage par QR code mais pas pour l'appairage Bluetooth classique. L'utilisateur choisit le firmware correspondant exactement à son modèle et suit les instructions de GoPro (microSD, batterie suffisamment chargée, installation manuelle). Ne pas embarquer ni installer automatiquement le firmware ; ouvrir les liens dans le navigateur, avec une courte aide locale si Internet est indisponible. Allumer la caméra, viser le QR code avec son objectif, puis confirmer immédiatement si demandé par trois pressions rapides sur le bouton physique de déclenchement (Shutter), selon modèle/firmware. Revenir ensuite à la recherche BLE et sélectionner la caméra ; ne pas présenter le scan QR comme une association déjà terminée. Ne pas réinitialiser la caméra ni effacer les associations existantes automatiquement. Prévoir un message d'aide en cas d'échec et tester le parcours de bout en bout sur la HERO11 sans écran arrière avant validation. Références : [GoPro Labs](https://github.com/gopro/labs), [appairage HERO11](https://github.com/gopro/labs/discussions/865), [confirmation physique](https://github.com/gopro/labs/discussions/713).

## Architecture et limites

Conserver React Native/Expo et TypeScript pour le moment. Isoler le code SmartShot dans `src/smartshot/` : adaptateur caméra (BLE, Wi-Fi, API média), analyse JPEG/EXIF, moteur d'exposition pur, orchestration de calibration, interface dédiée et préférences locales. Ne pas coupler ces modules aux menus, fonctions vidéo, multicaméra ni achats intégrés de l'application d'origine. Les modules hérités restent disponibles comme référence pendant la migration ; aucune suppression prématurée.

- Lire les capacités **réelles** selon modèle, firmware et mode, puis relire les réglages appliqués. Ne jamais assimiler une valeur présente dans les métadonnées du fork à une capacité confirmée sur la HERO11.
- Utiliser une photo de mesure et ses EXIF réels ; analyser l'histogramme de luminance et la zone où le coureur doit passer. Une photo JPEG a déjà subi un traitement tonal : calibrer les seuils sur des essais, éviter les conclusions absolues.
- Identifier la nouvelle photo par comparaison des listes de médias avant/après, puis la télécharger via HTTP sur le Wi-Fi de la GoPro. Ne pas supprimer les images de la carte automatiquement.
- Préférer la vitesse cible puis ajuster ISO et exposition ; utiliser uniquement les valeurs acceptées et signaler les compromis. Si l'obturation est automatique en rafale, ne pas prétendre imposer une vitesse.
- Valider séparément JPEG/RAW et 60/6 s, minuterie native, transfert, balance des blancs, scintillement des éclairages artificiels et passage photo unique → rafale. Si le minuteur doit être géré côté téléphone, garder l'application au premier plan et permettre l'annulation.
- Télécommande de poignet : expérimental, hors MVP ; tester le transfert du contrôle entre application et télécommande sans supposer leur coexistence.
- Fonctionnement local, hors ligne, sans agent IA, sans compte ni abonnement requis pour SmartShot. Identifiant Android distinct : `com.superwebium.goprosmartshot`.

## Priorités de réalisation

1. [ ] Protocole de test HERO11 : appairage QR GoPro Labs sans écran arrière, connexion, déclenchement, liste et téléchargement du JPEG, EXIF, capacités photo et rafale.
2. [ ] Moteur de calibration local et tests unitaires sur cas jour/nuit, histogrammes, bruit et limites.
3. [ ] Orchestration : calibration rapide puis avancée, vérification des réglages, reprise et annulation.
4. [ ] Interface running minimaliste et mémorisation du rendu.
5. [ ] Retardateur et rafale, essais réels de latence et de netteté.
6. [ ] Balance des blancs avancée et tests éclairages de piste.
7. [ ] APK Android autonome et reproductible, signature pérenne, publication GitHub et validation du parcours mise à jour/rollback (prototype Android 0.0.1 compilé sur une branche dédiée ; installation, signature durable et distribution à valider).
8. [ ] Télécommande : étude expérimentale après validation du MVP.

## Développement, distribution de test et retour arrière

Objectif immédiat : usage personnel sur Android avec la HERO11 Black, sans objectif de publication sur les stores ni de validation iOS. Conserver l'architecture multi-modèle et ne pas inscrire en dur les particularités du téléphone ou de la caméra.

- **CI Android** : rétablir d'abord la compilation existante, puis automatiser les contrôles et la génération d'un APK de test signé via GitHub Actions pour chaque version de test publiée (tag ou déclenchement manuel). Conserver les APK installables dans les GitHub Releases, associés au commit source, aux notes de version et à leur SHA-256. Distinguer versions de test et versions explicitement validées sur le terrain.
- **Identité et signature** : conserver l'identifiant Android `com.superwebium.goprosmartshot`, une clé de signature durable dédiée aux builds de test, sauvegardée hors dépôt, et un `versionCode` strictement croissant pour toute publication, y compris un rollback. Stocker les secrets de signature de manière protégée dans GitHub Actions ; aucun secret dans le code. Anticiper la stratégie de signature si une distribution publique est envisagée ultérieurement.
- **Mise à jour intégrée** : dans Paramètres → Mises à jour, afficher la version installée, la dernière version disponible et ses notes ; vérifier au démarrage si Internet est disponible, sans bloquer la prise de vue, et proposer le téléchargement depuis les releases officielles du projet après accord utilisateur. Vérifier l'intégrité et l'origine du paquet, puis ouvrir l'installateur Android (autorisation de cette source et confirmation utilisateur selon Android). Aucune installation silencieuse ; aucune mise à jour pendant une prise de vue. Si le dépôt est privé, prévoir un accès autorisé sans embarquer de jeton GitHub dans l'APK.
- **Rollback** : identifier un tag stable, reconstruire le code de ce tag avec un `versionCode` supérieur à toute version de test publiée (même identifiant, même signature), et publier une nouvelle release de secours indiquant le tag restauré. L'installer comme une mise à jour classique, depuis l'application si elle fonctionne ou directement depuis GitHub si elle ne démarre plus. Ne pas promettre que les anciens APK peuvent être réinstallés par-dessus une version plus récente.
- **Préservation des données** : conserver autant que possible préférences et associations ; versionner le schéma de stockage, prévoir sauvegarde/export local et migrations compatibles avec le retour arrière, tester la restauration avant de déclarer le rollback opérationnel. Ne jamais effacer les données automatiquement.
- **Expo Updates** : piste facultative ultérieure pour les changements JavaScript compatibles avec le runtime natif, avec canal et mécanisme de récupération adaptés ; pas de dépendance à un abonnement ni à un service OTA pour les premières versions. Les changements natifs nécessitent un nouvel APK.

Valider la chaîne complète sur le téléphone : première installation, mise à jour signée sans désinstallation, conservation des données, rollback avec versionCode supérieur et récupération si l'application ne démarre plus. La photographie doit rester utilisable hors ligne.

## Fonctionnalités expérimentales (hors MVP)

- **Déclenchement automatique sur mouvement — priorité haute (première expérimentation après le MVP)** : après calibration, proposer le choix entre retardateur classique et surveillance du flux de prévisualisation Wi-Fi. Prévoir 10 secondes d'armement, puis détecter localement un mouvement significatif par comparaison d'images successives, avec seuil de sensibilité et zone de déclenchement facultative pour limiter les faux positifs. Déclencher une rafale 60 photos/6 s si ce mode est disponible. Prévoir annulation, délai maximal d'attente et désarmement après la rafale. Valider l'accès aux images décodées du live preview, sa compatibilité avec le mode photo/rafale, les délais de détection et de déclenchement de bout en bout, et les faux positifs (éclairage artificiel, végétation, mouvements de caméra). Aucune IA ni connexion Internet nécessaire pour le premier prototype. À tester avant le tri automatique des rafales.

- **Aide facultative au tri des rafales** : proposer une présélection locale à partir de la présence du coureur, du cadrage, de l'exposition, de la posture et de la netteté relative au rendu choisi (figé, dynamique, artistique). Tester la récupération de miniatures avant l'analyse en pleine résolution. Le classement est une suggestion technique, pas un jugement artistique : ne jamais masquer ni supprimer automatiquement une image, conserver l'accès à la rafale complète et permettre de désactiver le tri. Le choix final reste celui du photographe. À évaluer après validation du MVP.

- **Light painting photographique / pose longue — priorité basse, hors MVP** : mode indépendant de la rafale, à explorer à long terme sans retarder les autres fonctionnalités. Calibrer la lumière ambiante et proposer une sensibilité ISO adaptée à la durée de dessin lumineux choisie, dans les limites du mode photo nocturne réellement accessible à distance. Prévoir retardateur, signaux sonores de début et de fin de pose (sous réserve de la latence et du retour d'état disponibles), tentatives répétées facultatives et analyse de la première photo réelle pour suggérer des ajustements d'exposition ou de hautes lumières. La calibration ambiante ne permet pas de prédire la luminosité du dessin ; préserver le choix artistique du photographe. Valider le pilotage des poses longues sur la HERO11 Black avant toute implémentation.

État au 27/11/2026 : conception définie ; moteur d'exposition initial sur `smartshot/mvp` et `smartshot/android-preview`. APK du prototype simulé compilé avec succès sur `smartshot/android-preview` ([exécution CI](https://github.com/superwebium/rsr-remote-react-native/actions/runs/46015066160)). Installation sur le Redmi Note 13 et validation caméra non confirmées. Le prototype n'est pas le MVP photographique. Voir le journal de reprise pour l'état détaillé.

## Licence et origine

Projet indépendant, non affilié à GoPro. Code amont : [RS-R Remote](https://github.com/aroooy/rsr-remote-react-native), sous licence MIT. Conserver le fichier [LICENSE](./LICENSE) et les mentions de copyright des portions réutilisées. Documentation amont conservée ci-dessous pour référence.

---

# RS-R Remote

RS-R Remote is an open-source, high-performance React Native (Expo) mobile application designed for remote control of GoPro® cameras over Bluetooth Low Energy (BLE) and Wi-Fi.

---

## 🌟 Key Features

- **BLE Low-Power Remote Control**: Connect, power on/off, trigger shutter/recording, and switch modes over BLE.
- **Model Capability Auto-Detection**: Dynamic UI rendering and setting constraint resolution tailored to specific GoPro models (HERO9, HERO10, HERO11, HERO11 Mini, HERO12, HERO13, MAX).
- **Wi-Fi Live Preview**: Real-time camera preview streaming via Wi-Fi and UDP/RTSP (`react-native-vlc-media-player`).
- **Custom Presets & System Settings**: Create, edit, and apply custom presets and synchronize system settings (clock, LED, sound, etc.).
- **Multi-Camera Control**: Simultaneous batch commands (power off all, start/stop recording all) for multiple paired cameras.
- **Robust Background Monitoring**: Connection status monitoring and notifications powered by native foreground services.
- **Multilingual Support**: Available in 10 languages (English, 日本語, Español, Français, Deutsch, Italiano, Português, 한국어, 简体中文, 繁體中文).

---

## 🛠 Tech Stack

- **Framework**: React Native / Expo (SDK 56)
- **Language**: TypeScript
- **State Management**: Zustand
- **Local Database / Storage**: `expo-sqlite`
- **Native Modules**: `react-native-ble-plx`, `react-native-wifi-reborn`, `react-native-vlc-media-player`, `@notifee/react-native`
- **Testing & Quality Assurance**: Vitest, TypeScript (`tsc`), Madge (Circular Dependency Detection), Prettier

---

## 🚀 Getting Started

### Download

Available on the **App Store** and **Google Play Store**:

- 🍎 [App Store](https://apps.apple.com/jp/app/rsr-ble-remote-for-gopro/id1625036730)
- 🤖 [Google Play](https://play.google.com/store/apps/details?id=jp.co.rs_r.rsrremote)

---

### Prerequisites

- Node.js (v18 or higher recommended)
- npm / npx
- iOS (Xcode) / Android (Android Studio & SDK) development environment for physical device testing

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/aroooy/rsr-remote-react-native.git
   cd rsr-remote-react-native
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up build configuration:**
   Copy `eas.json.example` to `eas.json` (used for EAS Build / Local Build configurations):
   ```bash
   cp eas.json.example eas.json
   ```

### Running Locally

- **Start Metro Bundler:**
  ```bash
  npx expo start -c
  ```
- **Run on Physical Android Device:**
  ```bash
  npx expo run:android --device
  ```
- **Run on Physical iOS Device:**
  ```bash
  npx expo run:ios --device
  ```

---

## 🧪 Testing & Code Quality

Maintain code quality and verify integrity using the built-in commands:

```bash
# Run unit tests
npm test

# Run TypeScript validation
npx tsc --noEmit

# Check for circular imports
npm run check:cycles

# Check for remaining debug logs
npm run check:debug-logs

# Check code formatting
npm run format:check
```

---

## 📚 Technical Documentation

Detailed architecture blueprints, model resolver guides, and build instructions are located in the [`docs/`](./docs/README.md) directory:

- [System Overview](./docs/architecture/01_system-overview.md)
- [BLE Communication Specification](./docs/architecture/03_ble-communication.md)
- [Wi-Fi & Streaming Architecture](./docs/architecture/02_wifi-and-streaming.md)
- [Model Implementation Guide](./docs/guides/02_model-implementation-guide.md)

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](./LICENSE) file for details.

---

## ⚠️ Disclaimer / 免責事項

GOPRO, HERO, and their respective logos are trademarks or registered trademarks of GoPro, Inc. in the United States and other countries.

This application is an independent third-party open-source project and is **not** affiliated with, authorized, maintained, sponsored, or endorsed by GoPro, Inc. or any of its affiliates or subsidiaries.

---

GOPRO、HERO、およびそれぞれのロゴは、GoPro, Inc. の米国およびその他の国における商標または登録商標です。  
本アプリケーションは独立したサードパーティ製のオープンソースプロジェクトであり、GoPro, Inc. およびその関連会社とは一切関係ありません。
