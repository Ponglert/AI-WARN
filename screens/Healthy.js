import React, {useEffect, useState, useContext} from "react";
import { Stack, Center, Button, ScrollView, VStack, Divider, NativeBaseProvider,
    Avatar, Text,Icon, Box,AlertDialog, HStack, Spinner,Switch } from "native-base";
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';
import call from 'react-native-phone-call';
import { AuthContext } from "../context";

const TIMEOUT_DURATION = 12000; // 12 seconds

function fetchWithTimeout(url, options) {
  return Promise.race([
    fetch(url, options),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Timeout')), TIMEOUT_DURATION)
    ),
  ]);
}

const Healthy = ({ navigation }) => {
    
    
    const [authState,setAuthState] = useContext(AuthContext);
    const urlapi = Store.UrlAPI() + 'gethealth.php';
    const urlapi3 = Store.UrlAPI() + 'emghealthupdate.php';
    
    const [img_user, setimg_user] = useState(Store.UrlAPIImage() + "aitripimage/user.png");
    const [name_user, setname_user] = useState('');
    const [sex_user, setsex_user] = useState('');
    const [age_user, setage_user] = useState(0);
    const [weight_user, setweight_user] = useState(0);
    const [height_user, setheight_user] = useState(0);
    const [blood_user, setblood_user] = useState('');
    const [heartrate_user, setheartrate_user] = useState(0.0);
    const [hrv, sethrv] = useState(0.0);
    const [health_detect, sethealth_detect] = useState('');
    const [health_zone, sethealth_zone] = useState('');
    const [stepCount_user, setstepCount_user] = useState(0);
    const [calories_user, setcalories_user] = useState(0);
    const [latLng_user, setlatLng_user] = useState('');
    const [GeoAddress_user, setGeoAddress_user] = useState('');
    const [emg_user, setemg_user] = useState(0);
    const [alet_emg, setalet_emg] = useState(false);
    const [alet_emg3, setalet_emg3] = useState(false);
    const [bt_count_emg, setbt_count_emg] = useState(0);
    const [confident_detect, setconfident_detect] = useState(0);
    const [alet_place, setalet_place] = useState(false);
    const [id_place, setid_place] = useState('');
    const [name_place, setname_place] = useState('');
    const [tel_place, settel_place] = useState('');
    const [id_placeNavigate, setid_placeNavigate] = useState('');
    const [name_placeNavigate, setname_placeNavigate] = useState('');
    const [temp_local, settemp_local] = useState(0.0);
    const [hum_local, sethum_local] = useState(0.0);
    const [Heat_Index, setHeat_Index] = useState(0.0);
    const [Heat_Index_zone, setHeat_Index_zone] = useState('');
    const [sleepmode, setsleepmode] = useState(false);
    const [tcloading, settcloading] = useState(true);
    

    useEffect(()=>{
        const interval1 = setInterval(() => {
            usergethealth();//อัพเดทข้อมูลจากฐานข้อมูล
        }, 2000);
        return () => {
            clearInterval(interval1);
        };
    },[]);

    useEffect(()=>{
        const intervalCountEmg = bt_count_emg > 0 && setInterval(() => {
            setbt_count_emg(bt_count_emg - 1);
        }, 1000);
        const intervalAutoEmg = bt_count_emg <= 0 && alet_emg && setInterval(() => {
            onEmg();
        }, 1000);
        return () => {
            clearInterval(intervalCountEmg);
            clearInterval(intervalAutoEmg);
        };
    },[bt_count_emg,alet_emg]);



    const usergethealth = () => {
        setheartrate_user(global.heartrate_usern);
        setstepCount_user(global.stepCount_usern);
        setcalories_user(global.calories_usern);
        sethrv(global.hrvn);

        setname_user(global.name_usern);
        setsex_user(global.sex_usern);
        setage_user(global.age_usern);
        setweight_user(global.weight_usern);
        setheight_user(global.height_usern);
        setblood_user(global.blood_usern);
        setimg_user(global.img_usern);
        sethealth_detect(global.health_detectn);
        setemg_user(global.emg_usern);

        setlatLng_user(global.lat_user.toString() + ',' + global.Lng_user.toString());
        setGeoAddress_user(global.GeoAddress_usern);
        settemp_local(global.temp_localn);
        sethum_local(global.hum_localn);
        setHeat_Index_zone(global.Heat_Index_zonen);

        sethealth_zone(global.health_zonen);
        setconfident_detect(global.confident_detectn);
        setHeat_Index(global.Heat_Indexn);
        sethealth_detect(global.health_detectn);
        setid_place(global.id_placen);
        setname_place(global.name_placen); 
        settel_place(global.tel_placen); 
        setid_placeNavigate(global.id_placeNavigate);
        setname_placeNavigate(global.name_placeNavigate);
        settcloading(global.cloading);
        if(global.Notify_Type == 1){
            setalet_place(true);
            
        }else if(global.Notify_Type == 2){
            setalet_emg(global.alet_emgn);
            setbt_count_emg(global.bt_count_emgn);
        }
    };

    const userupdateemg = async (emg) => {
        var details = {
            'emg_user': emg,
            'Token_user': authState.Token_user,
        };
        if(details.Token_user != ''){
            var formBody = [];
            for (var property in details) {
            var encodedKey = encodeURIComponent(property);
            var encodedValue = encodeURIComponent(details[property]);
            formBody.push(encodedKey + "=" + encodedValue);
            }
            formBody = formBody.join("&");

            await fetchWithTimeout( urlapi3,{
                method: 'POST',
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: formBody,
            }).then((response) => response.json())
            .then((responseData) => {
                if(responseData.success_msg == "1"){
                    console.log("send Emg OK");
                }else{
                    console.log("send Emg Fail");
                }
            })
            .catch((error) => console.error(error))
            .finally(() => {
                //console.log("get user data Finally");
            });
        }
    };

    const SwitchSleep = (data) => {
        setsleepmode(data);
        global.sleepmoden = data;
    };

    const onNavigatorLocation = () => {
        setalet_place(false);
        global.Notify_Type = 0;
        navigation.navigate('Gmap', {
            id_place: global.id_placeNavigate,
        });
    };

    const onCloseAlet_Navigator = () => {
        setalet_place(false);
        global.Notify_Type = 0;
    };
    const onCloseAlet_Navigator2 = () => {
        setalet_place(false)
    };

    const onEmg = () => {
        global.bt_count_emgn = 0;
        global.emg_usern = 1;
        setemg_user(1);
        setalet_emg(false);
        setbt_count_emg(0);
        navigation.navigate('Gmap', {
            id_place: global.id_placen,
        });
    };

    const onEmg3 = () => {
        global.emg_usern = 1;
        userupdateemg(1);
        setemg_user(1);
        setalet_emg3(false);
        setbt_count_emg(0);
        navigation.navigate('Gmap', {
            id_place: global.id_placen,
        });
    };

    const onCloseAlet_emg = () => {
        global.alet_emgn = false;
        global.bt_count_emgn = 0;
        global.emg_usern = 0;
        userupdateemg(0);
        setemg_user(0);
        setalet_emg(false);
        setbt_count_emg(0);
        global.Notify_Type = 0;
    };
    const onCloseAlet_emg2 = () => {
        setalet_emg(false);
    };
    
    const onOpenAlet_emg3 = () => {
        setalet_emg3(true);
    };
    const onCloseAlet_emg3 = () => {
        setalet_emg3(false);
    };
    const getnameemg = (item) => {
        let name = "Normal";
        if(item == 0){
            name = "Normal";
        }else if (item == 1){
            name = "Emergency";
        }else if (item == 2){
            name = "Acceptance";
        }
        return name;
    };
    const triggerCall = () => {
        // Check for perfect 10 digit length
        if (tel_place.length == 10 || tel_place.length == 9) {
          const args = {
            number: tel_place,
            prompt: true,
          };
          // Make a call
          call(args).catch(console.error);
        }else{
            alert('Please insert correct contact number');
            return;
        }
        
    };

    const onClosecloading = () => settcloading(false);

    return (
        <NativeBaseProvider>
        <Center flex={1} w="100%" bg="purple.100">
        <ScrollView>
        <VStack space="1" mt="1" px="2">
            <Stack direction="row" mb="1" mt="1" space={2}>
                <Avatar bg="green.500" size="lg" source={{
                    uri: img_user}}>
                    IM
                </Avatar>
                <Stack direction="column" space={0}>
                <Stack direction="row" space={1}>
                    <Icon as={Ionicons} size="5" 
                    name={sex_user == 'Male' ? 'male' : 'female'} mt="2" color="purple.800" _dark={{
                        color: "warmGray.50"
                    }} />
                    <Text bold fontSize="xl" isTruncated maxW="300" w="85%" >{name_user}</Text>
                </Stack> 
                    <Text fontSize="sm" maxW="300" w="85%">{GeoAddress_user}</Text>
                </Stack>
            
            </Stack>
            <Divider />
            <Stack mb="1" mt="1" bg="primary.100" direction="row" space={3}>
           
            <Center size="16" bg="primary.500" rounded="xl" _text={{
            color: "warmGray.50",
            fontWeight: "medium"
            }} shadow={"3"}>
                <Icon as={MaterialCommunityIcons} size="10" name="weight-lifter" color="coolGray.800" _dark={{
                    color: "warmGray.50"
                }} />
            </Center>
            <Box>
            <Stack direction="row" mb="0.5" mt="1" space={1}>
                <Text fontSize="md" maxW="300" w="28%" >Weight</Text>
                <Text fontSize="md" maxW="300" w="28%" >Height</Text>
                <Text fontSize="md" maxW="300" w="28%" >ฺBMI</Text>
            </Stack>
            <Stack direction="row" mb="0.5" mt="0.5" space={1}>
                <Stack direction="row" w="28%" maxW="300" >
                    <Text bold fontSize="xl"  >{weight_user}</Text>
                    <Text fontSize="sm" mt="1" > (kg)</Text>
                </Stack>
                <Stack direction="row" w="28%" maxW="300" >
                    <Text bold fontSize="xl"  >{height_user}</Text>
                    <Text fontSize="sm" mt="1"> (cm)</Text>
                </Stack>
                <Text bold fontSize="xl" maxW="300" w="28%" >{(weight_user / ((height_user/100)*(height_user/100))).toFixed(2)}</Text>
            </Stack>
            </Box>
            </Stack>
            <Divider />
            <Stack mb="1" mt="1" bg="amber.100" direction="row" space={3}>
           
            <Center size="16" bg="amber.500" rounded="xl" _text={{
            color: "warmGray.50",
            fontWeight: "medium"
            }} shadow={"3"}>
                <Icon as={Ionicons} size="10" name="person" color="coolGray.800" _dark={{
                    color: "warmGray.50"
                }} />
            </Center>
            <Box>
            <Stack direction="row" mb="0.5" mt="1" space={1}>
                <Text fontSize="md" maxW="300" w="28%" >Gender</Text>
                <Text fontSize="md" maxW="300" w="28%" >Age</Text>
                <Text fontSize="md" maxW="300" w="30%" >Blood type</Text>
                
            </Stack>
            <Stack direction="row" mb="0.5" mt="0.5" space={1}>
                <Text fontSize="xl" maxW="300" bold  w="28%" >{sex_user}</Text>
                <Stack direction="row" w="28%" maxW="300" >
                    <Text bold fontSize="xl"  >{age_user}</Text>
                    <Text fontSize="sm" mt="1"> (ปี)</Text>
                </Stack>
                <Text fontSize="xl" maxW="300" bold  w="30%" >{blood_user}</Text>
            </Stack>
            </Box>
            </Stack>
            <Divider />

            <Stack mb="1" mt="1" direction="row" bg="tertiary.100" space={3}>
           
            <Center size="16" bg="tertiary.500" rounded="xl" _text={{
            color: "warmGray.50",
            fontWeight: "medium"
            }} shadow={"3"}>
                <Icon as={MaterialCommunityIcons} size="10" name="weather-cloudy" color="coolGray.800" _dark={{
                    color: "warmGray.50"
                }} />
            </Center>
            <Box>
            <Stack direction="row" mb="0.5" mt="0.5" space={1}>
                <Text fontSize="md" maxW="300" w="28%" >Temperature</Text>
                <Text fontSize="md" maxW="300" w="28%" >Humidity</Text>
                <Text fontSize="md" maxW="300" w="30%" >Heat index</Text>
            </Stack>
            <Stack direction="row" mb="0.5" mt="0.1" space={1}>
                <Stack direction="row" w="28%" maxW="300" >
                    <Text bold fontSize="xl"  >{temp_local == 0 ? "-" : temp_local}</Text>
                    <Text fontSize="sm" mt="1"> (°C)</Text>
                </Stack>
                <Stack direction="row" w="28%" maxW="300" >
                    <Text bold fontSize="xl" >{hum_local == 0 ? "-" : hum_local}</Text>
                    <Text fontSize="sm" mt="1"> (%)</Text>
                </Stack>
                <Text bold fontSize="xl"  w="30%" maxW="300" >{Heat_Index == 0 ? "-" : (Heat_Index).toFixed(2)}</Text>
            </Stack>
            </Box>
            </Stack>
            <Divider />

            <Stack mb="1" mt="1" direction="row" bg="red.100" space={3}>
           
            <Center size="16" bg="red.500" rounded="xl" _text={{
            color: "warmGray.50",
            fontWeight: "medium"
            }} shadow={"3"}>
                <Icon as={Ionicons} size="10" name="heart" color="coolGray.800" _dark={{
                    color: "warmGray.50"
                }} />
            </Center>
            <Box>
            <Stack direction="row" mb="0.5" mt="0.5" space={1}>
                <Text fontSize="md" maxW="300" w="38%" >Heart rate</Text>
                <Text fontSize="md" maxW="300" w="45%" >Heart rate variability</Text>
                
            </Stack>
            <Stack direction="row" mb="0.5" mt="0.1" space={1}>
                <Stack direction="row" w="38%" maxW="300" >
                    <Text bold fontSize="xl" >{heartrate_user == 0 ? "-" : heartrate_user}</Text>
                    <Text fontSize="sm" mt="1"> (bpm)</Text>
                </Stack>
                <Stack direction="row" w="45%" maxW="300" >
                    <Text bold fontSize="xl" >{isNaN(hrv) ? "-" : hrv.toFixed(2)}</Text>
                    <Text fontSize="sm" mt="1"> (%)</Text>
                </Stack>
            </Stack>
            </Box>
            </Stack>
            <Divider />

            <Stack mb="1" mt="1" direction="row" bg="blueGray.100" space={3}>
           
           <Center size="16" bg="blueGray.500" rounded="xl" _text={{
           color: "warmGray.50",
           fontWeight: "medium"
           }} shadow={"3"}>
               <Icon as={MaterialCommunityIcons} size="10" name="run" color="coolGray.800" _dark={{
                   color: "warmGray.50"
               }} />
           </Center>
           <Box>
           <Stack direction="row" mb="0.5" mt="0.5" space={1}>
               <Text fontSize="md" maxW="300" w="22%" >Steps</Text>
               <Text fontSize="md" maxW="300" w="35%" >Calories</Text>
               <Text fontSize="md" maxW="300" w="25%" >Sleep mode</Text>
               
           </Stack>
           <Stack direction="row" mb="0.5" mt="0.1" space={1}>
               <Text bold fontSize="xl" maxW="300" w="22%" >{stepCount_user == 0 ? "-" : stepCount_user}</Text>
               <Stack direction="row" w="35%" maxW="300" >
                   <Text bold fontSize="xl"  >{calories_user == 0 ? "-" : calories_user.toFixed(2)}</Text>
                   <Text fontSize="sm" mt="1"> (kcal)</Text>
               </Stack>
               <Stack direction="row" w="25%" maxW="300" >
                    <Switch size="lg"
                        onToggle={(val) =>SwitchSleep(val)}
                        value={sleepmode}
                        isChecked={sleepmode} 
                    />
                    <Text fontSize="sm" mt="1"> {sleepmode ? "(ON)" : "(OFF)"}</Text>
               </Stack>
               
           </Stack>
           </Box>
           </Stack>
           <Divider />

           <Stack mb="1" mt="1" direction="row" bg="indigo.100" space={3}>
           
           <Center size="16" bg="indigo.500" rounded="xl" _text={{
           color: "warmGray.50",
           fontWeight: "medium"
           }} shadow={"3"}>
               <Icon as={Ionicons} size="8" name="warning" color="coolGray.800" _dark={{
                   color: "warmGray.50"
               }} />
           </Center>
           <Box>
           <Stack direction="row" mb="0.5" mt="0.5" space={1}>
            <Text fontSize="md" maxW="300" w="38%" >Heart rate zones</Text>
            <Text fontSize="md" maxW="300" w="45%" >Heat index zones</Text>
           </Stack>
           <Stack direction="row" mb="0.5" mt="0.1" space={1}>
            <Text bold fontSize="xl" maxW="300" w="38%" >{health_zone == '' ? "-" : health_zone}</Text>
            <Text bold fontSize="xl" maxW="300" w="45%" >{Heat_Index_zone == '' ? "-" : Heat_Index_zone}</Text>
           </Stack>
           </Box>
           </Stack>
           <Divider />
            <Stack mb="1" mt="1" direction="row" bg="yellow.100" space={3}>
           
            <Center size="16" bg="yellow.500" rounded="xl" _text={{
            color: "warmGray.50",
            fontWeight: "medium"
            }} shadow={"3"}>
                <Icon as={Ionicons} size="10" name="body" color="coolGray.800" _dark={{
                    color: "warmGray.50"
                }} />
            </Center>
            <Box>
            <Stack direction="row" mb="0.5" mt="0.5" space={1}>
                <Text fontSize="md" maxW="300" w="60%" >Health status</Text>
                <Text fontSize="md" maxW="300" w="25%" >Confident</Text>
            </Stack>
            <Stack direction="row" mb="0.5" mt="0.1" space={1}>
                <Text bold fontSize="xl" maxW="300" w="60%">{health_detect == '' ? "-" : health_detect}</Text>
                <Stack direction="row" w="25%" maxW="300" >
                    <Text bold fontSize="xl"  >{confident_detect}</Text>
                    <Text fontSize="sm" mt="1"> (%)</Text>
                </Stack>
            </Stack>
            </Box>
            </Stack>
            <Divider />
            <Stack mb="1" mt="1" direction="row" bg="pink.100" space={3}>
           
                <Center size="16" bg="pink.500" rounded="xl" _text={{
                color: "warmGray.50",
                fontWeight: "medium"
                }} shadow={"3"}>
                    <Icon as={Ionicons} size="10" name="alert-circle" color="coolGray.800" _dark={{
                        color: "warmGray.50"
                    }} />
                </Center>
                <Box>
                <Stack direction="row" mb="0.5" mt="0.5" space={1}>
                    <Text fontSize="md" maxW="300" w="70%" >Emg status:</Text>
                </Stack>
                <Stack direction="row" mb="0.5" mt="0.1" space={1}>
                    <Text bold fontSize="xl" maxW="300" w="70%">{getnameemg(emg_user)}</Text>
                </Stack>
                </Box>
                
            </Stack>
            <Divider />

            <Stack mb="1" mt="1" direction="row" bg="green.100" space={3}>
           
                <Center size="16" bg="green.500" rounded="xl" _text={{
                color: "warmGray.50",
                fontWeight: "medium"
                }} shadow={"3"} >
                    <Icon as={Feather} size="6" name="phone-call" color="coolGray.800" _dark={{
                        color: "warmGray.50"
                    }} onPress={triggerCall} />
                    <Text fontSize="xs" maxW="300" onPress={triggerCall} >{"Click call"}</Text>
                </Center>
                <Box>
                <Stack direction="row" space={1}>
                    <Text fontSize="sm" maxW="300" w="25%" >{"Near hospital:"}</Text>
                    <Text bold fontSize="md" maxW="300" w="60%" >{name_place}</Text>
                </Stack>
                <Stack direction="row" space={1}>
                    <Text fontSize="sm" maxW="300" w="25%" >{"Tel hospital:"}</Text>
                    <Text bold fontSize="md" maxW="300" w="60%" >{tel_place}</Text>
                </Stack>
                </Box>
                
            </Stack>
            <Divider />
            
        </VStack>
        <AlertDialog isOpen={alet_place} onClose={onCloseAlet_Navigator2}>
            <AlertDialog.Content>
            <AlertDialog.CloseButton />
            <AlertDialog.Header>Health alert</AlertDialog.Header>
            <AlertDialog.Body>
                 {"Do you have " + health_detect + "?"}  
                 {"If you have "+ health_detect +", do you want the system to navigate to " + name_placeNavigate + "?"} 
            </AlertDialog.Body>
            <AlertDialog.Footer>
                <Button.Group space={2}>
                <Button colorScheme="danger" onPress={onCloseAlet_Navigator} >
                    Cancel
                </Button>
                <Button colorScheme="primary" onPress={onNavigatorLocation}
                >
                    Navigate
                </Button>
                </Button.Group>
            </AlertDialog.Footer>
            </AlertDialog.Content>
        </AlertDialog>
        <AlertDialog isOpen={alet_emg} onClose={onCloseAlet_emg2}>
            <AlertDialog.Content>
            <AlertDialog.CloseButton />
            <AlertDialog.Header>Health alert</AlertDialog.Header>
            <AlertDialog.Body>
                 {"Do you have " + health_detect + "?"}  
                 {"If you have " + health_detect + ", do you want the system to notify help to " + name_place + "?"} 
            </AlertDialog.Body>
            <AlertDialog.Footer>
                <Button.Group space={2}>
                <Button colorScheme="success" onPress={onCloseAlet_emg} >
                    Cancel
                </Button>
                <Button colorScheme="danger" onPress={onEmg}
                >
                    {"Emergency help" + "(" + bt_count_emg.toString() + "s)"} 
                </Button>
                </Button.Group>
            </AlertDialog.Footer>
            </AlertDialog.Content>
        </AlertDialog>

        <Center mb="1" mt="3">
            <Button w="40%" h="20" size="lg" bg="danger.600" onPress={onOpenAlet_emg3} >Emergency</Button>
        </Center>
        <AlertDialog isOpen={alet_emg3} onClose={onCloseAlet_emg3}>
            <AlertDialog.Content>
            <AlertDialog.CloseButton />
            <AlertDialog.Header>Health alert</AlertDialog.Header>
            <AlertDialog.Body>
                 {"You are " + health_detect + "."}  
                 {"Do you want the system to notify help to the nearest hospital?"} 
            </AlertDialog.Body>
            <AlertDialog.Footer>
                <Button.Group space={2}>
                <Button colorScheme="success" onPress={onCloseAlet_emg3} >
                    Cancel
                </Button>
                <Button colorScheme="danger" onPress={onEmg3}
                >
                    {"Emergency help"} 
                </Button>
                </Button.Group>
            </AlertDialog.Footer>
            </AlertDialog.Content>
        </AlertDialog>

        
        
        </ScrollView>
        <AlertDialog isOpen={tcloading} onClose={onClosecloading}>
            <AlertDialog.Content>
            <AlertDialog.CloseButton />
            <AlertDialog.Header>Please wait...</AlertDialog.Header>
            <AlertDialog.Body>
                <HStack  space={2}>
                    <Spinner color="primary.500" size="lg" />
                    <Text fontSize="lg">Loading...</Text>
                </HStack >
            </AlertDialog.Body>
            <AlertDialog.Footer>
            </AlertDialog.Footer>
            </AlertDialog.Content>
        </AlertDialog>
        
        </Center>
        </NativeBaseProvider>
    )
};

export default Healthy;
