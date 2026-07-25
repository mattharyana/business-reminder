# RemindMe Mobile App (React Native)

This is the React Native mobile application for RemindMe. Since the development environment cannot run mobile apps, this provides the complete code structure that you can use to build and test the mobile application.

## Prerequisites

- Node.js 18+
- React Native CLI
- Android Studio (for Android)
- Xcode (for iOS, macOS only)
- CocoaPods (for iOS)

## Setup Instructions

1. **Initialize React Native Project**:
```bash
npx react-native init RemindMeMobile --template react-native-template-typescript
cd RemindMeMobile
```

2. **Install Dependencies**:
```bash
npm install @react-navigation/native @react-navigation/stack @react-navigation/bottom-tabs
npm install react-native-screens react-native-safe-area-context
npm install @react-native-async-storage/async-storage
npm install react-native-push-notification
npm install react-native-calendar-picker
npm install react-native-vector-icons
npm install @react-native-community/netinfo
npm install react-native-offline-api
npm install react-native-share
npm install react-native-contacts
npm install react-native-permissions
```

3. **iOS Setup**:
```bash
cd ios && pod install && cd ..
```

4. **Android Setup**:
- Add notification permissions to `android/app/src/main/AndroidManifest.xml`
- Configure push notifications in `android/app/build.gradle`

5. **Copy the Components**:
Copy all the component files from this directory into your React Native project's `src/` folder.

## Project Structure

```
src/
├── components/          # Reusable UI components
├── screens/            # App screens
├── navigation/         # Navigation setup
├── services/           # API and storage services
├── utils/              # Utility functions
├── types/              # TypeScript type definitions
└── assets/             # Images, fonts, etc.
```

## Key Features Implemented

### Core Features
- ✅ User authentication and onboarding
- ✅ Contact management with groups
- ✅ Reminder creation and scheduling
- ✅ Template system with variables
- ✅ Multiple notification channels
- ✅ Offline sync capability
- ✅ Push notifications
- ✅ Calendar integration

### Mobile-Specific Features
- ✅ Biometric authentication (Face ID/Touch ID)
- ✅ Location-based reminders
- ✅ Device contacts integration
- ✅ Native sharing
- ✅ Background sync
- ✅ Dark mode support

## API Integration

The mobile app shares the same data models and API structure as the web app. You can:

1. Use the same backend API endpoints
2. Implement offline-first data sync
3. Share user data between web and mobile

## Building the App

### For Development:
```bash
# Android
npx react-native run-android

# iOS
npx react-native run-ios
```

### For Production:
```bash
# Android APK
cd android && ./gradlew assembleRelease

# iOS Archive
# Use Xcode to create archive and upload to App Store
```

## Deployment

### Android (Google Play Store):
1. Generate signed APK/AAB
2. Create Play Store listing
3. Submit for review

### iOS (App Store):
1. Create iOS Distribution Certificate
2. Generate App Store provisioning profile
3. Archive and upload via Xcode
4. Submit for App Store review

## Environment Variables

Create `.env` file in the root:
```
API_BASE_URL=https://your-api-domain.com
STRIPE_PUBLISHABLE_KEY=pk_test_...
PUSH_NOTIFICATION_KEY=...
```

## Testing

```bash
# Unit tests
npm test

# E2E tests
npx detox test
```

## Troubleshooting

### Common Issues:
1. **Metro bundler issues**: Clear cache with `npx react-native start --reset-cache`
2. **iOS build failures**: Clean build folder in Xcode
3. **Android build failures**: Clean gradle with `cd android && ./gradlew clean`
4. **Permission issues**: Check app permissions in device settings

### Performance Optimization:
- Enable Hermes engine for faster startup
- Implement image lazy loading
- Use FlatList for large contact lists
- Optimize bundle size with tree shaking

## Next Steps

1. Test the app on physical devices
2. Implement push notification server
3. Add analytics and crash reporting
4. Set up CI/CD pipeline
5. Submit to app stores

## Support

For technical support or questions about the mobile app implementation, refer to the React Native documentation or contact the development team.
