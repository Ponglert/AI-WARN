//https://docs.nativebase.io/
npm install react-native-web@0.17.1 native-base react-native-svg@12.1.1 react-native-safe-area-context@3.3.2
npm install @react-navigation/native --save
npm install --save react-native-gesture-handler
npm install --save react-native-screens
npm install @react-navigation/native-stack --save
npm install @react-navigation/bottom-tabs --save
npm install @react-navigation/stack --save
npm install moment --save
npm install @react-native-async-storage/async-storage --save

npm install react-native-vector-icons --save
npm i --save-dev @types/react-native-vector-icons
  Solve icons not showing up - React Native Vector Icons
  1. go to android/app/build.gradle
  2. add apply from:("../../node_modules/react-native-vector-icons/fonts.gradle");

npm install react-native-geolocation-service --save
npm install --save react-native-geocoding
npm install react-native-maps
  1. go to android/app/src/main/AndroidManifest.xml
  2.
  <meta-data
  android:name="com.google.android.geo.API_KEY"
  android:value="Replace this with your API key"/>


npm install --save react-native-permissions
  for Andriod go to android/app/src/main/AndroidManifest.xml
  <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
  <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
  <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
  <uses-permission android:name="android.permission.ACCESS_BACKGROUND_LOCATION" />
  <uses-permission android:name="android.permission.CAMERA" /> 
  <uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />
  <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
  <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
  for IOS see to https://github.com/zoontek/react-native-permissions
  add to package.json
  "reactNativePermissionsIOS": [
    "AppTrackingTransparency",
    "BluetoothPeripheral",
    "Calendars",
    "Camera",
    "Contacts",
    "FaceID",
    "LocationAccuracy",
    "LocationAlways",
    "LocationWhenInUse",
    "MediaLibrary",
    "Microphone",
    "Motion",
    "Notifications",
    "PhotoLibrary",
    "PhotoLibraryAddOnly",
    "Reminders",
    "Siri",
    "SpeechRecognition",
    "StoreKit"
  ]
npm install react-native-exit-app --save
npm install --save @react-native-community/netinfo
npm install @react-native-community/datetimepicker --save

npm install --save react-native-background-actions
go to android/app/src/main/AndroidManifest.xml
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
<uses-permission android:name="android.permission.WAKE_LOCK" />
<application ... >
          ...
          <service android:name="com.asterinet.react.bgactions.RNBackgroundActionsTask" />
</application>

npm install --save react-native-push-notification
npm i --save-dev @types/react-native-push-notification
https://github.com/zo0r/react-native-push-notification

go to android/app/src/main/AndroidManifest.xml
        <uses-permission android:name="android.permission.VIBRATE" />
        <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED"/>
        <uses-permission android:name="android.permission.POST_NOTIFICATIONS"/> 

        <!-- Change the value to true to enable pop-up for in foreground on receiving remote notifications (for prevent duplicating while showing local notifications set this to false) -->
        <meta-data  android:name="com.dieam.reactnativepushnotification.notification_foreground"
                    android:value="false"/>
        <!-- Change the resource name to your App's accent color - or any other color you want -->
        <meta-data  android:name="com.dieam.reactnativepushnotification.notification_color"
                    android:resource="@color/white"/> <!-- or @android:color/{name} to use a standard color -->

        <receiver android:name="com.dieam.reactnativepushnotification.modules.RNPushNotificationActions"  />
        <receiver android:name="com.dieam.reactnativepushnotification.modules.RNPushNotificationPublisher" />
        <receiver android:name="com.dieam.reactnativepushnotification.modules.RNPushNotificationBootEventReceiver" android:exported="false">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
                <action android:name="android.intent.action.QUICKBOOT_POWERON" />
                <action android:name="com.htc.intent.action.QUICKBOOT_POWERON"/>
            </intent-filter>
        </receiver>

        <service
            android:name="com.dieam.reactnativepushnotification.modules.RNPushNotificationListenerService"
            android:exported="false" >
            <intent-filter>
                <action android:name="com.google.firebase.MESSAGING_EVENT" />
            </intent-filter>
        </service>

go to index.js
import PushNotification from "react-native-push-notification";
PushNotification.configure({
    onNotification: function (notification) {
        console.log("NOTIFICATION:", notification);
    },
    requestPermissions: Platform.OS === 'ios'
});

Change App Icon in React Native
https://aboutreact.com/react-native-change-app-icon/
https://www.appicon.co/

npm install react-native-image-picker --save
npm i megamaxs1234/react-native-image-slider-box

fix fetch api error 
for Andriod go to android/app/src/main/AndroidManifest.xml 
android:usesCleartextTraffic="true" 

npm install react-native-sound --save
npm install react-native-phone-call
for Andriod go to android/app/src/main/AndroidManifest.xml 
<queries>
      <intent>
        <action android:name="android.intent.action.DIAL" />
      </intent>
</queries>


Generating APK
https://reactnative.dev/docs/signed-apk-android
Generating a signing key
keytool -genkeypair -v -storetype PKCS12 -keystore aitripapk.keystore -alias aitripapk -keyalg RSA -keysize 2048 -validity 10000

Setting up gradle variables
MYAPP_RELEASE_STORE_FILE=aitripapk.keystore
MYAPP_RELEASE_KEY_ALIAS=aitripapk
MYAPP_RELEASE_STORE_PASSWORD=masterx0
MYAPP_RELEASE_KEY_PASSWORD=masterx0

for window
cd android
gradlew clean
gradlew bundleRelease
gradlew assembleRelease

for Mac
cd android
./gradlew clean
./gradlew bundleRelease

npx react-native run-android --mode=release

fix Duplicate resources 
app this code to /node_modules/react-native/react.gradle at right after the doFirst block
doFirst { ... }
doLast {
               def moveFunc = { resSuffix ->
                File originalDir = file("$buildDir/generated/res/react/release/drawable-${resSuffix}");
                if (originalDir.exists()) {
                    File destDir = file("$buildDir/../src/main/res/drawable-${resSuffix}");
                    ant.move(file: originalDir, tofile: destDir);
                    }
                }
                moveFunc.curry("ldpi").call()
                moveFunc.curry("mdpi").call()
                moveFunc.curry("hdpi").call()
                moveFunc.curry("xhdpi").call()
                moveFunc.curry("xxhdpi").call()
                moveFunc.curry("xxxhdpi").call()
}

How to use App detection in android wear app of React-native-android
https://stackoverflow.com/questions/69564668/how-to-use-app-detection-in-android-wear-app-of-react-native-android?fbclid=IwAR31ONWHyssm-MueU2qTtspcv40EaScJyKQSZ8YS6-HcyK1aEZPsdzmCjhA




