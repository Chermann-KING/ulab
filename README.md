# Ulab - Application d'enregistrement d'écran

Ulab est une application Android de haute qualité permettant d'enregistrer l'écran, de capturer des screenshots et de gérer vos enregistrements avec facilité.

## Fonctionnalités principales

### Enregistrement vidéo
- Enregistrement audio haute qualité avec codec M4A
- Paramètres de qualité configurables (basse, moyenne, haute, ultra)
- Arrêt automatique après une durée maximale définie
- Sélection audio système et microphone
- Support de plusieurs fréquences d'images (30 fps, 60 fps)

### Capture de screenshots
- Capture native d'écran via l'API ScreenCapture
- Format JPEG avec métadonnées
- Sauvegarde automatique en galerie

### Gestion des paramètres
- Interface conviviale pour configurer tous les paramètres
- Persistance automatique en base de données
- Réinitialisation aux valeurs par défaut
- Affichage de l'espace disque utilisé

### Galerie
- Grille de visualisation avec pagination
- Filtrage par type (vidéos, screenshots, favoris)
- Gestion des favoris
- Suppression avec libération d'espace disque
- Nettoyage des fichiers orphelins

### Gestion des erreurs
- Gestion robuste des exceptions avec Error Boundary
- Messages d'erreur clairs et utiles
- Récupération gracieuse des erreurs
- Demande de permissions au démarrage

## Prérequis

- Node.js v18+ et npm
- Expo CLI: `npm install -g expo-cli`
- EAS CLI: `npm install -g eas-cli`
- Compte Expo configuré
- Téléphone Android avec mode développeur activé

## Installation

```bash
# Cloner et entrer dans le répertoire
cd recorder-app

# Installer les dépendances
npm install

# Se connecter à Expo
eas login
```

## Construction et déploiement

### Build de développement (recommandé pour tester)

```bash
eas build --platform android --profile preview
```

Cette commande crée un APK compatible avec toutes les fonctionnalités natives (enregistrement complet, screenshots, etc.). Le build prend généralement 5-10 minutes.

### Installation sur votre téléphone

1. Attendez que le build soit terminé
2. Cliquez sur le lien de téléchargement fourni
3. Transférez l'APK vers votre téléphone
4. Ouvrez l'APK pour installer l'application
5. Vous devrez peut-être activer l'installation depuis sources inconnues dans Paramètres > Sécurité

### Exécution en développement

Pour tester rapidement avec Expo Go:

```bash
npm start
```

**Note**: Expo Go a des limitations - la capture d'écran ne fonctionnera pas. Utilisez un build de développement pour les tests complets.

## Utilisation

### Enregistrement vidéo
1. Ouvrez l'application
2. Vérifiez que vous êtes en mode "Vidéo"
3. Appuyez sur le bouton d'enregistrement
4. L'enregistrement démarre avec un timer
5. Appuyez sur le bouton d'arrêt pour terminer
6. La vidéo est automatiquement sauvegardée

### Capture de screenshots
1. Basculez en mode "Screenshot"
2. Appuyez sur le bouton de capture
3. Le screenshot est immédiatement sauvegardé

### Paramètres
1. Ouvrez l'écran des paramètres (icône roue)
2. Ajustez:
   - **Qualité**: Impact la taille du fichier et la qualité
   - **Audio système**: Enregistre le son de l'appareil
   - **Microphone**: Enregistre votre voix
   - **Durée maximale**: Arrêt automatique après X secondes
3. Les modifications sont sauvegardées automatiquement

### Galerie
1. Ouvrez la Galerie depuis l'écran d'accueil
2. Filtrez par type si nécessaire
3. Appuyez long sur un enregistrement pour:
   - L'ajouter/retirer des favoris
   - Le supprimer

## Architecture technique

### Stack technologique
- **React Native 0.76** avec React 19
- **Expo SDK 54** pour accès aux APIs natives
- **TypeScript** pour la sécurité des types
- **expo-router** pour la navigation
- **expo-av** pour l'enregistrement audio
- **expo-sqlite** pour la base de données locale
- **React Context API** pour la gestion d'état global

### Structure du projet

```
ScreenRecorder/
├── app/                    # Navigation et layout principal
├── screens/                # Écrans principaux (Home, Settings, Gallery)
├── components/             # Composants réutilisables
├── services/               # Logique métier (Recording, Database, Permissions)
├── context/                # État global (Settings)
├── types/                  # Définitions TypeScript
└── theme/                  # Design tokens et styles
```

### Services principaux

**RecordingService**: Gère tout ce qui concerne l'enregistrement (vidéo, audio, screenshots)

**DatabaseService**: Accès à la base de données SQLite pour les enregistrements et paramètres

**PermissionService**: Gestion des permissions de l'appareil

**SettingsContext**: État global des paramètres avec persistance automatique

## Configuration des paramètres

Les paramètres par défaut sont:
- Qualité: Haute
- Audio système: Activé
- Microphone: Activé
- Durée maximale: 300 secondes (5 minutes)
- Fréquence d'images: 30 fps

Vous pouvez modifier ces paramètres à tout moment depuis l'écran des paramètres.

## Stockage des fichiers

Les enregistrements sont stockés dans:
```
/Documents/Ulab/
├── video_1234567890.m4a       (piste audio)
├── video_1234567890.json      (métadonnées)
└── screenshot_1234567890.png  (capture d'écran)
```

Chaque enregistrement vidéo comprend:
- Un fichier audio M4A
- Un fichier JSON avec les métadonnées (durée, qualité, format, etc.)

## Dépannage

### L'app se ferme au démarrage
- Vérifiez que vous utilisez un **build de développement** (pas Expo Go)
- Consultez les logs: `adb logcat | grep ReactNative`

### L'enregistrement ne fonctionne pas
- Vérifiez les permissions: Paramètres > Apps > Ulab > Permissions
- Assurez-vous d'avoir suffisamment d'espace disque (minimum 100 MB)
- Vérifiez que vous avez accepté les permissions au démarrage

### Les screenshots ne fonctionnent pas
- Nécessite un **build de développement** (pas Expo Go)
- Activez la permission "Gestion d'écran" dans les paramètres

### Problèmes de permissions
Accordez manuellement les permissions:
1. Ouvrez Paramètres
2. Allez à Apps > Ulab > Permissions
3. Accordez:
   - Microphone (pour l'audio)
   - Fichiers audio (pour la sauvegarde)
   - Gestion d'écran (pour les screenshots)

## Taille des fichiers selon la qualité

- **Basse**: ~500 KB/minute
- **Moyenne**: ~2 MB/minute
- **Haute**: ~5 MB/minute
- **Ultra**: ~10 MB/minute

## Améliorations futures

Après le MVP, les fonctionnalités suivantes pourraient être ajoutées:
- Lecture vidéo intégrée
- Synchronisation cloud
- Partage via messaging/email
- Édition basique (découpe, montage)
- Support multilingue (actuellement français)
- Statistiques d'utilisation

## Support

Si vous rencontrez des problèmes:

1. Vérifiez que toutes les permissions sont accordées
2. Assurez-vous d'avoir suffisamment d'espace disque
3. Essayez de redémarrer l'application
4. Consultez les logs avec: `adb logcat`
5. Réinitialiser les paramètres peut résoudre certains problèmes

## Ressources utiles

- [Documentation Expo](https://docs.expo.dev)
- [Documentation React Native](https://reactnative.dev)
- [EAS Build Guide](https://docs.expo.dev/build/introduction/)
- [Android Developer Docs](https://developer.android.com/)

## Licence

Propriétaire - Tous droits réservés

## Notes importantes

- **Build de développement requis** pour les fonctionnalités complètes
- **Espace disque minimum**: 100 MB recommandé
- **Permissions système**: Microphone, Audio, Gestion d'écran (pour screenshots)
- **Base de données**: Données stockées localement, pas de serveur
- **Langage**: Interface entièrement en français

---

**Ulab v1.0.0** - Application d'enregistrement d'écran haute performance pour Android
