import React, {useState, useContext} from "react";
import { Box, Text, VStack, FormControl, Input, Button, ScrollView, Center, 
    Alert, HStack, IconButton, CloseIcon,  WarningOutlineIcon, 
    Spinner, AlertDialog,Heading,
    NativeBaseProvider } from "native-base";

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

const ForgetPass = ({ navigation }) => {
    const [authState,setAuthState] = useContext(AuthContext);
    const urlapi = Store.UrlAPI() + 'forgetuserpass.php';

    const [email_usern, setemail_usern] = useState("");
    
    const [showalet, setshowalet] = useState(false);
    const [message, setmessage] = useState('');
    const [alet_succ, setalet_succ] = useState(false);
    const [cloading, setcloading] = useState(false);

    const [isemail_user, setisemail_user] = useState(false);

    const onChangeEmailuser = (value) => setemail_usern(value);

    const sendpass = async () => {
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
        if(cisinvails){ return;}
        setcloading(true);

        let details = {
            'email_user': email_usern,
        };
        if(details.email_user != ''){
            let formBody = [];
            for (let property in details) {
                let encodedKey = encodeURIComponent(property);
                let encodedValue = encodeURIComponent(details[property]);
                formBody.push(encodedKey + "=" + encodedValue);
            }
            formBody = formBody.join("&");

            await fetchWithTimeout( urlapi,{
                method: 'POST',
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: formBody,
            })
            .then((response) => response.json())
            .then((responseData) => {
            if(responseData.success_msg == "1"){
                setalet_succ(true);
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
                console.error(error);
            })
            .finally(() => {
                setcloading(false);
                console.log("get finally");
            });
        }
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
    
    const onSendalet = () => {
        setalet_succ(false);
        navigation.goBack();
    };

    const onClosecloading = () => setcloading(false);

    

    return (
        <NativeBaseProvider>
        <ScrollView>
        <Center flex={1}  w="100%">
            <Box safeArea p="1" w="90%" maxW="300" py="8">
                <VStack space={1} mt="1">
                <Heading size="lg" mb="2" color="coolGray.800" _dark={{
                color: "warmGray.50"
                    }} fontWeight="semibold">
                    Forgot your password
                </Heading>
                <Text fontSize="md" mb="4" _dark={{
                            color: "coolGray.800"
                        }}>
                            Please enter the email address you'd like your password reset information sent to
                </Text>
                <FormControl isRequired isInvalid={isemail_user}>
                    <FormControl.Label>Enter email address</FormControl.Label>
                    <Input size="lg" type="text"  
                    value={email_usern} onChangeText={value => onChangeEmailuser(value)}
                    />
                    <FormControl.ErrorMessage leftIcon={<WarningOutlineIcon size="xs" />}>
                        Your email are invalid.
                    </FormControl.ErrorMessage>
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
                            Please try again.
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
              
                <Button size={"lg"} mt="3" mb="2" colorScheme="indigo" onPress={sendpass}  >
                    Request reset link
                </Button>
                </VStack>
            </Box>
            <AlertDialog isOpen={alet_succ} >
            <AlertDialog.Content>
            <AlertDialog.Header>Reset link send</AlertDialog.Header>
            <AlertDialog.Body>
                We've sent the reset link to your inbox to reset your password.
            </AlertDialog.Body>
            <AlertDialog.Footer>
                <Button.Group space={2}>
                <Button colorScheme="success" onPress={onSendalet}>
                    Confirm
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
        </ScrollView>
        </NativeBaseProvider>
    )
};
export default ForgetPass;
