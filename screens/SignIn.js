import React, {useEffect, useState, useContext} from "react";
import { useFocusEffect  } from '@react-navigation/native';
import { Box, Text, Heading, VStack, FormControl, Input, Link, 
    Button, HStack, Center, Alert, IconButton, CloseIcon, Icon,
    WarningOutlineIcon, Image, 
    Pressable,NativeBaseProvider,Spinner,AlertDialog } from "native-base";

import MaterialIcons  from 'react-native-vector-icons/MaterialIcons';
import { AuthContext } from "../context";
import AsyncStorage from '@react-native-async-storage/async-storage';
import {PERMISSIONS, request, check} from 'react-native-permissions';
import RNExitApp from 'react-native-exit-app';


const TIMEOUT_DURATION = 12000; // 12 seconds

function fetchWithTimeout(url, options) {
  return Promise.race([
    fetch(url, options),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Timeout')), TIMEOUT_DURATION)
    ),
  ]);
}

const SignIn = ({ navigation }) => {
    const [authState,setAuthState] = useContext(AuthContext);
    const urlapi = Store.UrlAPI() + 'userlogin.php';
    const urlapi2 = Store.UrlAPI() + 'loginpage.php';
    const [email_usern, setemail_usern] = useState("");
    const [pass_usern, setpass_usern] = useState("");
    const [showalet, setshowalet] = useState(false);
    const [message, setmessage] = useState('');
    const [showpass, setshowpass] = useState(false);
    const [cloading, setcloading] = useState(false);
    const [isemail_user, setisemail_user] = useState(false);
    const [ispass_user, setispass_user] = useState(false);
    const [alet_succ, setalet_succ] = useState(false);
    

    const onChangeEmailuser = (value) => setemail_usern(value);
    const onChangePassuser = (value) => setpass_usern(value);

    useFocusEffect(
        React.useCallback(() => {
            showbglocation();
            return () => {
                //
            };
        }, [])
      );

    const showbglocation = async () => {
        try {
          console.log('Please wait...');
          await check(PERMISSIONS.ANDROID.ACCESS_BACKGROUND_LOCATION)
            .then((result) => {
                if(result != 'granted'){
                    setalet_succ(true);
                }   
            })
            .catch((error) => {
                // …
            });
          
        } finally {
            //console.log('Loaded.');
        }
    };

    const getbglocation = async () => {
        try {
            const rationale = {
              title: 'Allow this app to access to this device is location in the background?',
              message: 'In order to track your location in the background, please enable "Allow all the time" location permission',
              buttonPositive: "Change to Allow all the time",
              buttonNegative: "Cancel",
              };
              await request(PERMISSIONS.ANDROID.ACCESS_BACKGROUND_LOCATION,rationale)
                  .then((result) => {
                  if(result == 'granted'){
                      console.log("LOCATION ALWAYS");
                  }
              });
          } finally {
              console.log('Loaded.');
              setalet_succ(false);
          }
    }

    const userlogin = async () => {
        var cisinvails = false;
        if(email_usern == ''){
            setisemail_user(true);
            cisinvails = true;
        }else{
            if(handleCheckEmail()){
                setisemail_user(false);
            }else{
                setisemail_user(true);
                cisinvails = true;
            }
        }
        if(pass_usern == ''){
            setispass_user(true);
            cisinvails = true;
        }else{
            setispass_user(false);
        }
        if(cisinvails){ return;}
        setcloading(true);
        var details = {
            'email_user': email_usern,
            'pass_user': pass_usern
        };
        
        var formBody = [];
        for (var property in details) {
          var encodedKey = encodeURIComponent(property);
          var encodedValue = encodeURIComponent(details[property]);
          formBody.push(encodedKey + "=" + encodedValue);
        }
        formBody = formBody.join("&");

        await fetchWithTimeout( urlapi,{
            method: 'POST',
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: formBody,
        }).then((response) => response.json())
        .then((responseData) => {
          if(responseData.success_msg == "1"){
            setAuthState({
                Token_user: responseData.data.Token_user,
                signedIn: true
            });
            global.Token_userall = responseData.data.Token_user;
            global.signedInall = true;
            AsyncStorage.setItem(Store.AsyncKey(), responseData.data.Token_user);
            setshowalet(false);
          }else if(responseData.success_msg == "0"){
            setmessage(responseData.message);
            setshowalet(true);
          }else if(responseData.success_msg == "-1"){
            setmessage(responseData.message);
            setshowalet(true);
          }
        })
        .catch((error) => {
            setmessage('Server could not be processed at this time.');
            setshowalet(true);
            console.error(error)
        })
        .finally(() => {
            setcloading(false);
            console.log("get finally");
        });
    }

    const handleCheckEmail = () => {
        let re = /\S+@\S+\.\S+/;
        let regex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/im;
    
        if (re.test(email_usern) || regex.test(email_usern)) {
            //e-mail ถูกต้อง
            return true;
        } else {
            //e-mail ไม่ถูกต้อง
            return false;
        }
    };

    const closealet = () => {
        setalet_succ(false);
        RNExitApp.exitApp();
    }
    

    
    const onClosecloading = () => setcloading(false);
    

    return (
        <NativeBaseProvider>
        <Center  w="100%">
            <Image source={
                require('../assets/AI_WARN.png')
            } resizeMode="contain" alt="Alternate Text" size="xl" />
            <Heading size="xl" fontWeight="600" color="coolGray.800" _dark={{
                color: "warmGray.50"
            }}>
                Welcome
                </Heading>
                <Heading mt="1" _dark={{
                color: "warmGray.200"
            }} color="coolGray.600" fontWeight="medium" size="md">
                Sign in to AI-WARN!
                </Heading>
            <Box safeArea p="1" py="1" w="90%" maxW="300">
                
                
                <VStack space={1} mt="2">
                <FormControl isRequired isInvalid={isemail_user}>
                    <FormControl.Label>Email ID (อีเมล์)</FormControl.Label>
                    <Input  InputLeftElement={<Icon as={<MaterialIcons name="person" />} size={5} ml="2" color="muted.400" />} 
                    placeholder="Email" size="lg" 
                    value={email_usern} onChangeText={value => onChangeEmailuser(value)}
                    />
                    <FormControl.ErrorMessage leftIcon={<WarningOutlineIcon size="xs" />}>
                        Your email are invalid.
                    </FormControl.ErrorMessage>
                </FormControl>
                <FormControl isRequired isInvalid={ispass_user}>
                    <FormControl.Label>Password (รหัสผ่าน)</FormControl.Label>
                    <Input  type={showpass ? "text" : "password"} InputRightElement={<Pressable onPress={() => setshowpass(!showpass)}>
                    <Icon as={<MaterialIcons name={showpass ? "visibility" : "visibility-off"} />} size={5} mr="2" color="muted.400" />
                    </Pressable>} 
                    placeholder="Password" size="lg" 
                    value={pass_usern} onChangeText={value => onChangePassuser(value)}
                    />
                    <FormControl.ErrorMessage leftIcon={<WarningOutlineIcon size="xs" />}>
                        Your password are invalid.
                    </FormControl.ErrorMessage>
                    <Link _text={{
                    fontSize: "md",
                    fontWeight: "500",
                    color: "indigo.500"
                }} alignSelf="flex-end" mt="1"  onPress={() => navigation.navigate('ForgetPass')}>
                    Forget Password?
                    </Link>
                </FormControl>
                {showalet && <Box w="100%" alignItems="center">
                    <Alert maxW="300" status="error">
                    <VStack space={1} flexShrink={1} w="100%">
                        <HStack flexShrink={1} space={2} alignItems="center" justifyContent="space-between">
                        <HStack flexShrink={1} space={2} alignItems="center">
                            <Alert.Icon />
                            <Text fontSize="md" fontWeight="medium" _dark={{
                            color: "coolGray.800"
                        }}>
                            Please try again later!
                            </Text>
                        </HStack>
                        <IconButton variant="unstyled" _focus={{
                        borderWidth: 0
                        }} icon={<CloseIcon size="3" />} _icon={{
                        color: "coolGray.600"
                        }} onPress={() => setshowalet(false)} />
                        </HStack>
                        <Box pl="6" _dark={{
                        _text: {
                        color: "coolGray.600"
                        }
                    }}>
                        {message}
                        </Box>
                    </VStack>
                    </Alert>
                </Box>
                }
                <Button mt="2" size={"lg"} colorScheme="indigo" onPress={userlogin}>
                    Sign in
                </Button>
                <HStack mt="6" justifyContent="center">
                    <Text fontSize="md" color="coolGray.600" _dark={{
                    color: "warmGray.200"
                }}>
                    I'm a new user.{" "}
                    </Text>
                    <Link _text={{
                    color: "indigo.500",
                    fontWeight: "medium",
                    fontSize: "md"
                }} onPress={() => navigation.navigate('SignUp')}>
                    Sign Up
                    </Link>
                </HStack>
                </VStack>
            </Box>

            <AlertDialog isOpen={alet_succ} >
            <AlertDialog.Content>
            <AlertDialog.Header>Background Location Access</AlertDialog.Header>
            <AlertDialog.Body>
                {"This app collects location data to enable tracking your trip to calculate the distance nearby rescue units, enabling them to navigate and provide assistance in case of emergencies."}
                {""}
                {"The data will be uploaded to " + urlapi2 + " where you may view and/or delete your location history."}
            </AlertDialog.Body>
            <AlertDialog.Footer>
                <Button.Group space={2}>
                <Button colorScheme="secondary"  onPress={closealet} >
                    Cancel
                </Button>
                <Button colorScheme="success" onPress={getbglocation}>
                    Continue
                </Button>
                </Button.Group>
            </AlertDialog.Footer>
            </AlertDialog.Content>
            </AlertDialog>

            <AlertDialog isOpen={cloading} onClose={onClosecloading}>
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
    );
};
export default SignIn;
