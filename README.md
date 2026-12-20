# AI-WARN (AIOTour)

แอปพลิเคชันมือถือ (Android) สำหรับนักท่องเที่ยวในจังหวัดอุบลราชธานี ทำงานคู่กับนาฬิกาอัจฉริยะ (Wear OS) เพื่อติดตามสุขภาพระหว่างเที่ยว แจ้งเตือนเมื่อพบภาวะผิดปกติ เช่น ภาวะลมแดด (Heatstroke) และช่วยติดต่อโรงพยาบาลที่ใกล้ที่สุดในกรณีฉุกเฉิน

พัฒนาด้วย **React Native 0.71** เชื่อมต่อกับ **Backend PHP + MySQL**

---

## ความสามารถหลัก

| หน้าจอ | รายละเอียด |
|---|---|
| **SignIn / SignUp / ForgetPass** | สมัครสมาชิก เข้าสู่ระบบ และขอรีเซ็ตรหัสผ่าน |
| **PlaceList / PlaceDetail** | รายการสถานที่ท่องเที่ยว ร้านอาหาร ร้านค้า โรงพยาบาล พร้อมรายละเอียดและรูปภาพ |
| **Healthy** | แสดงอัตราการเต้นหัวใจ จำนวนก้าว แคลอรี่ อุณหภูมิและความชื้นของอากาศ สถานะสุขภาพ และปุ่มโทรขอความช่วยเหลือ |
| **DirectGmap** | แผนที่ Google Maps และนำทางไปยังสถานที่ |
| **Profile / ProfileEdit / ChangePass / Aboutapp** | จัดการข้อมูลผู้ใช้ เปลี่ยนรหัสผ่าน และข้อมูลเกี่ยวกับแอป |

ระบบเบื้องหลัง
- รับข้อมูลจากนาฬิกา Wear OS ผ่าน Native Module (`WearCommunicationModule.java`)
- ทำงานเบื้องหลังด้วย `react-native-background-actions` เพื่อส่งข้อมูลสุขภาพและตำแหน่งขึ้นเซิร์ฟเวอร์เป็นระยะ
- แจ้งเตือนในเครื่องด้วย `react-native-push-notification`
- ดึงข้อมูลพยากรณ์อากาศรายชั่วโมงจาก API ของกรมอุตุนิยมวิทยา (TMD)

---

## โครงสร้างโปรเจกต์

```
AIOTour/
├── App.tsx                 # Navigation หลัก + Background task + แจ้งเตือน
├── index.js                # จุดเริ่มต้นแอป + ตั้งค่า Push Notification
├── GBvalue.js              # ค่าตั้งค่ากลาง (URL ของ API, API Key, Token)
├── context.js              # React Context สำหรับสถานะการล็อกอิน
├── screens/                # หน้าจอทั้งหมดของแอป
├── assets/                 # รูปภาพและไอคอน
└── android/
    └── app/src/main/java/com/aiotour/
        ├── MainActivity.java
        ├── MainApplication.java
        ├── WearCommunicationModule.java        # รับข้อมูลจาก Wear OS
        └── WearCommunicationReactPackage.java
```

---

## สิ่งที่ต้องติดตั้งก่อน

| เครื่องมือ | เวอร์ชันที่แนะนำ |
|---|---|
| Node.js | 18.x |
| JDK | 11 หรือ 17 |
| Android Studio | พร้อม Android SDK Platform 33 และ Build-Tools 33.0.0 |
| Android Emulator หรือมือถือจริง | Android 5.0 (API 21) ขึ้นไป |

ดูวิธีตั้งค่าเครื่องได้ที่ [React Native – Environment Setup (0.71)](https://reactnative.dev/docs/0.71/environment-setup) เลือกแท็บ **React Native CLI Quickstart**

---

## การติดตั้งและรันแอป

```bash
# 1. ดาวน์โหลดโค้ด
git clone https://github.com/Ponglert/AI-WARN.git
cd AI-WARN

# 2. ติดตั้งไลบรารี (ตามเวอร์ชันใน package-lock.json)
npm ci

# 3. รันบน Android (เปิด Emulator หรือเสียบมือถือไว้ก่อน)
npm run android
```

ถ้า Metro ไม่เปิดเอง ให้เปิดอีกหน้าต่างแล้วสั่ง `npm start`

> **ใช้ `npm ci` ไม่ใช่ `npm install`**
> `npm ci` จะติดตั้งไลบรารีตรงตามเวอร์ชันที่ล็อกไว้ใน `package-lock.json` ทุกตัว ส่วน `npm install` อาจอัปเดตไลบรารีเป็นเวอร์ชันใหม่กว่า ซึ่งมักใช้กับ React Native 0.71 ไม่ได้และทำให้ build ล้มเหลว
> - `npm ci` จะลบโฟลเดอร์ `node_modules` เดิมทิ้งแล้วติดตั้งใหม่ทั้งหมด
> - ถ้าต้องการเพิ่มหรืออัปเดตไลบรารีจริง ๆ ให้ใช้ `npm install <ชื่อไลบรารี>` แล้ว commit ทั้ง `package.json` และ `package-lock.json` ขึ้นไปด้วย

---

## การตั้งค่าก่อนใช้งาน

### 1. ที่อยู่ Backend API — `GBvalue.js`

```js
UrlAPI()      { return 'http://<your-server>/aitripapp/'; }  // โฟลเดอร์ไฟล์ PHP
UrlAPIImage() { return 'http://<your-server>/'; }            // โฟลเดอร์รูปภาพ
```

> ถ้าทดสอบกับเซิร์ฟเวอร์ในเครื่อง (XAMPP) บน Android Emulator ให้ใช้ `http://10.0.2.2/...` แทน `localhost`

### 2. Google Maps API Key

ใส่ key ของคุณเองใน 2 ที่
- `android/app/src/main/AndroidManifest.xml` → `com.google.android.geo.API_KEY`
- `GBvalue.js` → `GoogleAPI()`

ขอ key ได้ที่ [Google Cloud Console](https://console.cloud.google.com/) โดยเปิดใช้ **Maps SDK for Android** และ **Geocoding API** ควรจำกัดการใช้ key ให้เฉพาะแพ็กเกจ `com.aiotour`

### 3. Token พยากรณ์อากาศ (TMD)

สมัครและขอ token ได้ที่ [data.tmd.go.th](https://data.tmd.go.th/nwpapi/) แล้วใส่ใน `GBvalue.js` → `WeatherToken()`

---

## Backend (PHP + MySQL)

Backend **ไม่ได้อยู่ใน repository นี้** ต้องติดตั้งแยกบนเว็บเซิร์ฟเวอร์ (เช่น Apache + PHP 8 + MariaDB/MySQL)

### ไฟล์ PHP ที่แอปเรียกใช้

| ไฟล์ | หน้าที่ |
|---|---|
| `userlogin.php`, `loginpage.php` | เข้าสู่ระบบ / ตรวจสอบ token |
| `reguser.php` | สมัครสมาชิก |
| `forgetuserpass.php`, `edituserpass.php` | ลืมรหัสผ่าน / เปลี่ยนรหัสผ่าน |
| `edituser.php` | แก้ไขข้อมูลผู้ใช้ |
| `getnameplace.php`, `getdetailplace.php`, `getidplace.php` | ข้อมูลสถานที่ |
| `healthupdate.php`, `gethealth.php` | ส่ง/ดึงข้อมูลสุขภาพ |
| `emghealthupdate.php` | อัปเดตสถานะฉุกเฉิน |
| `diagnosisplace.php` | หาสถานพยาบาลที่ใกล้ที่สุด |

### ตารางในฐานข้อมูล `aiotour`

| ตาราง | เก็บข้อมูล |
|---|---|
| `tb_user` | ผู้ใช้ ข้อมูลสุขภาพล่าสุด ตำแหน่ง สถานะฉุกเฉิน |
| `tb_healthlog` | ประวัติข้อมูลสุขภาพ |
| `tb_place` | สถานที่ (ท่องเที่ยว ร้านอาหาร ร้านค้า โรงพยาบาล) |
| `tb_placetype` | ประเภทสถานที่ |
| `tb_officer` | เจ้าหน้าที่ประจำสถานพยาบาล |
| `tb_admin` | ผู้ดูแลระบบ |
| `locations` | พิกัดสถานที่สำหรับแผนที่ |

---

## Build ไฟล์ APK สำหรับติดตั้งจริง

1. สร้าง keystore ของคุณเอง
   ```bash
   keytool -genkeypair -v -storetype PKCS12 -keystore android/app/my-release.keystore -alias my-key -keyalg RSA -keysize 2048 -validity 10000
   ```
2. ใส่ค่าใน `~/.gradle/gradle.properties` (ไฟล์ในเครื่องของคุณ **ไม่ใช่** ในโปรเจกต์ เพื่อไม่ให้รหัสผ่านหลุดขึ้น GitHub)
   ```properties
   MYAPP_UPLOAD_STORE_FILE=my-release.keystore
   MYAPP_UPLOAD_KEY_ALIAS=my-key
   MYAPP_UPLOAD_STORE_PASSWORD=*****
   MYAPP_UPLOAD_KEY_PASSWORD=*****
   ```
3. Build
   ```bash
   cd android
   gradlew assembleRelease      # macOS/Linux ใช้ ./gradlew
   ```
   ไฟล์ APK จะอยู่ที่ `android/app/build/outputs/apk/release/app-release.apk`

---

## ปัญหาที่พบบ่อย

| อาการ | วิธีแก้ |
|---|---|
| `minSdkVersion 21 cannot be smaller than version 23 declared in library play-services-location` | ต้องล็อกเวอร์ชัน `googlePlayServicesVersion = "21.0.1"` ใน `android/build.gradle` (โปรเจกต์นี้แก้ไว้แล้ว) ห้ามใช้ `"+"` |
| `Unable to resolve module ../assets/xxx.png` | ตรวจว่ามีไฟล์รูปนั้นใน `assets/` จริง แล้วสั่ง `npm start -- --reset-cache` |
| `npm ci` ฟ้องว่า `package.json` กับ `package-lock.json` ไม่ตรงกัน | มีคนแก้ `package.json` โดยไม่ได้อัปเดต lockfile ให้สั่ง `npm install` หนึ่งครั้งเพื่อสร้าง lockfile ใหม่ แล้ว commit ทั้งสองไฟล์ |
| Build ค้างหรือ error แปลก ๆ หลังเปลี่ยนเวอร์ชันไลบรารี | `cd android && gradlew clean` แล้ว build ใหม่ |
| แผนที่ขึ้นเป็นสีเทา | ตรวจ Google Maps API Key และเปิดใช้ Maps SDK for Android แล้ว |
| แอปเชื่อมต่อ API ไม่ได้ | ตรวจ `UrlAPI()` ใน `GBvalue.js` และว่าเซิร์ฟเวอร์ PHP เปิดอยู่ (แอปตั้ง `usesCleartextTraffic="true"` ไว้เพื่อให้ใช้ `http://` ได้) |

---

## ผู้พัฒนา

**ผศ.พงศ์เลิศ สังกะเพศ** (Ponglert Sangkaphet)
สาขาวิศวกรรมซอฟต์แวร์ คณะเทคโนโลยีอุตสาหกรรม มหาวิทยาลัยราชภัฏอุบลราชธานี
