import React, {useState, useContext} from "react";
import { Box, Text, VStack, FormControl, Input, Button, ScrollView, Center, CheckIcon, 
    Alert, HStack, IconButton, CloseIcon,  WarningOutlineIcon, 
    Spinner, AlertDialog,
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

const ChangePass = ({ navigation }) => {
    const [authState,setAuthState] = useContext(AuthContext);
    const urlapi = Store.UrlAPI() + 'edituserpass.php';

    const [oldpass_usern, setoldpass_usern] = useState("");
    const [pass_usern, setpass_usern] = useState("");
    const [pass_desc, setpass_desc] = useState("");
    const [conpass_usern, setconpass_usern] = useState("");
    
    const [showalet, setshowalet] = useState(false);
    const [message, setmessage] = useState('');
    const [alet_succ, setalet_succ] = useState(false);
    const [cloading, setcloading] = useState(false);

    const [isoldpass_usern, setisoldpass_usern] = useState(false);
    const [ispass_user, setispass_user] = useState(false);
    const [isconpass_user, setisconpass_user] = useState(false);

    const onChangeOldPassuser = (value) => setoldpass_usern(value);
    const onChangePassuser = (value) => setpass_usern(value);
    const onChangeConpassuser = (value) => setconpass_usern(value);


   
    const usereditpass = async () => {
        setalet_succ(false);
        var cisinvails = false;
        if(oldpass_usern == ''){
            setisoldpass_usern(true);
            cisinvails = true;
        }else{
            setisoldpass_usern(false);
        }
        if(pass_usern == ''){
            setpass_desc("Your password are invalid.");
            setispass_user(true);
            cisinvails = true;
        }else{
            let checkPassowrd = checkPasswordValidity();
            if(checkPassowrd == null){
                setispass_user(false);
            }else{
                setpass_desc(checkPassowrd);
                setispass_user(true);
                cisinvails = true;
            }
        }
        if(conpass_usern == ''){
            setisconpass_user(true);
            cisinvails = true;
        }else{
            if(pass_usern != conpass_usern){
                setisconpass_user(true);
                cisinvails = true;
            }else{
                setisconpass_user(false);
            }
        }
        if(cisinvails){ return;}
        setcloading(true);


        let details = {
            'pass_user': pass_usern,
            'oldpass_user': oldpass_usern,
            'Token_user': authState.Token_user,
        };
        if(details.Token_user != ''){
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
                setshowalet(false);
                navigation.goBack()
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

    const checkPasswordValidity = () => {
        /*const isNonWhiteSpace = /^\S*$/;
        if (!isNonWhiteSpace.test(value)) {
          return 'Password must not contain Whitespaces.';
        }
    
        const isContainsUppercase = /^(?=.*[A-Z]).*$/;
        if (!isContainsUppercase.test(value)) {
          return 'Password must have at least one Uppercase Character.';
        }
    
        const isContainsLowercase = /^(?=.*[a-z]).*$/;
        if (!isContainsLowercase.test(value)) {
          return 'Password must have at least one Lowercase Character.';
        }
    
        const isContainsNumber = /^(?=.*[0-9]).*$/;
        if (!isContainsNumber.test(value)) {
          return 'Password must contain at least one Digit.';
        }*/
    
        const isValidLength = /^.{8,16}$/;
        if (!isValidLength.test(pass_usern)) {
          return 'Password must be 8-16 characters long.';
        }
    
        // const isContainsSymbol =
        //   /^(?=.*[~`!@#$%^&*()--+={}\[\]|\\:;"'<>,.?/_₹]).*$/;
        // if (!isContainsSymbol.test(value)) {
        //   return 'Password must contain at least one Special Symbol.';
        // }
    
        return null;
    };
    
    const onEdit = () => {
        setalet_succ(true);
    };
    const onCloseEdit = () => setalet_succ(false);

    const onClosecloading = () => setcloading(false);

    

    return (
        <NativeBaseProvider>
        <ScrollView>
        <Center flex={1}  w="100%">
            <Box safeArea p="1" w="90%" maxW="300" py="8">
                <VStack space={1} mt="1">
               
                <FormControl isRequired isInvalid={isoldpass_usern}>
                    <FormControl.Label>Old password (รหัสผ่านเดิม)</FormControl.Label>
                    <Input size="lg" type="password"  
                    value={oldpass_usern} onChangeText={value => onChangeOldPassuser(value)}
                    />
                    <FormControl.ErrorMessage leftIcon={<WarningOutlineIcon size="xs" />}>
                        Your password are invalid.
                    </FormControl.ErrorMessage>
                </FormControl>
                <FormControl isRequired isInvalid={ispass_user}>
                    <FormControl.Label>Password (รหัสผ่าน)</FormControl.Label>
                    <Input size="lg" type="password" 
                    value={pass_usern} onChangeText={value => onChangePassuser(value)}
                    />
                    <FormControl.ErrorMessage leftIcon={<WarningOutlineIcon size="xs" />}>
                        {pass_desc}
                    </FormControl.ErrorMessage>
                </FormControl>
                <FormControl isRequired isInvalid={isconpass_user}>
                    <FormControl.Label>Confirm password (ยืนยันรหัสผ่าน)</FormControl.Label>
                    <Input size="lg" type="password" 
                    value={conpass_usern} onChangeText={value => onChangeConpassuser(value)}
                    />
                    <FormControl.ErrorMessage leftIcon={<WarningOutlineIcon size="xs" />}>
                        Your confirm password are invalid.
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
              
                <Button size={"lg"} mt="3" mb="2" colorScheme="indigo" onPress={onEdit}  >
                    Edit Password
                </Button>
                </VStack>
            </Box>
            <AlertDialog isOpen={alet_succ} >
            <AlertDialog.Content>
            <AlertDialog.Header>Confirm Edit Password</AlertDialog.Header>
            <AlertDialog.Body>
                Please click confirm if you need to edit your password.
            </AlertDialog.Body>
            <AlertDialog.Footer>
                <Button.Group space={2}>
                <Button colorScheme="secondary"  onPress={onCloseEdit} >
                    Cancel
                </Button>
                <Button colorScheme="success" onPress={usereditpass}>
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
export default ChangePass;
