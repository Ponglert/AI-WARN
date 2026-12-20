import React, {useState, useContext, useEffect} from "react";
import { NativeBaseProvider,Center,Image } from "native-base";
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {requestMultiple, PERMISSIONS} from 'react-native-permissions';
import RNExitApp from 'react-native-exit-app';
import NetInfo from "@react-native-community/netinfo";
import {
  NativeModules,
  DeviceEventEmitter,
  NativeAppEventEmitter,
  Platform,
} from 'react-native';
import BackgroundService from 'react-native-background-actions';
import BackgroundJob from 'react-native-background-actions';

import Geolocation from 'react-native-geolocation-service';
import Geocoder from 'react-native-geocoding';
import moment from 'moment';
import PushNotification , {Importance} from "react-native-push-notification";
import Sound from 'react-native-sound';
import { AuthContext } from "./context";
import './GBvalue';

const Tab = createBottomTabNavigator();
const StackAll = createNativeStackNavigator();
const AuthStack = createNativeStackNavigator();
const PlaceStack = createNativeStackNavigator();
const ProfileStack = createNativeStackNavigator();
const sleep = time => new Promise(resolve => setTimeout(() => resolve(), time));

import PlaceList from './screens/PlaceList';
import PlaceDetail from './screens/PlaceDetail';
import Healthy from './screens/Healthy';
import Profile from './screens/Profile';
import ProfileEdit from './screens/ProfileEdit';
import ChangePass from './screens/ChangePass';
import DirectGmap from './screens/DirectGmap';
import SignIn from './screens/SignIn';
import SignUp from './screens/SignUp';
import ForgetPass from './screens/ForgetPass';
import Aboutapp from './screens/Aboutapp';
import ActionBarImage from './screens/ActionBarImage';

import { apiPost, fetchJson } from './services/api';

// กันยิง request ซ้อนกันตอนเน็ตช้า (background task ทำงานทุก 1 วินาที)
let healthRequestPending = false;
let userRequestPending = false;
// cache สภาพอากาศ: ข้อมูลกรมอุตุฯ เป็นรายชั่วโมง ไม่ต้องดึงใหม่ทุกนาที
let weatherCacheKey = '';
// โหลดข้อมูลครั้งแรกของ background task (รันครั้งเดียวหลังล็อกอิน)
let initialLoadRunning = false;
let initialLoadRetryAt = 0;
const toStr = (v: any) => (v === null || v === undefined ? '' : String(v));

// ส่งข้อความไปนาฬิกา Wear OS — มีเฉพาะบน Android (บน iOS ไม่มี native module นี้)
const sendToWear = (message: string) => {
  if (Platform.OS !== 'android' || !NativeModules.AndroidWearCommunication) {
    return;
  }
  NativeModules.AndroidWearCommunication.sendMessageWear(String(message ?? ''));
};

// ค่าเริ่มต้นของตัวแปร global — ตั้ง "ครั้งเดียว" ตอนโหลดไฟล์
// (เดิมอยู่ในตัว App() ทำให้ทุกครั้งที่ App re-render ค่าเช่น Token_userall/signedInall ถูกรีเซ็ตเป็นค่าว่าง)
function initGlobals() {
  global.hrcount = 0;
  global.initialLoadDone = false; // true = โหลดข้อมูลครั้งแรกเสร็จแล้ว (หน้า Healthy ใช้ปิดหน้าต่าง Loading)
  global.signedInall = false;
  global.Token_userall = '';
  global.name_usern = '';
  global.sex_usern = '';
  global.age_usern = 0;
  global.email_usern = '';
  global.phone_usern = '';
  global.birth_usern = '';
  global.weight_usern = 0;
  global.height_usern = 0;
  global.blood_usern = '';
  global.img_usern = Store.UrlAPIImage() + "aitripimage/user.png";
  global.heartrate_usern = 0.0;
  global.heartrate_usern_old = 0.0;
  global.hrvn = 0.0;
  global.health_detectn = '';
  global.health_zonen = '';
  global.stepCount_usern = 0;
  global.calories_usern = 0.0;
  global.lat_user = 0.0;
  global.Lng_user = 0.0;
  global.emg_usern = 0;
  global.confident_detectn = 0;
  global.id_placen = '';
  global.name_placen = '';
  global.tel_placen = '';
  global.id_placeNavigate = '';
  global.name_placeNavigate = '';
  global.temp_localn = 0.0;
  global.hum_localn = 0.0;
  global.Heat_Indexn = 0.0;
  global.Heat_Index_zonen = '';
  global.GeoAddress_usern = '';
  global.Notify_Type = 0;
  global.sleepmoden = false;
  global.alet_emgn = false;
  global.bt_count_emgn = 0;
}
initGlobals();


Sound.setCategory('Playback');
var alarmsound = new Sound('emergencyalertalarm1007.mp3', Sound.MAIN_BUNDLE, error => {
  if (error) {
    console.log('failed to load the sound', error);
    return;
  }
  // if loaded successfully
  console.log(
    'duration in seconds: ' +
    alarmsound.getDuration() +
      'number of channels: ' +
      alarmsound.getNumberOfChannels(),
  );
});

function SplashScreen() {
  return (
    <NativeBaseProvider>
      <Center flex={1}  w="100%" bg="purple.100">
      <Image source={
                require('./assets/AI_WARN.png')
        } resizeMode="contain" alt="Alternate Text" size="2xl" />
      </Center>
      
    </NativeBaseProvider>
  );
}

function HomeTabs() {
  return (
      <Tab.Navigator initialRouteName="Healthy"
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'HPlace') {
            iconName = focused
              ? 'location'
              : 'location-outline';
          } else if (route.name === 'Healthy') {
            iconName = focused ? 'body' : 'body-outline';
          } else if (route.name === 'HProfile') {
            iconName = focused ? 'person' : 'person-outline';
          }else if (route.name === 'Gmap') {
            iconName = focused ? 'map' : 'map-outline';
          }

          // You can return any component that you like here!
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: 'tomato',
        tabBarInactiveTintColor: 'gray',
      })}
      >
          <Tab.Screen name="HPlace" component={PlaceStackScreen}  options={{
              title: 'Tourist localtion',
              headerLeft: () => <ActionBarImage />,
            }}/>
          <Tab.Screen name="Healthy" component={Healthy} options={{
              title: 'Health information',
              headerLeft: () => <ActionBarImage />,
            }} />
          <Tab.Screen name="Gmap" component={DirectGmap} options={{
              title: 'Map',
              headerLeft: () => <ActionBarImage />,
            }} 
            initialParams={ {
              id_place: '0',
            }}
            />
          <Tab.Screen name="HProfile" component={ProfileStackScreen} options={{
              title: 'Profile',
              headerLeft: () => <ActionBarImage />,
            }}/>
      </Tab.Navigator>
  );
}

const AuthStackScreen = () => (
  <AuthStack.Navigator initialRouteName="SignIn" >
    <AuthStack.Screen name="SignIn" component={SignIn} 
            options={{
                title: 'Sign in',
              }}
            />
    <AuthStack.Screen name="SignUp" component={SignUp} 
    options={{
        title: 'Sign up',
      }}
    />
    <AuthStack.Screen name="ForgetPass" component={ForgetPass} 
    options={{
        title: 'Forgot password',
      }}
    />
  </AuthStack.Navigator>
);

function PlaceStackScreen() {
  return (
    <PlaceStack.Navigator initialRouteName="PlaceList" >
      <PlaceStack.Screen name="PlaceList" component={PlaceList} 
          options={{
            headerShown: false,
            }}
      />
      <PlaceStack.Screen name="PlaceDetail" component={PlaceDetail} 
        options={{
          headerShown: true,
          title: 'Information location',
          }}
      />
    </PlaceStack.Navigator>
  );
}

function ProfileStackScreen() {
  return (
    <ProfileStack.Navigator initialRouteName="Profile" >
      <ProfileStack.Screen name="Profile" component={Profile} 
          options={{
            headerShown: false,
            }}
      />
      <ProfileStack.Screen name="ProfileEdit" component={ProfileEdit} 
        options={{
          headerShown: true,
          title: 'Edit Profile',
          }}
      />
      <ProfileStack.Screen name="ChangePass" component={ChangePass} 
        options={{
          headerShown: true,
          title: 'Change Password',
          }}
      />
      <ProfileStack.Screen name="Aboutapp" component={Aboutapp} 
        options={{
          headerShown: true,
          title: 'Knowledge about AI-WARN',
          }}
      />
    </ProfileStack.Navigator>
  );
}




export default function App() {
  var frameCounter = 0;
  const app_REC_WEARABLE = "APP_REC_WEARABLE";
  const urlweather = Store.WeatherAPI();
  const weathertoken = 'Bearer ' + Store.WeatherToken();
  Geocoder.init(Store.GoogleAPI()); // use a valid API key
 
  const [isLoading, setIsLoading] = useState(true);
  const [authState,setAuthState] = useState(
    {
      Token_user: '',
      signedIn: false
    }
  );

  const usergetlatlngGeocoder = (lat: Geocoder.fromParams,lon: Geocoder.fromParams) => {
    return Geocoder.from(lat, lon)
    .then(json => {
        let addressComponent = json.results[0].address_components[1].long_name + 
        " " + json.results[0].address_components[2].long_name + 
        " " + json.results[0].address_components[3].long_name;
        global.GeoAddress_usern = addressComponent;
        console.log('BG get address location OK: ' + addressComponent);
    })
    .catch(error => console.warn(error));
  };

  // คืนค่า Promise<boolean>: true = ได้พิกัดแล้ว (ใช้รอพิกัดในการโหลดครั้งแรก)
  const getLocation = (): Promise<boolean> => {
    return new Promise((resolve) => {
      Geolocation.getCurrentPosition(
          position => {
            if(position){
              global.lat_user = position.coords.latitude;
              global.Lng_user = position.coords.longitude;
              console.log('BG get location OK: ' + global.lat_user.toString() + ',' + global.Lng_user.toString());
              resolve(true);
            }else{
              resolve(false);
            }
          },
          error => {
            console.log(error.code, error.message);
            resolve(false);
          },
          {enableHighAccuracy: true, timeout: 15000, maximumAge: 10000},
      );
    });
  };

  const getWeather = () => {
    if(global.lat_user == 0.0 && global.Lng_user == 0.0){
      return Promise.resolve();
    }
    let cdate = moment().format('YYYY-MM-DD');
    let ctime = Number(moment().format('HH'));
    // ชั่วโมงเดิม + ตำแหน่งเดิม (ทศนิยม 2 ตำแหน่ง ≈ 1 กม.) → ใช้ค่าเดิม ไม่ต้องเรียก API
    const cacheKey = cdate + '_' + ctime + '_' +
      global.lat_user.toFixed(2) + '_' + global.Lng_user.toFixed(2);
    if (cacheKey === weatherCacheKey && global.temp_localn > 0) {
      return Promise.resolve();
    }
    let weatherapi = urlweather + 'lat=' + global.lat_user.toString() + '&' +
    'lon=' + global.Lng_user.toString() + '&' +
    'fields=tc,rh&' +
    'date=' + cdate.toString() + '&' +
    'hour=' + ctime.toString() + '&' +
    'duration=1';
    return fetchJson(weatherapi, {
        method: 'GET',
        headers: {
            "authorization": weathertoken,
        },
    })
    .then((responseData) => {
        const w = responseData.WeatherForecasts[0].forecasts[0].data;
        global.temp_localn = parseFloat(w.tc);
        global.hum_localn = parseFloat(w.rh);
        weatherCacheKey = cacheKey;
        console.log("BG get Weather: " + w.tc + "," + w.rh);
    })
    .catch((error) => console.warn('BG get Weather fail', error.message));
  };

  const userdiagnosishealth = () => {
    /*https://www.forbes.com/health/healthy-aging/normal-heart-rate-by-age/
      Target HR Zone 50-85%
      1. Take 220 and subtract your age.
      Example: 220 – 15 = 205 (This is your Maximum Heart Rate)
      2. Then take your maximum heart rate and multiply by .50 to get the bottom number.
      Example: 205 X .50 = 102.5 or 103
      3. Then take your maximum heart rate and multiply by .85 to get the top number.
      Example: 205 X .85 = 174.25 or 173
      */
    let Max_Target_Heart_Rate = (220 - global.age_usern) * 0.85;
    let Min_Target_Heart_Rate = (220 - global.age_usern) * 0.50;
    let Target_Heart_RateVeryLight = (220 - global.age_usern) * 0.60;
    let Target_Heart_RateLight = (220 - global.age_usern) * 0.70;
    let Target_Heart_RateModerrate = (220 - global.age_usern) * 0.80;
    let Minimum_Heart_Rate = 60.00;
    let health_detectn1 = "Normal";
    global.health_zonen = "RHR";
    global.confident_detectn = 100;
    global.Heat_Indexn = 0.0;
    let wbgt = 0.0;
    let rank_hi = 0;
    let rank_hr = 0;
    console.log("Heart Rate: " + global.heartrate_usern.toString());
    console.log("Age: " + global.age_usern.toString());
    console.log("Sleep mode: " + global.sleepmoden.toString());
    if(global.heartrate_usern_old == 0.0){
      global.hrvn = 0.0;
    }else{
      global.hrvn = ((global.heartrate_usern_old - global.heartrate_usern)/global.heartrate_usern_old)*100;
    }
    
    global.heartrate_usern_old = global.heartrate_usern;
    if(global.sleepmoden){
      Minimum_Heart_Rate = 40.00;
    }


    //ผู้สูงอายุ >= 60
    //เด็กเล็ก < 10
    if (global.heartrate_usern > 0){
      if(global.age_usern >= 1 && global.age_usern <=2){
          if(global.heartrate_usern >= (Minimum_Heart_Rate + 20) && global.heartrate_usern <= 130){
              health_detectn1 = "Normal";
          }else{
              health_detectn1 = "Arrhythmia";
          }
      }else if(global.age_usern >= 3 && global.age_usern <= 4){
          if(global.heartrate_usern >= (Minimum_Heart_Rate + 20) && global.heartrate_usern <= 120){
              health_detectn1 = "Normal";
          }else{
              health_detectn1 = "Arrhythmia";
          }
      }else if(global.age_usern >= 5 && global.age_usern <= 6){
          if(global.heartrate_usern >= (Minimum_Heart_Rate + 15) && global.heartrate_usern <= 115){
              health_detectn1 = "Normal";
          }else{
              health_detectn1 = "Arrhythmia";
          }
      }else if(global.age_usern >= 7 && global.age_usern <= 9){
          if(global.heartrate_usern >= (Minimum_Heart_Rate + 10) && global.heartrate_usern <= 110){
              health_detectn1 = "Normal";
          }else{
              health_detectn1 = "Arrhythmia";
          }
      }else if(global.age_usern >= 10){
          if(global.heartrate_usern >= Minimum_Heart_Rate && global.heartrate_usern <= Max_Target_Heart_Rate){
              if(global.heartrate_usern >= Min_Target_Heart_Rate && global.heartrate_usern < Target_Heart_RateVeryLight){
                  //อัตรา 50 – 60% เป็นการออกกำลังกายพื้นฐานเบา ๆ เช่น วิ่ง เดินเร็ว ปั่นจักรยาย หรือเดินบนลู่
                  rank_hr = 1;
                  global.health_zonen = "VeryLight";
              }else if(global.heartrate_usern >= Target_Heart_RateVeryLight && global.heartrate_usern < Target_Heart_RateLight){
                  //อัตราการเต้นของหัวใจอยู่ที่ 60 – 70% ความเหนื่อยเพิ่มขึ้นมาสู่การเผาผลาญไขมัน
                  rank_hr = 2;
                  global.health_zonen = "Light";
              }else if(global.heartrate_usern >= Target_Heart_RateLight && global.heartrate_usern < Target_Heart_RateModerrate){
                  //หัวใจจะเต้นอยู่ในอัตรา 70 – 80% ความอดทนของร่างกายได้ดี เป็นระดับกลาง ๆ เหมาะสำหรับการออกกำลังกายเพื่อสุขภาพที่ดี
                  rank_hr = 3;
                  global.health_zonen = "Moderate";
              }else if(global.heartrate_usern >= Target_Heart_RateModerrate){
                  //อัตราการเต้นหัวใจ 80 - 90% ใช้แรงของหัวใจ และกล้ามเนื้อมากกว่าปกติ เป็นตอนที่เราวิ่งเร็วนั่นเอง
                  rank_hr = 4;
                  global.health_zonen = "Hard";
              }
          }else{
              health_detectn1 = "Arrhythmia";
          }
      }
      if(health_detectn1 == "Arrhythmia"){
        global.health_zonen = "Arrhythmia";
      }
    }

    //อันนี้ใช้เป็น องศา C
    /*var Humidexpow = Math.pow(10,(7.5*temp_localn)/(237.7+temp_localn))
    var Humidex = temp_localn + (5.0/9.0)*((6.112*Humidexpow*hum_localn/100)-10)
    if(Humidex <= 29){
        ;//No discomfort (สบาย)
    }else if(Heat_Index >= 30 && Heat_Index <= 34){
        ;//Some possible slight discomfort (ไม่สบายเล็กน้อย)
    }else if(Heat_Index >= 35 && Heat_Index <= 39){
        ;//Some possible moderate discomfort (ไม่สบายมาก)
    }else if(Heat_Index >= 40 && Heat_Index <= 45){
        ;//Possible strong discomfort (อันตราย)
    }else if(Heat_Index >= 46 && Heat_Index <= 53){
        ;//Possible very strong discomfort (เสี่ยง Heat stroke)
    }*/

    
    if(global.temp_localn > 0 && global.hum_localn > 0 ){
        //แปลงองศา C เป็นฟาเรนไฮต์ F
        let tf = (1.8*global.temp_localn) + 32.0;
        global.Heat_Indexn =  -42.379 + (2.04901523*tf) + (10.14333127*global.hum_localn) 
            - (0.22475541*tf*global.hum_localn) - (0.00683783*tf*tf) 
            - (0.05481717*global.hum_localn*global.hum_localn) + (0.00122874*tf*tf*global.hum_localn) 
            + (0.00085282*tf*global.hum_localn*global.hum_localn) 
            - (0.00000199*tf*tf*global.hum_localn*global.hum_localn);
        if(global.hum_localn < 13 && (tf > 80 && tf < 112)){
            let adjustment = ((13 - global.hum_localn)/4.0)*Math.sqrt((17-Math.abs(tf-95.0))/17.0);
            global.Heat_Indexn = global.Heat_Indexn - adjustment;
        }else if(global.hum_localn > 85 && (tf > 80 && tf < 87)){
            let adjustment = ((global.hum_localn-85.0)/10)*((87.0-tf)/5);
            global.Heat_Indexn = global.Heat_Indexn + adjustment;
        }

        wbgt = (-0.0034 * global.Heat_Indexn*global.Heat_Indexn) + (0.96*global.Heat_Indexn) - 34;

        console.log("Heat Index: " + global.Heat_Indexn.toString());
        console.log("WBGT: " + wbgt.toString());
        global.Heat_Index_zonen = "Comfort";
        if(health_detectn1 == "Normal"){
            if(global.Heat_Indexn >= 80 && global.Heat_Indexn < 90){
                //Caution Fatigue possible with prolonged exposure and/or physical activity
                global.Heat_Index_zonen = "Caution";
                rank_hi = 1;
            }else if(global.Heat_Indexn >= 90 && global.Heat_Indexn < 103){
                //Heat stroke, heat cramps, or heat exhaustion possible with prolonged exposure and/or physical activity
                global.Heat_Index_zonen = "Extreme Caution";
                rank_hi = 2;
            }else if(global.Heat_Indexn >= 103 && global.Heat_Indexn <= 124){
                //Danger Heat cramps or heat exhaustion likely, and heat stroke possible with prolonged exposure and/or physical activity
                global.Heat_Index_zonen = "Danger";
                rank_hi = 3;
            }else if(global.Heat_Indexn >= 125){
                //Extreme Danger Heat stroke highly likely
                global.Heat_Index_zonen = "Extreme Danger";
                rank_hi = 4;
            }

            if(rank_hi == 1){
                if(rank_hr == 2){
                    health_detectn1 = "Dehydration";
                    global.confident_detectn = 60;
                }else if(rank_hr == 3){
                    health_detectn1 = "Dehydration";
                    global.confident_detectn = 75;
                }else if(rank_hr == 4){
                    health_detectn1 = "Dehydration";
                    global.confident_detectn = 90;
                }
            }else if(rank_hi == 2){
                if(rank_hr == 2){
                    health_detectn1 = "Dehydration";
                    global.confident_detectn = 80;
                }else if(rank_hr == 3 || rank_hr == 4){
                    health_detectn1 = "Dehydration & HeatExhaustion";
                    global.confident_detectn = 100;
                }
            }else if(rank_hi == 3){
                if(rank_hr == 1){
                    health_detectn1 = "Dehydration & HeatExhaustion";
                    global.confident_detectn = 80;
                }else if(rank_hr == 2){
                    health_detectn1 = "HeatStroke";
                    global.confident_detectn = 90;
                }else if(rank_hr == 3 || rank_hr == 4){
                    health_detectn1 = "HeatStroke & HeartAttack";
                    global.confident_detectn = 100;
                }
            }else if(rank_hi == 4){
                if(rank_hr == 1){
                    health_detectn1 = "HeatStroke";
                    global.confident_detectn = 80;
                }else if(rank_hr == 2){
                    health_detectn1 = "HeatStroke & HeartAttack";
                    global.confident_detectn = 90;
                }else if(rank_hr == 3 || rank_hr == 4){
                    health_detectn1 = "HeatStroke & HeartAttack";
                    global.confident_detectn = 100;
                }
            }
        }
    }

    if(global.health_detectn != health_detectn1){
        global.health_detectn = health_detectn1;
        global.hrcount = 0;
    }else{
        global.hrcount = global.hrcount + 1;
    }
    console.log("diagnosis user: "+ health_detectn1 + " -> " +hrcount.toString());
    let update_diagnosis = false;
    if(global.hrcount == Store.diagnosisTime()){
       if(health_detectn1 == "Dehydration" 
        || health_detectn1 == "Dehydration & HeatExhaustion" 
        || health_detectn1 == "HeatStroke" 
        || health_detectn1 == "HeatStroke & HeartAttack"
        || health_detectn1 == "Arrhythmia"
        ){
          update_diagnosis = true;
          if(health_detectn1 == "Dehydration" 
          || health_detectn1 == "Dehydration & HeatExhaustion"){
            global.Notify_Type = 1;
          }else if(health_detectn1 == "HeatStroke" 
          || health_detectn1 == "HeatStroke & HeartAttack"
          || health_detectn1 == "Arrhythmia"){
            global.Notify_Type = 2;
          }
        }else{ 
          update_diagnosis = false;
          global.Notify_Type = 0;
        }
    }

    let details = {
        'Token_user': global.Token_userall,
        'heartrate_user': global.heartrate_usern,
        'stepCount_user': global.stepCount_usern,
        'health_detect': global.health_detectn,
        'latLng_user': global.lat_user.toString() + "," + global.Lng_user.toString(),
        'health_zone_user': global.health_zonen,
        'temp_local_user': global.temp_localn,
        'hum_local_user': global.hum_localn,
        'hrv_user': global.hrvn,
        'confident_detect_user': global.confident_detectn,
        'calories_user':global.calories_usern,
    };

    const isDiagnosis = global.hrcount == Store.diagnosisTime() && update_diagnosis;
    // ถ้า request รอบก่อนยังไม่กลับมา ข้ามรอบนี้ (ยกเว้นผลวินิจฉัยที่ต้องแจ้งเตือน)
    if (healthRequestPending && !isDiagnosis) {
        console.log("BG send user data skipped (previous request pending)");
        return;
    }

    if(details.latLng_user != '' && details.Token_user != ''){
        healthRequestPending = true;
        if(isDiagnosis){
            apiPost('diagnosisplace.php', details)
            .then((responseData) => {
                if(responseData.ok){
                    console.log("BG diagnosis send user data OK");
                    if(global.Notify_Type == 1){
                      global.id_placen = toStr(responseData.data.id_place);
                      global.name_placen = responseData.data.name_place;
                      global.tel_placen = responseData.data.tel_place;
                      global.id_placeNavigate = toStr(responseData.data.id_placeNavigate);
                      global.name_placeNavigate = responseData.data.name_placeNavigate;
                      handleNotification("Health alert", global.health_detectn, 
                      "Do you have " + global.health_detectn + "? " +
                      "If you have "+ global.health_detectn + ", do you want the system to navigate to " + 
                      global.name_placeNavigate + "?");
                      playPause();
                    }else if(global.Notify_Type == 2){
                      global.id_placen = toStr(responseData.data.id_place);
                      global.name_placen = responseData.data.name_place;
                      global.tel_placen = responseData.data.tel_place;
                      handleNotification("Health alert",global.health_detectn
                      ,"Do you have " + global.health_detectn +  "? " + 
                      "If you have "  + global.health_detectn + ", do you want the system to notify help to " + 
                      global.name_placen + "?");
                      global.alet_emgn = true;
                      global.bt_count_emgn = 30;
                      playPause();
                    }
                    
                }else{
                    console.log("BG diagnosis send user data Fail");
                }
            })
            .catch((error) => console.warn("BG diagnosis send fail", error.message))
            .finally(() => {
                healthRequestPending = false;
            });
        }else{
            apiPost('healthupdate.php', details)
            .then((responseData) => {
                if(responseData.ok){
                    console.log("BG send user data OK");
                    global.id_placen = toStr(responseData.data.id_place);
                    global.name_placen = responseData.data.name_place;
                    global.tel_placen = responseData.data.tel_place;
                }else{
                    console.log("BG send user data Fail");
                }
            })
            .catch((error) => console.warn("BG send user data fail", error.message))
            .finally(() => {
                healthRequestPending = false;
            });
        }
    }
  };

  // คืนค่า Promise<boolean>: true = ดึงข้อมูลผู้ใช้สำเร็จ
  const usergethealth = (): Promise<boolean> => {
    if (global.Token_userall == '' || userRequestPending) {
        return Promise.resolve(false);
    }
    userRequestPending = true;
    return apiPost('gethealth.php', {Token_user: global.Token_userall})
    .then((responseData) => {
        if(responseData.ok){
            const u = responseData.data;
            global.name_usern = u.name_user;
            global.sex_usern = u.sex_user;
            global.age_usern = Number(u.age_user);
            global.email_usern = u.email_user;
            global.phone_usern = u.phone_user;
            global.birth_usern = u.birth_user;
            global.weight_usern = Number(u.weight_user);
            global.height_usern = Number(u.height_user);
            global.blood_usern = u.blood_user;
            if(u.img_user){
              global.img_usern = Store.UrlAPIImage() + u.img_user;
            }
            global.health_detectn = u.health_detect;
            global.emg_usern = Number(u.emg_user);
            global.id_placen = toStr(u.id_place);
            console.log("BG get user data OK");
            return true;
        }
        console.log("BG get user data Fail");
        return false;
    })
    .catch((error) => {
        console.warn("BG get user data fail", error.message);
        return false;
    })
    .finally(() => {
        userRequestPending = false;
    });
  };

  const userupdateemg = (emg: any) => {
    if(global.Token_userall == ''){
        return;
    }
    apiPost('emghealthupdate.php', {emg_user: emg, Token_user: global.Token_userall})
    .then((responseData) => {
        console.log(responseData.ok ? "BG send Emg OK" : "BG send Emg Fail");
    })
    .catch((error) => console.warn("BG send Emg fail", error.message));
  };

  const setSignedOut = () => {
    setAuthState({ Token_user: '', signedIn: false });
    global.Token_userall = '';
    global.signedInall = false;
  };

  // ตรวจ token ที่บันทึกไว้กับ server (รวมโค้ด iOS/Android ที่ซ้ำกันไว้ที่เดียว)
  const verifySavedToken = async () => {
    const state = await NetInfo.fetch();
    if(!state.isConnected){
      setSignedOut();
      return;
    }
    const value = await AsyncStorage.getItem(Store.AsyncKey());
    if(value == null){
      setSignedOut();
      return;
    }
    try {
      const responseData = await apiPost('gethealth.php', {Token_user: value});
      if(responseData.ok){
        console.log("get Token user data OK");
        setAuthState({ Token_user: value, signedIn: true });
        global.Token_userall = value;
        global.signedInall = true;
      }else{
        console.log("get Token user data Fail");
        setSignedOut();
      }
    } catch (error) {
      console.warn("get Token user data fail", error.message);
      setSignedOut();
    }
  };

  const Permission_Check = async () => {
      try {
        let granted = false;
        if (Platform.OS === 'ios') {
          const result = await requestMultiple([PERMISSIONS.IOS.LOCATION_ALWAYS,PERMISSIONS.IOS.CAMERA,
            PERMISSIONS.IOS.PHOTO_LIBRARY,PERMISSIONS.IOS.PHOTO_LIBRARY_ADD_ONLY]);
          granted = result[PERMISSIONS.IOS.LOCATION_ALWAYS] == 'granted'
            && result[PERMISSIONS.IOS.CAMERA] == 'granted'
            && (result[PERMISSIONS.IOS.PHOTO_LIBRARY] == 'granted' || result[PERMISSIONS.IOS.PHOTO_LIBRARY] == 'unavailable')
            && result[PERMISSIONS.IOS.PHOTO_LIBRARY_ADD_ONLY] == 'granted';
        }else if (Platform.OS === 'android') {
          const result = await requestMultiple([PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
            PERMISSIONS.ANDROID.ACCESS_COARSE_LOCATION,
            PERMISSIONS.ANDROID.CAMERA,PERMISSIONS.ANDROID.READ_MEDIA_IMAGES,
            PERMISSIONS.ANDROID.POST_NOTIFICATIONS,
            PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE,PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE]);
          granted = result[PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION] == 'granted'
            && result[PERMISSIONS.ANDROID.ACCESS_COARSE_LOCATION] == 'granted'
            && result[PERMISSIONS.ANDROID.CAMERA] == 'granted'
            && (result[PERMISSIONS.ANDROID.READ_MEDIA_IMAGES] == 'granted' || result[PERMISSIONS.ANDROID.READ_MEDIA_IMAGES] == 'unavailable');
        }
        if(!granted){
          RNExitApp.exitApp();
          return;
        }
        // รอผลตรวจ token ให้เสร็จก่อนปิด Splash (เดิมปิดก่อน ทำให้เห็นหน้า Sign in แวบหนึ่ง)
        await verifySavedToken();
      } catch (error) {
        console.warn('Permission_Check fail', error);
        setSignedOut();
      } finally {
        setIsLoading(false);
      }
  };

  const createChannels = () => {
    if(Platform.OS === 'android'){
      PushNotification.createChannel({
          channelId: "aitripChannels",
          channelName: "AITRIP Channenl",
          channelDescription: 'A channel to AITRIP notifications', 
          importance: Importance.HIGH, 
          vibrate: true, 
      },
      (created) => console.log(`createChannel returned '${created}'`)
      );
    }
  };

  const handleNotification = (title_item: string,str_item: string,str_bigText: string) => {
    //PushNotification.cancelAllLocalNotifications();
    //PushNotification.cancelLocalNotification({id : 3});
    if(Platform.OS === 'android'){
      PushNotification.localNotification({
          channelId: "aitripChannels",
          title: title_item,
          message: str_item,
          bigText: str_bigText,
          color: "#d8b4fe",
          vibrate: true,
          vibration: 1000,
          playSound: true,
          soundName: "default",   
      });
    }else if(Platform.OS === 'ios'){
      PushNotification.localNotification({
        title: title_item,
        message: str_item,
        playSound: true,
        soundName: "default",
        //id: index
      });
    }
  };

  const playPause = () => {
    alarmsound.play(success => {
      if (success) {
        console.log('successfully finished playing');
      } else {
        console.log('playback failed due to audio decoding errors');
      }
    });
  };

  const options = {
    taskName: 'ProcessAIWARN',
    taskTitle: 'Process Running AI-WARN',
    taskDesc: 'Process of AI-WARN',
    taskIcon: {
        name: 'ic_launcher',
        type: 'mipmap',
    },
    color: '#ff00ff',
    parameters: {
        delay: 1000,
    },
    actions: '["Exit"]'
  };
  /**
   * โหลดข้อมูลครั้งแรก (รันครั้งเดียวหลังล็อกอิน) แล้วค่อยเข้ารอบตาม frameCounter
   *  - getLocation() กับ usergethealth() เริ่มพร้อมกันทันที
   *  - getWeather() + usergetlatlngGeocoder() เริ่มพร้อมกันทันทีที่ได้พิกัด
   *    (สองฟังก์ชันนี้ต้องใช้ lat/lng ถ้ายิงก่อนได้พิกัดจะได้ค่า 0,0)
   *  - sendMessageWear() ส่งทันทีที่ได้ชื่อผู้ใช้จาก usergethealth()
   *  - ถ้าดึงข้อมูลผู้ใช้ไม่สำเร็จ จะลองใหม่ทุก 5 วินาที
   */
  const runInitialLoad = async () => {
    initialLoadRunning = true;
    console.log('BG Start All Data Loading (first run)');
    global.heartrate_usern_old = global.heartrate_usern;
    let userOk = false;
    try {
      const locationTask = getLocation().then((hasLocation) => {
        if (!hasLocation) {
          return;
        }
        return Promise.allSettled([
          getWeather(),
          usergetlatlngGeocoder(global.lat_user, global.Lng_user),
        ]);
      });
      const userTask = usergethealth().then((ok) => {
        if (ok) {
          sendToWear(global.name_usern);
        }
        return ok;
      });
      [userOk] = await Promise.all([userTask, locationTask]);
    } catch (error) {
      console.warn('BG first load fail', error);
    } finally {
      initialLoadRunning = false;
      global.initialLoadDone = userOk;   // true → ปิดหน้าต่าง Loading ในหน้า Healthy
      initialLoadRetryAt = userOk ? 0 : Date.now() + 5000;
      frameCounter = 0;          // เริ่มนับรอบ frameCounter ใหม่หลังโหลดครั้งแรกเสร็จ
      console.log('BG first load ' + (userOk ? 'done' : 'fail, retry in 5 s'));
    }
  };

  const veryIntensiveTask= async taskDataArguments => {
    const { delay } = taskDataArguments;
    await new Promise(async (resolve) => {
        for (let i = 0; BackgroundJob.isRunning(); i++) {  
          if(global.alet_emgn && global.bt_count_emgn > 0){
            global.bt_count_emgn = global.bt_count_emgn - 1;
          }else if(global.alet_emgn && global.bt_count_emgn <= 0){
            global.emg_usern = 1;
            userupdateemg(global.emg_usern);
            global.Notify_Type = 0;
            global.alet_emgn = false;
          }

          if(!global.signedInall){
            // ออกจากระบบ → รอบหน้าที่ล็อกอินจะโหลดครั้งแรกใหม่
            global.initialLoadDone = false;
            frameCounter = 0;
          }else if(!global.initialLoadDone){
            // ยังไม่ได้โหลดครั้งแรก → รันทุกฟังก์ชันพร้อมกัน 1 ครั้ง (ยังไม่เข้ารอบ frameCounter)
            if(!initialLoadRunning && Date.now() >= initialLoadRetryAt){
              runInitialLoad();
            }
          }else{
            frameCounter = frameCounter + 1;
            if(frameCounter % 15 == 0){
              global.signedInall && getLocation(); //ดึงข้อมูล GPS
            }
            if(frameCounter % 30 == 0){
              if(global.signedInall){
                sendToWear(global.name_usern);
              }
              global.signedInall && userdiagnosishealth(); //อัพเดทข้อมูลวินิจฉัย
            }
            if(frameCounter % 120 == 0){
              global.signedInall && getWeather(); //ดึงข้อมูลอากาศ
            }
            if(frameCounter >= 180){ // 180 วินาที
              global.signedInall && usergetlatlngGeocoder(global.lat_user,global.Lng_user); //ดึงข้อมูลที่อยู่
              global.signedInall && usergethealth(); //ดึงข้อมูลจากฐานข้อมูล
              frameCounter = 0;      
            }
          }
          await sleep(delay);    
        }                     
    });
  }
  const startBackgroundServices = async() =>{
    await BackgroundService.start(veryIntensiveTask, options);
  };
  const stopBackgroundServices = async() =>{
    await BackgroundService.stop();
  };

 

  const EventEmitter = Platform.select({
    ios: () => NativeAppEventEmitter,
    android: () => DeviceEventEmitter
  })();

  const startRuningBG = () => {
    startBackgroundServices();
    EventEmitter.addListener(app_REC_WEARABLE, (data) => {
      console.log(data.message);
      let pieces = data.message.split(",");
      if(pieces[0] == "HR"){
        global.heartrate_usern = parseFloat(pieces[1]);
      }
      if(pieces[0] == "ST"){
        global.stepCount_usern = Number(pieces[1]);
        global.calories_usern = global.weight_usern * global.stepCount_usern * 0.0005 //Kilocalories
      } 
    });
    
  }

  useEffect(() => {
    Permission_Check();
    createChannels();
    alarmsound.setVolume(1);
    startRuningBG();
    return () => {
      //BackgroundTimer.stopBackgroundTimer();
      stopBackgroundServices();
      alarmsound.release();
    };
  }, []);

  if (isLoading) {
      // We haven't finished checking for the token yet
      return <SplashScreen />;
  }
  return (
    <AuthContext.Provider value={[authState,setAuthState]}>
        <NavigationContainer>
          <StackAll.Navigator>
          {authState.signedIn == false ? (
             <StackAll.Screen name="Auth" component={AuthStackScreen} options={{
              headerShown: false,
            }}/>
          ) : (
            <StackAll.Screen name="HTabs" component={HomeTabs} options={{
              headerShown: false,
            }}/>
          )}
          </StackAll.Navigator>
        </NavigationContainer>
        
    </AuthContext.Provider>
  );
}

